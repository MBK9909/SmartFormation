// Routes des modules
const express = require('express');
const moduleController = require('../controllers/moduleController');
const { protect, authorize } = require('../middlewares/auth');
const { validateModule } = require('../middlewares/validation');

const router = express.Router();

/**
 * @route POST /api/modules
 * @desc Créer un nouveau module
 * @access Protected (ADMIN, FORMATEUR)
 */
router.post('/', protect, authorize('ADMIN', 'FORMATEUR'), validateModule, moduleController.createModule);

/**
 * @route GET /api/formations/:formationId/modules
 * @desc Récupérer tous les modules d'une formation
 * @access Public
 */
router.get('/formation/:formationId', moduleController.getFormationModules);

/**
 * @route GET /api/modules/:id
 * @desc Récupérer un module avec ses quiz
 * @access Public
 */
router.get('/:id', moduleController.getModuleById);

/**
 * @route PUT /api/modules/:id
 * @desc Mettre à jour un module
 * @access Protected (ADMIN, FORMATEUR)
 */
router.put('/:id', protect, authorize('ADMIN', 'FORMATEUR'), moduleController.updateModule);

/**
 * @route DELETE /api/modules/:id
 * @desc Supprimer un module
 * @access Protected (ADMIN, FORMATEUR)
 */
router.delete('/:id', protect, authorize('ADMIN', 'FORMATEUR'), moduleController.deleteModule);

/**
 * @route POST /api/modules/:id/complete
 * @desc Marquer un module comme complété
 * @access Protected
 */
router.post('/:id/complete', protect, moduleController.markModuleCompleted);

/**
 * @route GET /api/formations/:formationId/progress
 * @desc Récupérer la progression d'un utilisateur
 * @access Protected
 */
router.get('/progression/:formationId', protect, moduleController.getUserModuleProgress);

module.exports = router;
