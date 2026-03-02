const pool = require('../config/db');

/**
 * Liste des magasins.
 * Par défaut: seulement les actifs.
 */
const findAll = async ({ includeInactive = false } = {}) => {
  const [rows] = await pool.query(
    `
      SELECT
        s.id,
        s.name,
        s.city,
        s.active,
        s.created_at,
        s.updated_at,
        EXISTS(
          SELECT 1
          FROM users u
          WHERE u.store_id = s.id
            AND u.role = 'MAGASIN'
        ) AS has_magasin_account
      FROM stores s
      WHERE (? = 1 OR active = 1)
      ORDER BY id DESC
    `,
    [includeInactive ? 1 : 0]
  );

  return rows.map((row) => ({
    ...row,
    has_magasin_account: Number(row.has_magasin_account) ? 1 : 0,
  }));
};

const findById = async (id) => {
  const [rows] = await pool.query(
    `
      SELECT
        s.id,
        s.name,
        s.city,
        s.active,
        s.created_at,
        s.updated_at,
        EXISTS(
          SELECT 1
          FROM users u
          WHERE u.store_id = s.id
            AND u.role = 'MAGASIN'
        ) AS has_magasin_account
      FROM stores s
      WHERE s.id = ?
      LIMIT 1
    `,
    [id]
  );

  if (!rows[0]) return null;

  return {
    ...rows[0],
    has_magasin_account: Number(rows[0].has_magasin_account) ? 1 : 0,
  };
};

const findByNameCity = async (name, city) => {
  const [rows] = await pool.query(
    `
      SELECT id, name, city
      FROM stores
      WHERE name = ? AND city = ?
      LIMIT 1
    `,
    [name, city]
  );

  return rows[0] || null;
};

const create = async ({ name, city, active }) => {
  const [result] = await pool.query(
    `
      INSERT INTO stores (name, city, active)
      VALUES (?, ?, ?)
    `,
    [name, city, active]
  );

  return findById(result.insertId);
};

const update = async (id, { name, city, active }) => {
  await pool.query(
    `
      UPDATE stores
      SET name = ?,
          city = ?,
          active = ?
      WHERE id = ?
    `,
    [name, city, active, id]
  );

  return findById(id);
};

const softDelete = async (id) => {
  await pool.query(
    `
      UPDATE stores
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
      DELETE FROM stores
      WHERE id = ?
      LIMIT 1
    `,
    [id]
  );

  return result.affectedRows;
};

const findMagasinAccountByStoreId = async (storeId) => {
  const [rows] = await pool.query(
    `
      SELECT id, email, active
      FROM users
      WHERE store_id = ?
        AND role = 'MAGASIN'
      LIMIT 1
    `,
    [storeId]
  );

  return rows[0] || null;
};

module.exports = {
  findAll,
  findById,
  findByNameCity,
  create,
  update,
  softDelete,
  hardDelete,
  findMagasinAccountByStoreId,
};
