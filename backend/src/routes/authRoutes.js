// Routes d'authentification
const express = require('express');
const authController = require('../controllers/authController');
const { protect, authorize } = require('../middlewares/auth');
const { validateRegister, validateLogin } = require('../middlewares/validation');
const { uploadAvatar } = require('../middlewares/upload');
const { authLimiter } = require('../middlewares/rateLimiter');

const router = express.Router();

/**
 * @route POST /api/auth/register
 * @desc Inscription d'un nouvel utilisateur
 * @access Public
 */
router.post('/register', authLimiter, validateRegister, authController.register);

/**
 * @route POST /api/auth/login
 * @desc Connexion d'un utilisateur
 * @access Public
 */
router.post('/login', authLimiter, validateLogin, authController.login);

/**
 * @route GET /api/auth/me
 * @desc Récupérer le profil de l'utilisateur connecté
 * @access Protected
 */
router.get('/me', protect, authController.getMe);

/**
 * @route PUT /api/auth/profile
 * @desc Mettre à jour le profil de l'utilisateur
 * @access Protected
 */
router.put('/profile', protect, authController.updateProfile);

/**
 * @route POST /api/auth/upload-avatar
 * @desc Uploader une photo de profil
 * @access Protected
 */
router.post('/upload-avatar', protect, uploadAvatar.single('avatar'), authController.uploadAvatar);

/**
 * @route PUT /api/auth/change-password
 * @desc Changer le mot de passe
 * @access Protected
 */
router.put('/change-password', protect, authController.changePassword);

/**
 * @route GET /api/auth/users
 * @desc Lister tous les utilisateurs (admin/formateur)
 * @access Protected (ADMIN, FORMATEUR)
 */
router.get('/users', protect, authorize('ADMIN', 'FORMATEUR'), authController.getAllUsers);

/**
 * @route GET /api/auth/users/:id
 * @desc Récupérer un utilisateur avec sa progression (admin/formateur)
 * @access Protected (ADMIN, FORMATEUR)
 */
router.get('/users/:id', protect, authorize('ADMIN', 'FORMATEUR'), authController.getUserById);

/**
 * @route PUT /api/auth/users/:id/role
 * @desc Modifier le rôle d'un utilisateur (admin)
 * @access Protected (ADMIN)
 */
router.put('/users/:id/role', protect, authorize('ADMIN'), authController.updateUserRole);

/**
 * @route PUT /api/auth/users/:id/reset-password
 * @desc Réinitialiser le mot de passe d'un utilisateur (admin)
 * @access Protected (ADMIN)
 */
router.put('/users/:id/reset-password', protect, authorize('ADMIN'), authController.adminResetPassword);

module.exports = router;
