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
 * Récupère un magasin par son ID.
 */
const findStoreById = async (storeId) => {
  const [rows] = await pool.query(
    `
      SELECT id, name, active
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
 * Récupère le catalogue actif d'un magasin (produits envoyés + prix).
 */
const getCatalogByStoreId = async (storeId) => {
  const includeUnit = await hasUnitColumn();
  const includeQuantity = await hasStoreProductQuantityColumn();

  const [rows] = await pool.query(
    `
      SELECT
        p.id AS productId,
        p.name AS productName,
        ${includeUnit ? 'p.unit' : "'piece' AS unit"},
        ${includeQuantity ? 'sp.quantity' : '0 AS quantity'},
        sp.price
      FROM store_products sp
      JOIN products p ON p.id = sp.product_id
      WHERE sp.store_id = ?
        AND sp.active = 1
        AND p.active = 1
      ORDER BY p.name ASC
    `,
    [storeId]
  );

  return rows;
};

/**
 * Vérifie que les products demandés existent dans le catalogue actif du magasin.
 */
const findActiveCatalogProductsByIds = async (storeId, productIds) => {
  if (!productIds.length) return [];

  const placeholders = productIds.map(() => '?').join(', ');
  const [rows] = await pool.query(
    `
      SELECT sp.product_id
      FROM store_products sp
      JOIN products p ON p.id = sp.product_id
      WHERE sp.store_id = ?
        AND sp.product_id IN (${placeholders})
        AND sp.active = 1
        AND p.active = 1
    `,
    [storeId, ...productIds]
  );

  return rows;
};

/**
 * UPSERT des stocks journaliers d'un magasin.
 */
const upsertDailyStocks = async (storeId, items) => {
  if (!items.length) return;

  const stockDateColumn = await getStockDateColumn();

  const valuesSql = items.map(() => '(?, ?, ?, ?)').join(', ');
  const params = [];

  for (const item of items) {
    params.push(storeId, item.productId, item.date, item.quantity);
  }

  await pool.query(
    `
      INSERT INTO daily_stocks (store_id, product_id, ${stockDateColumn}, quantity)
      VALUES ${valuesSql}
      ON DUPLICATE KEY UPDATE
        quantity = VALUES(quantity),
        updated_at = CURRENT_TIMESTAMP
    `,
    params
  );
};

/**
 * Récupère l'historique des stocks d'un magasin pour une date donnée.
 */
const getStocksByStoreAndDate = async (storeId, date) => {
  const includeUnit = await hasUnitColumn();
  const stockDateColumn = await getStockDateColumn();

  const [rows] = await pool.query(
    `
      SELECT
        ds.product_id AS productId,
        p.name AS productName,
        ${includeUnit ? 'p.unit' : "'piece' AS unit"},
        ds.quantity,
        ds.${stockDateColumn} AS date
      FROM daily_stocks ds
      JOIN products p ON p.id = ds.product_id
      WHERE ds.store_id = ?
        AND ds.${stockDateColumn} = ?
      ORDER BY p.name ASC
    `,
    [storeId, date]
  );

  return rows;
};

module.exports = {
  findStoreById,
  getCatalogByStoreId,
  findActiveCatalogProductsByIds,
  upsertDailyStocks,
  getStocksByStoreAndDate,
};