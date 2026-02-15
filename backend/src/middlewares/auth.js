// Middleware d'authentification JWT
const { verifyToken } = require('../config/auth');

/**
 * Middleware pour protéger les routes
 * Vérifie le token JWT et l'ajoute à req.user
 */
const protect = (req, res, next) => {
  try {
    // Récupérer le token du header Authorization
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      const error = new Error('Token manquant ou invalide');
      error.statusCode = 401;
      throw error;
    }

    const token = authHeader.substring(7); // Enlever "Bearer "
    const decoded = verifyToken(token);

    if (!decoded) {
      const error = new Error('Token expiré ou invalide');
      error.statusCode = 401;
      throw error;
    }

    // Ajouter l'utilisateur au contexte
    req.user = decoded;
    next();
  } catch (error) {
    error.statusCode = error.statusCode || 401;
    next(error);
  }
};

/**
 * Middleware pour vérifier les rôles
 * @param {...string} allowedRoles - Rôles autorisés
 * @returns {function} Middleware
 */
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    try {
      // S'assurer que protect a été appelé
      if (!req.user) {
        const error = new Error('Utilisateur non authentifié');
        error.statusCode = 401;
        throw error;
      }

      // Vérifier le rôle
      if (!allowedRoles.includes(req.user.role)) {
        const error = new Error(`Accès refusé. Rôles autorisés: ${allowedRoles.join(', ')}`);
        error.statusCode = 403;
        throw error;
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

module.exports = {
  protect,
  authorize,
};
