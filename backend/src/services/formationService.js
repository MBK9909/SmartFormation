// Service de gestion des formations
const prisma = require('../config/database');

/**
 * Créer une formation
 */
const createFormation = async (data, createdById) => {
  const { title, description, category, level, duration, coverImage } = data;

  const formation = await prisma.formation.create({
    data: {
      title,
      description,
      category,
      level,
      duration,
      coverImage,
      createdById,
      published: false,
    },
    include: {
      modules: true,
      _count: {
        select: { progressions: true },
      },
    },
  });

  return formation;
};

/**
 * Récupérer toutes les formations
 */
const getAllFormations = async (filters = {}) => {
  const { published = true, category, level, skip = 0, take = 10 } = filters;

  const formations = await prisma.formation.findMany({
    where: {
      ...(published && { published: true }),
      ...(category && { category }),
      ...(level && { level }),
    },
    include: {
      modules: {
        select: { id: true, title: true },
      },
      createdBy: {
        select: { id: true, firstName: true, lastName: true },
      },
      _count: {
        select: { progressions: true },
      },
      statistics: true,
    },
    skip,
    take,
    orderBy: { createdAt: 'desc' },
  });

  const total = await prisma.formation.count({
    where: {
      ...(published && { published: true }),
      ...(category && { category }),
      ...(level && { level }),
    },
  });

  return { formations, total, page: Math.ceil(skip / take) + 1 };
};

/**
 * Récupérer une formation par ID
 */
const getFormationById = async (formationId) => {
  const formation = await prisma.formation.findUnique({
    where: { id: formationId },
    include: {
      modules: {
        orderBy: { order: 'asc' },
        include: {
          quizzes: {
            include: { questions: { include: { options: true } } },
          },
        },
      },
      createdBy: {
        select: { id: true, firstName: true, lastName: true, email: true },
      },
      _count: {
        select: { progressions: true },
      },
      statistics: true,
    },
  });

  if (!formation) {
    const error = new Error('Formation non trouvée');
    error.statusCode = 404;
    throw error;
  }

  return formation;
};

/**
 * Mettre à jour une formation
 */
const updateFormation = async (formationId, data) => {
  const formation = await prisma.formation.update({
    where: { id: formationId },
    data,
    include: {
      modules: true,
      statistics: true,
    },
  });

  return formation;
};

/**
 * Supprimer une formation
 */
const deleteFormation = async (formationId) => {
  await prisma.formation.delete({
    where: { id: formationId },
  });

  return { message: 'Formation supprimée avec succès' };
};

/**
 * Publier une formation
 */
const publishFormation = async (formationId) => {
  const formation = await prisma.formation.update({
    where: { id: formationId },
    data: { published: true },
  });

  return formation;
};

/**
 * S'inscrire à une formation
 */
const enrollFormation = async (formationId, userId) => {
  // Vérifier que la formation existe
  const formation = await prisma.formation.findUnique({
    where: { id: formationId },
  });

  if (!formation) {
    const error = new Error('Formation non trouvée');
    error.statusCode = 404;
    throw error;
  }

  // Créer une progression (idempotent)
  try {
    const progression = await prisma.progression.create({
      data: {
        formationId,
        userId,
        progress: 0,
        status: 'IN_PROGRESS',
      },
    });

    return progression;
  } catch (error) {
    // Déjà inscrit (contrainte unique)
    if (error?.code === 'P2002') {
      const existing = await prisma.progression.findUnique({
        where: {
          userId_formationId: {
            userId,
            formationId,
          },
        },
      });
      return existing;
    }
    throw error;
  }
};

/**
 * Récupérer les formations d'un utilisateur
 */
const getUserFormations = async (userId) => {
  const progressions = await prisma.progression.findMany({
    where: { userId },
    include: {
      formation: {
        include: {
          modules: true,
          statistics: true,
        },
      },
    },
    orderBy: { lastAccessed: 'desc' },
  });

  return progressions;
};

module.exports = {
  createFormation,
  getAllFormations,
  getFormationById,
  updateFormation,
  deleteFormation,
  publishFormation,
  enrollFormation,
  getUserFormations,
};
