// Service d'authentification
const bcrypt = require('bcrypt');
const prisma = require('../config/database');
const { generateToken } = require('../config/auth');
const { validateEmail, validatePassword } = require('../middlewares/validation');

/**
 * Créer un hash du mot de passe
 */
const hashPassword = async (password) => {
  const salt = await bcrypt.genSalt(parseInt(process.env.BCRYPT_ROUNDS || '10'));
  return bcrypt.hash(password, salt);
};

/**
 * Comparer un mot de passe avec son hash
 */
const comparePassword = async (password, hash) => {
  return bcrypt.compare(password, hash);
};

/**
 * Inscription d'un nouvel utilisateur
 */
const register = async (email, password, firstName, lastName, company = null) => {
  // Vérifier que l'utilisateur n'existe pas
  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    const error = new Error('Cet email est déjà utilisé');
    error.statusCode = 409;
    throw error;
  }

  // Hash le mot de passe
  const hashedPassword = await hashPassword(password);

  // Créer l'utilisateur
  const user = await prisma.user.create({
    data: {
      email,
      password: hashedPassword,
      firstName,
      lastName,
      company,
      role: 'TECHNICIEN', // Rôle par défaut
    },
  });

  // Générer un token
  const token = generateToken(user.id, user.role);

  return {
    user: {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
    },
    token,
  };
};

/**
 * Connexion d'un utilisateur
 */
const login = async (email, password) => {
  // Chercher l'utilisateur par email
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    const error = new Error('Email ou mot de passe invalide');
    error.statusCode = 401;
    throw error;
  }

  // Vérifier le mot de passe
  const isPasswordValid = await comparePassword(password, user.password);

  if (!isPasswordValid) {
    const error = new Error('Email ou mot de passe invalide');
    error.statusCode = 401;
    throw error;
  }

  // Générer un token
  const token = generateToken(user.id, user.role);

  return {
    user: {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      avatarUrl: user.avatarUrl,
    },
    token,
  };
};

/**
 * Récupérer le profil d'un utilisateur
 */
const getProfile = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      role: true,
      company: true,
      avatarUrl: true,
      createdAt: true,
    },
  });

  if (!user) {
    const error = new Error('Utilisateur non trouvé');
    error.statusCode = 404;
    throw error;
  }

  return user;
};

/**
 * Mettre à jour le profil d'un utilisateur
 */
const updateProfile = async (userId, data) => {
  const { firstName, lastName, company, avatarUrl } = data;

  const updateData = {};
  if (firstName) updateData.firstName = firstName;
  if (lastName) updateData.lastName = lastName;
  if (company !== undefined) updateData.company = company;
  if (avatarUrl !== undefined) updateData.avatarUrl = avatarUrl;

  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: updateData,
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      role: true,
      company: true,
      avatarUrl: true,
    },
  });

  return updatedUser;
};

/**
 * Changer le mot de passe d'un utilisateur
 */
const changePassword = async (userId, oldPassword, newPassword) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    const error = new Error('Utilisateur non trouvé');
    error.statusCode = 404;
    throw error;
  }

  // Vérifier l'ancien mot de passe
  const isPasswordValid = await comparePassword(oldPassword, user.password);

  if (!isPasswordValid) {
    const error = new Error('Ancien mot de passe invalide');
    error.statusCode = 401;
    throw error;
  }

  // Vérifier que le nouveau mot de passe est différent
  if (oldPassword === newPassword) {
    const error = new Error('Le nouveau mot de passe doit être différent du ancien');
    error.statusCode = 400;
    throw error;
  }

  // Hash le nouveau mot de passe
  const hashedPassword = await hashPassword(newPassword);

  await prisma.user.update({
    where: { id: userId },
    data: { password: hashedPassword },
  });

  return { message: 'Mot de passe changé avec succès' };
};

/**
 * Récupérer tous les utilisateurs (admin)
 */
const getAllUsers = async () => {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      role: true,
      company: true,
      avatarUrl: true,
      createdAt: true,
      _count: {
        select: {
          progressions: true,
          quizResponses: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  return users;
};

/**
 * Récupérer un utilisateur avec sa progression détaillée (admin)
 */
const getUserWithProgress = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      role: true,
      company: true,
      avatarUrl: true,
      createdAt: true,
      progressions: {
        include: {
          formation: {
            select: { id: true, title: true, category: true, level: true },
          },
          modules: {
            include: {
              module: { select: { id: true, title: true } },
            },
          },
        },
      },
      quizResponses: {
        include: {
          quiz: {
            select: { id: true, title: true, module: { select: { title: true } } },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: 20,
      },
    },
  });

  if (!user) {
    const error = new Error('Utilisateur non trouvé');
    error.statusCode = 404;
    throw error;
  }

  return user;
};

/**
 * Modifier le rôle d'un utilisateur (admin)
 */
const updateUserRole = async (userId, role) => {
  const validRoles = ['ADMIN', 'FORMATEUR', 'TECHNICIEN'];
  if (!validRoles.includes(role)) {
    const error = new Error('Rôle invalide');
    error.statusCode = 400;
    throw error;
  }

  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: { role },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      role: true,
    },
  });

  return updatedUser;
};

/**
 * Réinitialiser le mot de passe d'un utilisateur (admin)
 */
const adminResetPassword = async (userId, newPassword) => {
  if (!validatePassword(newPassword)) {
    const error = new Error('Le mot de passe doit contenir au moins 8 caractères, 1 majuscule, 1 minuscule et 1 chiffre');
    error.statusCode = 400;
    throw error;
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    const error = new Error('Utilisateur non trouvé');
    error.statusCode = 404;
    throw error;
  }

  const hashedPassword = await hashPassword(newPassword);

  await prisma.user.update({
    where: { id: userId },
    data: { password: hashedPassword },
  });

  return { message: 'Mot de passe réinitialisé avec succès' };
};

module.exports = {
  hashPassword,
  comparePassword,
  register,
  login,
  getProfile,
  updateProfile,
  changePassword,
  getAllUsers,
  getUserWithProgress,
  updateUserRole,
  adminResetPassword,
};
