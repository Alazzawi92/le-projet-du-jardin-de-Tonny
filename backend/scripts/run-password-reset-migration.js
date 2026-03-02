const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config();

const migrationPath = path.join(
  __dirname,
  '..',
  'database',
  'migrations',
  '2026-03-02-password-resets-compatible.sql'
);

const run = async () => {
  const sql = fs.readFileSync(migrationPath, 'utf8');

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'jardins_tonny',
    multipleStatements: true,
  });

  try {
    await connection.query(sql);
    console.log('✅ Migration password_resets exécutée avec succès');
  } finally {
    await connection.end();
  }
};

run().catch((error) => {
  console.error('❌ Échec migration password_resets:', error.message);
  process.exit(1);
});
