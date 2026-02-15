// Routes des formations
const express = require('express');
const formationController = require('../controllers/formationController');
const { protect, authorize } = require('../middlewares/auth');
const { validateFormation } = require('../middlewares/validation');

const router = express.Router();

/**
 * @route POST /api/formations
 * @desc Créer une nouvelle formation
 * @access Protected (ADMIN, FORMATEUR)
 */
router.post('/', protect, authorize('ADMIN', 'FORMATEUR'), validateFormation, formationController.createFormation);

/**
 * @route GET /api/formations
 * @desc Récupérer toutes les formations
 * @access Public
 */
router.get('/', formationController.getAllFormations);

/**
 * @route GET /api/formations/user/my-formations
 * @desc Récupérer les formations de l'utilisateur
 * @access Protected
 */
router.get('/user/my-formations', protect, formationController.getUserFormations);

/**
 * @route GET /api/formations/:id
 * @desc Récupérer les détails d'une formation
 * @access Public
 */
router.get('/:id', formationController.getFormationById);

/**
 * @route PUT /api/formations/:id
 * @desc Mettre à jour une formation
 * @access Protected (ADMIN, FORMATEUR)
 */
router.put('/:id', protect, authorize('ADMIN', 'FORMATEUR'), formationController.updateFormation);

/**
 * @route DELETE /api/formations/:id
 * @desc Supprimer une formation
 * @access Protected (ADMIN)
 */
router.delete('/:id', protect, authorize('ADMIN'), formationController.deleteFormation);

/**
 * @route POST /api/formations/:id/publish
 * @desc Publier une formation
 * @access Protected (ADMIN, FORMATEUR)
 */
router.post('/:id/publish', protect, authorize('ADMIN', 'FORMATEUR'), formationController.publishFormation);

/**
 * @route POST /api/formations/:id/enroll
 * @desc S'inscrire à une formation
 * @access Protected
 */
router.post('/:id/enroll', protect, formationController.enrollFormation);

module.exports = router;
