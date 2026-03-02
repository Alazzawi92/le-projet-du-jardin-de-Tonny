const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const dotenv = require('dotenv');
const {
  authRoutes,
  adminUsersRoutes,
  adminStoresRoutes,
  adminProductsRoutes,
  vendorRoutes,
  storeRoutes,
} = require('./routes');

const notFound = require('./middlewares/notFound');
const errorMiddleware = require('./middlewares/errorMiddleware');

// Charge les variables d'environnement au démarrage de l'application.
dotenv.config();

const app = express();

// Sécurise différents en-têtes HTTP.
app.use(helmet());

// Autorise les requêtes cross-origin (frontend <-> backend).
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || '*',
    credentials: true,
  })
);

// Journalisation des requêtes HTTP en mode dev.
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// Limitation anti-abus (anti brute-force / flood basique).
app.use(
  rateLimit({
    windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS || 15 * 60 * 1000),
    max: Number(process.env.RATE_LIMIT_MAX || 100),
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message: 'Trop de requêtes, réessaie plus tard.',
    },
  })
);

// Parse le JSON du body des requêtes.
app.use(express.json());

// Routes d'authentification.
app.use('/api/auth', authRoutes);

// Routes ADMIN (protégées dans chaque routeur: JWT + rôle ADMIN).
app.use('/api/admin/users', adminUsersRoutes);
app.use('/api/admin/stores', adminStoresRoutes);
app.use('/api/admin/products', adminProductsRoutes);

// Routes VENDEUR (protégées dans le routeur: JWT + rôle VENDEUR).
app.use('/api/vendor', vendorRoutes);

// Routes MAGASIN (protégées dans le routeur: JWT + rôle MAGASIN).
app.use('/api/store', storeRoutes);

// Route placeholder pour vérifier rapidement que l'API est opérationnelle.
app.get('/api', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Backend Les Jardins de Tonny prêt',
  });
});

// Middleware 404 si aucune route n'est trouvée.
app.use(notFound);

// Middleware global de gestion d'erreurs.
app.use(errorMiddleware);

module.exports = app;
