const app = require('./app');
const dotenv = require('dotenv');
const pool = require('./config/db');

// Charge les variables d'environnement.
dotenv.config();

/**
 * Démarrage du serveur:
 * 1) Vérifie la connexion MySQL
 * 2) Lance Express sur le port configuré
 */
const startServer = async () => {
  try {
    // Test simple de la connexion DB au démarrage.
    await pool.query('SELECT 1');
    console.log('✅ Connexion MySQL établie');

    const port = Number(process.env.PORT || 5000);

    app.listen(port, () => {
      console.log(`🚀 Serveur démarré sur http://localhost:${port}`);
    });
  } catch (error) {
    console.error('❌ Erreur au démarrage du serveur:', error.message);
    process.exit(1);
  }
};

startServer();
