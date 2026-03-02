const pool = require('../config/db');

const createResetToken = async ({ userId, tokenHash, expiresAt }) => {
  await pool.query(
    `
      INSERT INTO password_resets (user_id, token_hash, expires_at)
      VALUES (?, ?, ?)
    `,
    [userId, tokenHash, expiresAt]
  );
};

const findValidByTokenHash = async (tokenHash) => {
  const [rows] = await pool.query(
    `
      SELECT id, user_id, token_hash, expires_at, used_at
      FROM password_resets
      WHERE token_hash = ?
        AND used_at IS NULL
        AND expires_at > NOW()
      LIMIT 1
    `,
    [tokenHash]
  );

  return rows[0] || null;
};

const markUsedById = async (id) => {
  await pool.query(
    `
      UPDATE password_resets
      SET used_at = NOW()
      WHERE id = ?
      LIMIT 1
    `,
    [id]
  );
};

const invalidateAllForUser = async (userId) => {
  await pool.query(
    `
      UPDATE password_resets
      SET used_at = NOW()
      WHERE user_id = ?
        AND used_at IS NULL
    `,
    [userId]
  );
};

const purgeExpired = async () => {
  await pool.query(
    `
      DELETE FROM password_resets
      WHERE expires_at < NOW()
    `
  );
};

module.exports = {
  createResetToken,
  findValidByTokenHash,
  markUsedById,
  invalidateAllForUser,
  purgeExpired,
};
