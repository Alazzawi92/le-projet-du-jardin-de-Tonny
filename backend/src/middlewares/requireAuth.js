const jwt = require('jsonwebtoken');

const env = require('../config/env');
const AppError = require('../utils/AppError');

/**
 * Middleware de protection des routes.
 * Vérifie le token Bearer et injecte le payload JWT dans req.user.
 */
const requireAuth = (req, res, next) => {
  void res;

  const authorizationHeader = req.headers.authorization || '';

  if (!authorizationHeader.startsWith('Bearer ')) {
    return next(new AppError('Authorization manquant ou format invalide (Bearer token requis)', 401));
  }

  const token = authorizationHeader.slice('Bearer '.length).trim();

  if (!token) {
    return next(new AppError('Token JWT manquant', 401));
  }

  try {
    const decoded = jwt.verify(token, env.jwtSecret);

    req.user = {
      userId: decoded.userId,
      role: decoded.role,
      storeId: decoded.storeId ?? null,
    };

    return next();
  } catch {
    return next(new AppError('Token invalide ou expiré', 401));
  }
};

module.exports = requireAuth;
