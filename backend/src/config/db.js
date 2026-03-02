const mysql = require('mysql2/promise');
const dotenv = require('dotenv');

// Charge les variables d'environnement depuis le fichier .env.
dotenv.config();

/**
 * Pool MySQL partagé de l'application.
 * On centralise la connexion pour éviter d'ouvrir une connexion par requête.
 */
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'jardins_tonny',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

module.exports = pool;
