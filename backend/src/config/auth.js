// Configuration JWT et authentification
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_EXPIRE = process.env.JWT_EXPIRE || '7d';

/**
 * Générer un token JWT
 * @param {number} userId - ID utilisateur
 * @param {string} role - Rôle utilisateur
 * @returns {string} Token JWT
 */
const generateToken = (userId, role) => {
  return jwt.sign(
    { id: userId, role },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRE }
  );
};

/**
 * Vérifier et décoder un token JWT
 * @param {string} token - Token JWT
 * @returns {object|null} Payload du token ou null si invalide
 */
const verifyToken = (token) => {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
};

/**
 * Décoder un token sans vérification
 * @param {string} token - Token JWT
 * @returns {object|null} Payload du token
 */
const decodeToken = (token) => {
  try {
    return jwt.decode(token);
  } catch (error) {
    return null;
  }
};

module.exports = {
  JWT_SECRET,
  JWT_EXPIRE,
  generateToken,
  verifyToken,
  decodeToken,
};
