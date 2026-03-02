const AppError = require('../utils/AppError');

/**
 * Middleware RBAC.
 * Autorise seulement les rôles passés en argument.
 * Exemple: requireRole('ADMIN', 'VENDEUR')
 */
const requireRole = (...allowedRoles) => (req, res, next) => {
  void res;

  if (!req.user) {
    return next(new AppError('Authentification requise', 401));
  }

  if (!allowedRoles.includes(req.user.role)) {
    return next(new AppError('Accès interdit pour ce rôle', 403));
  }

  return next();
};

module.exports = requireRole;
