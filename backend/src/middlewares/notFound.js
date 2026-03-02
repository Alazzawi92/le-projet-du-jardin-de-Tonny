const AppError = require('../utils/AppError');

/**
 * Middleware exécuté quand aucune route ne correspond à la requête.
 */
const notFound = (req, res, next) => {
  next(new AppError(`Route introuvable: ${req.method} ${req.originalUrl}`, 404));
};

module.exports = notFound;
