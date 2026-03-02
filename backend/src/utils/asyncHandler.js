/**
 * Wrapper pour éviter les blocs try/catch répétitifs dans les contrôleurs async.
 * Toute erreur rejetée est automatiquement transmise à Express via next(err).
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
