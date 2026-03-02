/**
 * Classe d'erreur personnalisée pour standardiser les erreurs applicatives.
 */
class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);

    // Nom explicite pour reconnaître facilement ce type d'erreur.
    this.name = 'AppError';

    // Code HTTP associé à l'erreur (ex: 400, 401, 404, 500...).
    this.statusCode = statusCode;

    // Statut textuel utile pour les réponses API.
    this.status = String(statusCode).startsWith('4') ? 'fail' : 'error';

    // Indique qu'il s'agit d'une erreur maîtrisée (opérationnelle).
    this.isOperational = true;

    // Capture de stack propre (sans le constructeur).
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;
