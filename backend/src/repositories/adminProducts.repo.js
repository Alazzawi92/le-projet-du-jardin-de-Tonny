const pool = require('../config/db');

let hasUnitColumnCache;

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

/**
 * Liste des produits.
 * Par défaut: seulement les actifs.
 */
const findAll = async ({ includeInactive = false } = {}) => {
  const includeUnit = await hasUnitColumn();

  const [rows] = await pool.query(
    `
      SELECT id, name, ${includeUnit ? 'unit' : "'piece' AS unit"}, active, created_at, updated_at
      FROM products
      WHERE (? = 1 OR active = 1)
      ORDER BY id DESC
    `,
    [includeInactive ? 1 : 0]
  );

  return rows;
};

const findById = async (id) => {
  const includeUnit = await hasUnitColumn();

  const [rows] = await pool.query(
    `
      SELECT id, name, ${includeUnit ? 'unit' : "'piece' AS unit"}, active, created_at, updated_at
      FROM products
      WHERE id = ?
      LIMIT 1
    `,
    [id]
  );

  return rows[0] || null;
};

const findByName = async (name) => {
  const [rows] = await pool.query(
    `
      SELECT id, name
      FROM products
      WHERE name = ?
      LIMIT 1
    `,
    [name]
  );

  return rows[0] || null;
};

const create = async ({ name, unit, active }) => {
  const includeUnit = await hasUnitColumn();
  let result;

  if (includeUnit) {
    [result] = await pool.query(
      `
        INSERT INTO products (name, unit, active)
        VALUES (?, ?, ?)
      `,
      [name, unit, active]
    );
  } else {
    [result] = await pool.query(
      `
        INSERT INTO products (name, active)
        VALUES (?, ?)
      `,
      [name, active]
    );
  }

  return findById(result.insertId);
};

const update = async (id, { name, unit, active }) => {
  const includeUnit = await hasUnitColumn();

  if (includeUnit) {
    await pool.query(
      `
        UPDATE products
        SET name = ?,
            unit = ?,
            active = ?
        WHERE id = ?
      `,
      [name, unit, active, id]
    );
  } else {
    await pool.query(
      `
        UPDATE products
        SET name = ?,
            active = ?
        WHERE id = ?
      `,
      [name, active, id]
    );
  }

  return findById(id);
};

const softDelete = async (id) => {
  await pool.query(
    `
      UPDATE products
      SET active = 0
      WHERE id = ?
    `,
    [id]
  );

  return findById(id);
};

const hardDelete = async (id) => {
  const [result] = await pool.query(
    `
      DELETE FROM products
      WHERE id = ?
      LIMIT 1
    `,
    [id]
  );

  return result.affectedRows;
};

module.exports = {
  findAll,
  findById,
  findByName,
  create,
  update,
  softDelete,
  hardDelete,
};
