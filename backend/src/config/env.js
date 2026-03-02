const dotenv = require('dotenv');

// Charge les variables d'environnement depuis un fichier .env local.
dotenv.config();

/**
 * Récupère une variable d'environnement obligatoire.
 * Lance une erreur explicite si la variable est absente.
 */
const getEnv = (key, fallback = undefined) => {
  const value = process.env[key] ?? fallback;

  if (value === undefined || value === null || value === '') {
    throw new Error(`Variable d'environnement manquante: ${key}`);
  }

  return value;
};

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 5000),
  clientOrigin: process.env.CLIENT_ORIGIN || '*',

  db: {
    host: getEnv('DB_HOST', 'localhost'),
    port: Number(process.env.DB_PORT || 3306),
    user: getEnv('DB_USER', 'root'),
    password: process.env.DB_PASSWORD || '',
    name: getEnv('DB_NAME', 'jardins_tonny'),
  },

  jwtSecret: getEnv('JWT_SECRET', 'change-me-in-production'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  bcryptSaltRounds: Number(process.env.BCRYPT_SALT_ROUNDS || 10),
  frontendUrl: process.env.FRONTEND_URL || process.env.CLIENT_ORIGIN || 'http://localhost:5173',

  mail: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.MAIL_FROM || 'no-reply@tonny.local',
  },

  passwordReset: {
    expiresMinutes: Number(process.env.PASSWORD_RESET_EXPIRES_MIN || 30),
  },

  rateLimit: {
    windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS || 15 * 60 * 1000),
    max: Number(process.env.RATE_LIMIT_MAX || 100),
  },
};

module.exports = env;
