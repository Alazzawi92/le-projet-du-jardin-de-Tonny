const pool = require('../config/db');

/**
 * Liste des utilisateurs.
 * Par défaut: seulement les actifs.
 */
const findAll = async ({ includeInactive = false } = {}) => {
  const [rows] = await pool.query(
    `
      SELECT id, username AS name, email, role, store_id, active, created_at, updated_at
      FROM users
      WHERE (? = 1 OR active = 1)
      ORDER BY id DESC
    `,
    [includeInactive ? 1 : 0]
  );

  return rows;
};

const findById = async (id) => {
  const [rows] = await pool.query(
    `
      SELECT id, username AS name, email, role, store_id, active, created_at, updated_at
      FROM users
      WHERE id = ?
      LIMIT 1
    `,
    [id]
  );

  return rows[0] || null;
};

const findByEmail = async (email) => {
  const [rows] = await pool.query(
    `
      SELECT id, username AS name, email, password_hash, role, store_id, active
      FROM users
      WHERE email = ?
      LIMIT 1
    `,
    [email]
  );

  return rows[0] || null;
};

const create = async ({ name, email, passwordHash, role, storeId, active }) => {
  const [result] = await pool.query(
    `
      INSERT INTO users (username, email, password_hash, role, store_id, active)
      VALUES (?, ?, ?, ?, ?, ?)
    `,
    [name, email, passwordHash, role, storeId, active]
  );

  return findById(result.insertId);
};

const update = async (id, { name, email, passwordHash, role, storeId, active }) => {
  await pool.query(
    `
      UPDATE users
      SET username = ?,
          email = ?,
          password_hash = ?,
          role = ?,
          store_id = ?,
          active = ?
      WHERE id = ?
    `,
    [name, email, passwordHash, role, storeId, active, id]
  );

  return findById(id);
};

const softDelete = async (id) => {
  await pool.query(
    `
      UPDATE users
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
      DELETE FROM users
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
  findByEmail,
  create,
  update,
  softDelete,
  hardDelete,
};
