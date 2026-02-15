// Controllers pour les formations
const formationService = require('../services/formationService');
const { asyncHandler } = require('../middlewares/errorHandler');

/**
 * Endpoint: POST /api/formations
 * Créer une nouvelle formation
 */
const createFormation = asyncHandler(async (req, res) => {
  const { title, description, category, level, duration, coverImage } = req.body;

  const formation = await formationService.createFormation(
    { title, description, category, level, duration, coverImage },
    req.user.id
  );

  res.status(201).json({
    success: true,
    message: 'Formation créée avec succès',
    data: formation,
  });
});

/**
 * Endpoint: GET /api/formations
 * Récupérer toutes les formations avec pagination et filtres
 */
const getAllFormations = asyncHandler(async (req, res) => {
  const { published = true, category, level, page = 1, limit = 10 } = req.query;

  const skip = (parseInt(page) - 1) * parseInt(limit);

  const result = await formationService.getAllFormations({
    published: published === 'true',
    category,
    level,
    skip,
    take: parseInt(limit),
  });

  res.status(200).json({
    success: true,
    data: result.formations,
    pagination: {
      currentPage: result.page,
      pageSize: parseInt(limit),
      total: result.total,
      totalPages: Math.ceil(result.total / parseInt(limit)),
    },
  });
});

/**
 * Endpoint: GET /api/formations/:id
 * Récupérer les détails d'une formation
 */
const getFormationById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const formation = await formationService.getFormationById(parseInt(id));

  res.status(200).json({
    success: true,
    data: formation,
  });
});

/**
 * Endpoint: PUT /api/formations/:id
 * Mettre à jour une formation (admin/formateur seulement)
 */
const updateFormation = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { title, description, category, level, duration, coverImage } = req.body;

  const formation = await formationService.updateFormation(parseInt(id), {
    ...(title && { title }),
    ...(description && { description }),
    ...(category && { category }),
    ...(level && { level }),
    ...(duration && { duration }),
    ...(coverImage && { coverImage }),
  });

  res.status(200).json({
    success: true,
    message: 'Formation mise à jour avec succès',
    data: formation,
  });
});

/**
 * Endpoint: DELETE /api/formations/:id
 * Supprimer une formation (admin seulement)
 */
const deleteFormation = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const result = await formationService.deleteFormation(parseInt(id));

  res.status(200).json({
    success: true,
    message: result.message,
  });
});

/**
 * Endpoint: POST /api/formations/:id/publish
 * Publier une formation
 */
const publishFormation = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const formation = await formationService.publishFormation(parseInt(id));

  res.status(200).json({
    success: true,
    message: 'Formation publiée avec succès',
    data: formation,
  });
});

/**
 * Endpoint: POST /api/formations/:id/enroll
 * S'inscrire à une formation
 */
const enrollFormation = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const progression = await formationService.enrollFormation(parseInt(id), req.user.id);

  res.status(201).json({
    success: true,
    message: 'Inscription réussie',
    data: progression,
  });
});

/**
 * Endpoint: GET /api/my-formations
 * Récupérer les formations de l'utilisateur
 */
const getUserFormations = asyncHandler(async (req, res) => {
  const formations = await formationService.getUserFormations(req.user.id);

  res.status(200).json({
    success: true,
    data: formations,
  });
});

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
