const pool = require("../config/db");

const findByEmail = async (email) => {
  const [rows] = await pool.query(
    `
      SELECT
        id,
        username,
        username AS name,
        email,
        password_hash,
        role,
        store_id,
        active
      FROM users
      WHERE email = ?
      LIMIT 1
    `,
    [email]
  );

  return rows[0] || null;
};

const findById = async (userId) => {
  const [rows] = await pool.query(
    `
      SELECT
        id,
        username,
        username AS name,
        email,
        password_hash,
        role,
        store_id,
        active
      FROM users
      WHERE id = ?
      LIMIT 1
    `,
    [userId]
  );

  return rows[0] || null;
};

const updatePasswordHash = async (userId, passwordHash) => {
  await pool.query(
    `
      UPDATE users
      SET password_hash = ?,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
      LIMIT 1
    `,
    [passwordHash, userId]
  );
};

module.exports = { findByEmail, findById, updatePasswordHash };