// Service de gestion des modules
const prisma = require('../config/database');

/**
 * Créer un module
 */
const createModule = async (data) => {
  const { title, description, content, videoUrl, order, duration, formationId } = data;

  const module = await prisma.module.create({
    data: {
      title,
      description,
      content,
      videoUrl,
      order,
      duration,
      formationId,
    },
  });

  return module;
};

/**
 * Récupérer tous les modules d'une formation
 */
const getFormationModules = async (formationId) => {
  const modules = await prisma.module.findMany({
    where: { formationId },
    include: {
      quizzes: {
        include: {
          questions: { include: { options: true } },
          _count: { select: { responses: true } },
        },
      },
    },
    orderBy: { order: 'asc' },
  });

  return modules;
};

/**
 * Récupérer un module avec ses quiz
 */
const getModuleById = async (moduleId) => {
  const module = await prisma.module.findUnique({
    where: { id: moduleId },
    include: {
      formation: true,
      quizzes: {
        include: {
          questions: {
            orderBy: { order: 'asc' },
            include: { options: { orderBy: { order: 'asc' } } },
          },
          _count: { select: { responses: true } },
        },
      },
    },
  });

  if (!module) {
    const error = new Error('Module non trouvé');
    error.statusCode = 404;
    throw error;
  }

  return module;
};

/**
 * Mettre à jour un module
 */
const updateModule = async (moduleId, data) => {
  const module = await prisma.module.update({
    where: { id: moduleId },
    data,
    include: {
      quizzes: true,
    },
  });

  return module;
};

/**
 * Supprimer un module
 */
const deleteModule = async (moduleId) => {
  await prisma.module.delete({
    where: { id: moduleId },
  });

  return { message: 'Module supprimé avec succès' };
};

/**
 * Marquer un module comme complété
 */
const markModuleCompleted = async (progressionId, moduleId) => {
  const moduleProgress = await prisma.moduleProgress.findFirst({
    where: {
      progressionId,
      moduleId,
    },
  });

  if (moduleProgress) {
    return await prisma.moduleProgress.update({
      where: { id: moduleProgress.id },
      data: {
        completed: true,
        completedAt: new Date(),
      },
    });
  } else {
    return await prisma.moduleProgress.create({
      data: {
        progressionId,
        moduleId,
        completed: true,
        completedAt: new Date(),
      },
    });
  }
};

/**
 * Récupérer la progression d'un utilisateur dans les modules
 */
const getUserModuleProgress = async (formationId, userId) => {
  const progression = await prisma.progression.findUnique({
    where: {
      userId_formationId: {
        userId,
        formationId,
      },
    },
    include: {
      modules: {
        include: {
          module: true,
        },
      },
    },
  });

  return progression;
};

module.exports = {
  createModule,
  getFormationModules,
  getModuleById,
  updateModule,
  deleteModule,
  markModuleCompleted,
  getUserModuleProgress,
};
