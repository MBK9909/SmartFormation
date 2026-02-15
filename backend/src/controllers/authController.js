// Controllers pour l'authentification
const authService = require('../services/authService');
const { asyncHandler } = require('../middlewares/errorHandler');

/**
 * Endpoint: POST /api/auth/register
 * Inscription d'un nouvel utilisateur
 */
const register = asyncHandler(async (req, res) => {
  const { email, password, firstName, lastName, company } = req.body;

  const result = await authService.register(email, password, firstName, lastName, company);

  res.status(201).json({
    success: true,
    message: 'Utilisateur créé avec succès',
    data: result,
  });
});

/**
 * Endpoint: POST /api/auth/login
 * Connexion d'un utilisateur
 */
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const result = await authService.login(email, password);

  res.status(200).json({
    success: true,
    message: 'Connexion réussie',
    data: result,
  });
});

/**
 * Endpoint: GET /api/auth/me
 * Récupérer le profil de l'utilisateur connecté
 */
const getMe = asyncHandler(async (req, res) => {
  const user = await authService.getProfile(req.user.id);

  res.status(200).json({
    success: true,
    data: user,
  });
});

/**
 * Endpoint: PUT /api/auth/profile
 * Mettre à jour le profil de l'utilisateur
 */
const updateProfile = asyncHandler(async (req, res) => {
  const { firstName, lastName, company, avatarUrl } = req.body;

  const updatedUser = await authService.updateProfile(req.user.id, {
    firstName,
    lastName,
    company,
    avatarUrl,
  });

  res.status(200).json({
    success: true,
    message: 'Profil mis à jour avec succès',
    data: updatedUser,
  });
});

/**
 * Endpoint: PUT /api/auth/change-password
 * Changer le mot de passe
 */
const changePassword = asyncHandler(async (req, res) => {
  const { oldPassword, newPassword } = req.body;

  const result = await authService.changePassword(req.user.id, oldPassword, newPassword);

  res.status(200).json({
    success: true,
    message: result.message,
  });
});

/**
 * Endpoint: POST /api/auth/upload-avatar
 * Uploader une photo de profil
 */
const uploadAvatar = asyncHandler(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      error: { message: 'Aucun fichier envoyé' },
    });
  }

  const avatarUrl = `/uploads/avatars/${req.file.filename}`;

  const updatedUser = await authService.updateProfile(req.user.id, { avatarUrl });

  res.status(200).json({
    success: true,
    message: 'Photo de profil mise à jour',
    data: updatedUser,
  });
});

/**
 * Endpoint: GET /api/auth/users
 * Lister tous les utilisateurs (admin seulement)
 */
const getAllUsers = asyncHandler(async (req, res) => {
  const users = await authService.getAllUsers();

  res.status(200).json({
    success: true,
    data: users,
  });
});

/**
 * Endpoint: GET /api/auth/users/:id
 * Récupérer un utilisateur avec sa progression (admin)
 */
const getUserById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const user = await authService.getUserWithProgress(parseInt(id));

  res.status(200).json({
    success: true,
    data: user,
  });
});

/**
 * Endpoint: PUT /api/auth/users/:id/role
 * Modifier le rôle d'un utilisateur (admin)
 */
const updateUserRole = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { role } = req.body;

  const updatedUser = await authService.updateUserRole(parseInt(id), role);

  res.status(200).json({
    success: true,
    message: 'Rôle mis à jour avec succès',
    data: updatedUser,
  });
});

/**
 * Endpoint: PUT /api/auth/users/:id/reset-password
 * Réinitialiser le mot de passe d'un utilisateur (admin)
 */
const adminResetPassword = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { newPassword } = req.body;

  const result = await authService.adminResetPassword(parseInt(id), newPassword);

  res.status(200).json({
    success: true,
    message: result.message,
  });
});

module.exports = {
  register,
  login,
  getMe,
  updateProfile,
  changePassword,
  uploadAvatar,
  getAllUsers,
  getUserById,
  updateUserRole,
  adminResetPassword,
};
