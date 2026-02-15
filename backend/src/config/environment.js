// Configuration des variables d'environnement
require('dotenv').config();

const config = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: process.env.PORT || 5000,
  clientUrl: process.env.CLIENT_URL || 'http://localhost:3000',
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET || 'your-secret-key',
  jwtExpire: process.env.JWT_EXPIRE || '7d',
  bcryptRounds: parseInt(process.env.BCRYPT_ROUNDS || '10'),
};

// Valider les variables critiques
if (!config.databaseUrl && config.nodeEnv === 'production') {
  throw new Error('DATABASE_URL est requis en production');
}

module.exports = config;
