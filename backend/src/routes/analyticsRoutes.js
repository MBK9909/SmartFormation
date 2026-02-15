// Routes des analytics
const express = require('express');
const analyticsController = require('../controllers/analyticsController');
const { protect, authorize } = require('../middlewares/auth');

const router = express.Router();

/**
 * @route GET /api/stats/global
 * @desc Récupérer les statistiques globales
 * @access Protected (ADMIN)
 */
router.get('/global', protect, authorize('ADMIN'), analyticsController.getGlobalStats);

/**
 * @route GET /api/stats/formations/:id
 * @desc Récupérer les statistiques d'une formation
 * @access Protected (ADMIN, FORMATEUR)
 */
router.get('/formations/:id', protect, authorize('ADMIN', 'FORMATEUR'), analyticsController.getFormationStats);

/**
 * @route GET /api/stats/user/me
 * @desc Récupérer mes statistiques
 * @access Protected
 */
router.get('/user/me', protect, analyticsController.getMyStats);

/**
 * @route GET /api/stats/user/:id
 * @desc Récupérer les statistiques d'un utilisateur
 * @access Protected (ADMIN)
 */
router.get('/user/:id', protect, authorize('ADMIN'), analyticsController.getUserStats);

/**
 * @route POST /api/recommendations/generate
 * @desc Générer les recommandations
 * @access Protected (ADMIN)
 */
router.post('/recommendations/generate', protect, authorize('ADMIN'), analyticsController.generateRecommendations);

/**
 * @route GET /api/recommendations
 * @desc Récupérer mes recommandations
 * @access Protected
 */
router.get('/recommendations/my', protect, analyticsController.getMyRecommendations);

/**
 * @route GET /api/recommendations/:userId
 * @desc Récupérer les recommandations d'un utilisateur
 * @access Protected (ADMIN)
 */
router.get('/recommendations/:userId', protect, authorize('ADMIN'), analyticsController.getUserRecommendations);

module.exports = router;
