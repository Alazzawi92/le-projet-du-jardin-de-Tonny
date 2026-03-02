const AppError = require('../utils/AppError');

/**
 * Middleware global de gestion d'erreurs.
 * Il centralise la réponse JSON d'erreur pour garder une API cohérente.
 */
const errorMiddleware = (err, req, res, next) => {
  // Évite les warnings de variable non utilisée.
  void next;

  // Si l'erreur n'est pas une AppError, on la transforme en erreur 500 générique.
  const normalizedError =
    err instanceof AppError
      ? err
      : new AppError(err.message || 'Erreur interne du serveur', 500);

  const payload = {
    success: false,
    status: normalizedError.status,
    message: normalizedError.message,
  };

  // En développement, on expose la stack pour faciliter le debug.
  if (process.env.NODE_ENV === 'development') {
    payload.stack = err.stack;
  }

  res.status(normalizedError.statusCode).json(payload);
};

module.exports = errorMiddleware;
