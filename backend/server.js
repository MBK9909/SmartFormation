// Point d'entrée du serveur
require('dotenv').config();

const app = require('./src/app');
const prisma = require('./src/config/database');

const PORT = process.env.PORT || 5000;

// Démarrer le serveur
const server = app.listen(PORT, () => {
  console.log(`✓ Serveur lancé sur le port ${PORT}`);
  console.log(`✓ Environnement: ${process.env.NODE_ENV || 'development'}`);
  console.log(`✓ URL: http://localhost:${PORT}`);
  console.log(`✓ Client: ${process.env.CLIENT_URL || 'http://localhost:3000'}`);
});

// Gérer les arrêts gracieux
process.on('SIGTERM', async () => {
  console.log('SIGTERM signal reçu, arrêt du serveur...');
  server.close(async () => {
    console.log('Serveur arrêté');
    await prisma.$disconnect();
    process.exit(0);
  });
});

process.on('SIGINT', async () => {
  console.log('SIGINT signal reçu, arrêt du serveur...');
  server.close(async () => {
    console.log('Serveur arrêté');
    await prisma.$disconnect();
    process.exit(0);
  });
});

// Gérer les erreurs non attrapées
process.on('unhandledRejection', (reason, promise) => {
  console.error('Promise rejection non attrapée:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('Exception non attrapée:', error);
  process.exit(1);
});
