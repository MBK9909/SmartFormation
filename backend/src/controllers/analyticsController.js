// Controllers pour les analytics et recommandations
const analyticsService = require('../services/analyticsService');
const { asyncHandler } = require('../middlewares/errorHandler');

/**
 * Endpoint: GET /api/stats/global
 * Récupérer les statistiques globales
 */
const getGlobalStats = asyncHandler(async (req, res) => {
  const stats = await analyticsService.getGlobalStats();

  res.status(200).json({
    success: true,
    data: stats,
  });
});

/**
 * Endpoint: GET /api/stats/formations/:id
 * Récupérer les statistiques d'une formation
 */
const getFormationStats = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const stats = await analyticsService.getFormationStats(parseInt(id));

  res.status(200).json({
    success: true,
    data: stats,
  });
});

/**
 * Endpoint: GET /api/stats/user/:id
 * Récupérer les statistiques d'un utilisateur
 */
const getUserStats = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const stats = await analyticsService.getUserStats(parseInt(id));

  res.status(200).json({
    success: true,
    data: stats,
  });
});

/**
 * Endpoint: GET /api/stats/user/me
 * Récupérer les statistiques de l'utilisateur connecté
 */
const getMyStats = asyncHandler(async (req, res) => {
  const stats = await analyticsService.getUserStats(req.user.id);

  res.status(200).json({
    success: true,
    data: stats,
  });
});

/**
 * Endpoint: POST /api/recommendations/generate
 * Générer les recommandations personnalisées pour un utilisateur
 */
const generateRecommendations = asyncHandler(async (req, res) => {
  const { userId } = req.body;
  const targetUserId = userId || req.user.id;

  const recommendations = await analyticsService.generateRecommendations(targetUserId);

  res.status(200).json({
    success: true,
    message: 'Recommandations générées avec succès',
    data: recommendations,
  });
});

/**
 * Endpoint: GET /api/recommendations
 * Récupérer les recommandations de l'utilisateur connecté
 */
const getMyRecommendations = asyncHandler(async (req, res) => {
  const result = await analyticsService.getUserRecommendations(req.user.id);

  res.status(200).json({
    success: true,
    data: result.recommendations,
    reason: result.reason,
  });
});

/**
 * Endpoint: GET /api/recommendations/:userId
 * Récupérer les recommandations d'un utilisateur (admin seulement)
 */
const getUserRecommendations = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  const result = await analyticsService.getUserRecommendations(parseInt(userId));

  res.status(200).json({
    success: true,
    data: result.recommendations,
    reason: result.reason,
  });
});

module.exports = {
  getGlobalStats,
  getFormationStats,
  getUserStats,
  getMyStats,
  generateRecommendations,
  getMyRecommendations,
  getUserRecommendations,
};
