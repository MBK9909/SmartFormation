// Service d'analytics et recommandations intelligentes
const prisma = require('../config/database');

/**
 * Calculer les statistiques globales
 */
const getGlobalStats = async () => {
  const totalUsers = await prisma.user.count();
  const totalFormations = await prisma.formation.count();
  const totalEnrollments = await prisma.progression.count();
  const completedEnrollments = await prisma.progression.count({
    where: { status: 'COMPLETED' },
  });

  const avgScore = await prisma.quizResponse.aggregate({
    _avg: { percentage: true },
  });

  return {
    totalUsers,
    totalFormations,
    totalEnrollments,
    completedEnrollments,
    completionRate: ((completedEnrollments / totalEnrollments) * 100).toFixed(2),
    averageScore: (avgScore._avg.percentage || 0).toFixed(2),
  };
};

/**
 * Récupérer les statistiques d'une formation
 */
const getFormationStats = async (formationId) => {
  const formation = await prisma.formation.findUnique({
    where: { id: formationId },
    include: {
      progressions: true,
      modules: {
        include: {
          quizzes: {
            include: {
              responses: true,
            },
          },
        },
      },
    },
  });

  if (!formation) {
    const error = new Error('Formation non trouvée');
    error.statusCode = 404;
    throw error;
  }

  const totalEnrolled = formation.progressions.length;
  const totalCompleted = formation.progressions.filter((p) => p.status === 'COMPLETED').length;
  const completionRate = (totalCompleted / totalEnrolled) * 100 || 0;

  // Calculer le score moyen
  let totalScore = 0;
  let totalResponses = 0;

  formation.modules.forEach((module) => {
    module.quizzes.forEach((quiz) => {
      totalResponses += quiz.responses.length;
      quiz.responses.forEach((response) => {
        totalScore += response.percentage;
      });
    });
  });

  const averageScore = totalResponses > 0 ? totalScore / totalResponses : 0;

  // Calculer la progression moyenne
  const avgProgress =
    formation.progressions.length > 0
      ? formation.progressions.reduce((sum, p) => sum + p.progress, 0) / formation.progressions.length
      : 0;

  return {
    formationId,
    title: formation.title,
    totalEnrolled,
    totalCompleted,
    completionRate: Math.round(completionRate * 100) / 100,
    averageScore: Math.round(averageScore * 100) / 100,
    averageProgress: Math.round(avgProgress * 100) / 100,
  };
};

/**
 * Récupérer les statistiques d'un utilisateur
 */
const getUserStats = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      progressions: {
        include: {
          formation: true,
        },
      },
      quizResponses: true,
    },
  });

  if (!user) {
    const error = new Error('Utilisateur non trouvé');
    error.statusCode = 404;
    throw error;
  }

  const totalEnrolled = user.progressions.length;
  const totalCompleted = user.progressions.filter((p) => p.status === 'COMPLETED').length;

  const avgScore =
    user.quizResponses.length > 0
      ? user.quizResponses.reduce((sum, r) => sum + r.percentage, 0) / user.quizResponses.length
      : 0;

  const avgProgress =
    user.progressions.length > 0
      ? user.progressions.reduce((sum, p) => sum + p.progress, 0) / user.progressions.length
      : 0;

  return {
    userId,
    firstName: user.firstName,
    lastName: user.lastName,
    role: user.role,
    totalEnrolled,
    totalCompleted,
    completionRate: ((totalCompleted / totalEnrolled) * 100).toFixed(2),
    averageScore: Math.round(avgScore * 100) / 100,
    averageProgress: Math.round(avgProgress * 100) / 100,
    courses: user.progressions.map((p) => ({
      formationId: p.formation.id,
      title: p.formation.title,
      progress: p.progress,
      status: p.status,
    })),
  };
};

/**
 * Analyser et générer des recommandations personnalisées
 */
const generateRecommendations = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      quizResponses: {
        include: {
          quiz: {
            include: {
              module: {
                include: {
                  formation: true,
                },
              },
            },
          },
        },
      },
      progressions: {
        include: {
          formation: {
            include: {
              modules: {
                include: {
                  quizzes: true,
                },
              },
            },
          },
        },
      },
    },
  });

  if (!user) {
    const error = new Error('Utilisateur non trouvé');
    error.statusCode = 404;
    throw error;
  }

  const recommendations = [];
  let reason = '';

  // Analyser les scores faibles
  const lowScoreQuizzes = user.quizResponses.filter((r) => r.percentage < 60);

  if (lowScoreQuizzes.length > 0) {
    reason = 'Vous avez obtenu des scores faibles sur certains modules. Nous recommandons une révision.';

    const recommendedModules = new Set();

    lowScoreQuizzes.forEach((response) => {
      const moduleId = response.quiz.module.id;
      recommendedModules.add(moduleId);
    });

    recommendations.push({
      type: 'reinforcement',
      reason,
      moduleIds: Array.from(recommendedModules),
      priority: 'high',
    });
  }

  // Recommander les formations non suivies
  const enrolledFormationIds = new Set(user.progressions.map((p) => p.formation.id));
  const allFormations = await prisma.formation.findMany({
    where: {
      published: true,
      id: { notIn: Array.from(enrolledFormationIds) },
    },
    select: { id: true, title: true, category: true },
  });

  if (allFormations.length > 0) {
    recommendations.push({
      type: 'new_course',
      reason: 'Découvrez de nouvelles formations pour développer vos compétences',
      formations: allFormations.slice(0, 3),
      priority: 'medium',
    });
  }

  // Analyser les préférences de catégorie
  const categoryStats = {};
  user.progressions.forEach((p) => {
    const category = p.formation.category;
    categoryStats[category] = (categoryStats[category] || 0) + 1;
  });

  const topCategory = Object.entries(categoryStats).sort((a, b) => b[1] - a[1])[0]?.[0];

  if (topCategory) {
    const similarFormations = await prisma.formation.findMany({
      where: {
        published: true,
        category: topCategory,
        id: { notIn: Array.from(enrolledFormationIds) },
      },
      select: { id: true, title: true },
      take: 2,
    });

    if (similarFormations.length > 0) {
      recommendations.push({
        type: 'category_similar',
        reason: `Vous aimez les formations en ${topCategory}. Voici d'autres cours recommandés.`,
        formations: similarFormations,
        priority: 'medium',
      });
    }
  }

  // Sauvegarder les recommandations
  await prisma.recommendation.upsert({
    where: { userId },
    create: {
      userId,
      recommendedModules: JSON.stringify(recommendations),
      reason: reason || 'Recommandations personnalisées',
    },
    update: {
      recommendedModules: JSON.stringify(recommendations),
      reason: reason || 'Recommandations personnalisées',
    },
  });

  return recommendations;
};

/**
 * Obtenir les recommandations d'un utilisateur
 */
const getUserRecommendations = async (userId) => {
  const recommendation = await prisma.recommendation.findUnique({
    where: { userId },
  });

  if (!recommendation) {
    return { recommendations: [] };
  }

  return {
    recommendations: JSON.parse(recommendation.recommendedModules),
    reason: recommendation.reason,
  };
};

module.exports = {
  getGlobalStats,
  getFormationStats,
  getUserStats,
  generateRecommendations,
  getUserRecommendations,
};
