const pool = require('../config/db');

let hasUnitColumnCache;
let stockDateColumnCache;
let hasStoreProductQuantityColumnCache;

const hasUnitColumn = async () => {
  if (hasUnitColumnCache !== undefined) {
    return hasUnitColumnCache;
  }

  const [rows] = await pool.query(
    `
      SELECT 1
      FROM INFORMATION_SCHEMA.COLUMNS
      WHERE TABLE_SCHEMA = DATABASE()
        AND TABLE_NAME = 'products'
        AND COLUMN_NAME = 'unit'
      LIMIT 1
    `
  );

  hasUnitColumnCache = rows.length > 0;
  return hasUnitColumnCache;
};

const getStockDateColumn = async () => {
  if (stockDateColumnCache) {
    return stockDateColumnCache;
  }

  const [rows] = await pool.query(
    `
      SELECT 1
      FROM INFORMATION_SCHEMA.COLUMNS
      WHERE TABLE_SCHEMA = DATABASE()
        AND TABLE_NAME = 'daily_stocks'
        AND COLUMN_NAME = 'stock_date'
      LIMIT 1
    `
  );

  stockDateColumnCache = rows.length ? 'stock_date' : 'date';
  return stockDateColumnCache;
};

const hasStoreProductQuantityColumn = async () => {
  if (hasStoreProductQuantityColumnCache !== undefined) {
    return hasStoreProductQuantityColumnCache;
  }

  const [rows] = await pool.query(
    `
      SELECT 1
      FROM INFORMATION_SCHEMA.COLUMNS
      WHERE TABLE_SCHEMA = DATABASE()
        AND TABLE_NAME = 'store_products'
        AND COLUMN_NAME = 'quantity'
      LIMIT 1
    `
  );

  hasStoreProductQuantityColumnCache = rows.length > 0;
  return hasStoreProductQuantityColumnCache;
};

/**
 * Liste les produits actifs du catalogue global.
 */
const listActiveProducts = async () => {
  const includeUnit = await hasUnitColumn();

  const [rows] = await pool.query(`
    SELECT id, name, ${includeUnit ? 'unit' : "'piece' AS unit"}, active, created_at, updated_at
    FROM products
    WHERE active = 1
    ORDER BY name ASC
  `);

  return rows;
};

/**
 * Liste tous les magasins.
 */
const listActiveStores = async () => {
  const [rows] = await pool.query(`
    SELECT id, name, city, active
    FROM stores
    ORDER BY name ASC
  `);

  return rows.map((row) => ({
    ...row,
    active: Number(row.active) ? 1 : 0,
  }));
};

/**
 * Vérifie qu'un magasin existe et récupère ses infos.
 */
const findStoreById = async (storeId) => {
  const [rows] = await pool.query(
    `
      SELECT id, name, city, active
      FROM stores
      WHERE id = ?
      LIMIT 1
    `,
    [storeId]
  );

  if (!rows[0]) return null;

  return {
    ...rows[0],
    active: Number(rows[0].active) ? 1 : 0,
  };
};

/**
 * Récupère les produits actifs correspondant à une liste d'IDs.
 */
const findActiveProductsByIds = async (productIds) => {
  if (!productIds.length) return [];

  const placeholders = productIds.map(() => '?').join(', ');
  const [rows] = await pool.query(
    `
      SELECT id
      FROM products
      WHERE id IN (${placeholders})
        AND active = 1
    `,
    productIds
  );

  return rows;
};

/**
 * Récupère le catalogue actif d'un magasin.
 */
const getStoreCatalog = async (storeId) => {
  const includeUnit = await hasUnitColumn();
  const includeQuantity = await hasStoreProductQuantityColumn();

  const [rows] = await pool.query(
    `
      SELECT
        sp.store_id,
        sp.product_id,
        p.name,
        ${includeUnit ? 'p.unit' : "'piece' AS unit"},
        sp.price,
        ${includeQuantity ? 'sp.quantity' : '0 AS quantity'},
        sp.active,
        sp.created_at,
        sp.updated_at
      FROM store_products sp
      INNER JOIN products p ON p.id = sp.product_id
      WHERE sp.store_id = ?
        AND sp.active = 1
      ORDER BY p.name ASC
    `,
    [storeId]
  );

  return rows;
};

/**
 * Récupère l'historique des stocks saisis d'un magasin.
 */
const getStoreStocks = async (storeId, date) => {
  const includeUnit = await hasUnitColumn();
  const stockDateColumn = await getStockDateColumn();

  const params = [storeId];
  const dateFilterSql = date ? `AND ds.${stockDateColumn} = ?` : '';
  if (date) {
    params.push(date);
  }

  const [rows] = await pool.query(
    `
      SELECT
        ds.store_id,
        ds.product_id,
        p.name,
        ${includeUnit ? 'p.unit' : "'piece' AS unit"},
        ds.quantity,
        ds.${stockDateColumn} AS date,
        ds.updated_at
      FROM daily_stocks ds
      INNER JOIN products p ON p.id = ds.product_id
      WHERE ds.store_id = ?
        ${dateFilterSql}
      ORDER BY ds.${stockDateColumn} DESC, p.name ASC
    `,
    params
  );

  return rows;
};

/**
 * UPSERT du catalogue magasin (store_products).
 */
const upsertStoreCatalog = async (storeId, items) => {
  if (!items.length) return;

  const includeQuantity = await hasStoreProductQuantityColumn();

  if (includeQuantity) {
    const valuesSql = items.map(() => '(?, ?, ?, ?, ?)').join(', ');
    const params = [];

    for (const item of items) {
      params.push(storeId, item.productId, item.price, item.quantity, item.active ? 1 : 0);
    }

    await pool.query(
      `
        INSERT INTO store_products (store_id, product_id, price, quantity, active)
        VALUES ${valuesSql}
        ON DUPLICATE KEY UPDATE
          price = VALUES(price),
          quantity = VALUES(quantity),
          active = VALUES(active),
          updated_at = CURRENT_TIMESTAMP
      `,
      params
    );
    return;
  }

  const valuesSql = items.map(() => '(?, ?, ?, ?)').join(', ');
  const params = [];

  for (const item of items) {
    params.push(storeId, item.productId, item.price, item.active ? 1 : 0);
  }

  await pool.query(
    `
      INSERT INTO store_products (store_id, product_id, price, active)
      VALUES ${valuesSql}
      ON DUPLICATE KEY UPDATE
        price = VALUES(price),
        active = VALUES(active),
        updated_at = CURRENT_TIMESTAMP
    `,
    params
  );
};

module.exports = {
  listActiveProducts,
  listActiveStores,
  findStoreById,
  findActiveProductsByIds,
  getStoreCatalog,
  getStoreStocks,
  upsertStoreCatalog,
};