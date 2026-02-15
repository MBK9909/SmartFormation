// Middleware de gestion des erreurs globale
/**
 * Gestionnaire d'erreur global
 * @param {Error} err - Erreur
 * @param {object} req - Requête Express
 * @param {object} res - Réponse Express
 * @param {function} next - Fonction suivante
 */
const errorHandler = (err, req, res, next) => {
  const status = err.status || err.statusCode || 500;
  const message = err.message || 'Une erreur interne est survenue';

  // Logger l'erreur en développement
  if (process.env.NODE_ENV === 'development') {
    console.error('[ERROR]', {
      status,
      message,
      stack: err.stack,
      url: req.originalUrl,
      method: req.method,
    });
  }

  // Format de réponse standardisé
  res.status(status).json({
    success: false,
    error: {
      status,
      message,
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    },
  });
};

/**
 * Wrapper pour les fonctions async
 * Évite les try-catch répétitifs dans les routes
 * @param {function} fn - Fonction async
 * @returns {function} Fonction middleware
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = {
  errorHandler,
  asyncHandler,
};
