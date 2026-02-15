// Controllers pour les modules
const moduleService = require('../services/moduleService');
const { asyncHandler } = require('../middlewares/errorHandler');

/**
 * Endpoint: POST /api/modules
 * Créer un nouveau module
 */
const createModule = asyncHandler(async (req, res) => {
  const { title, description, content, videoUrl, order, duration, formationId } = req.body;

  const module = await moduleService.createModule({
    title,
    description,
    content,
    videoUrl,
    order,
    duration,
    formationId: parseInt(formationId),
  });

  res.status(201).json({
    success: true,
    message: 'Module créé avec succès',
    data: module,
  });
});

/**
 * Endpoint: GET /api/formations/:formationId/modules
 * Récupérer tous les modules d'une formation
 */
const getFormationModules = asyncHandler(async (req, res) => {
  const { formationId } = req.params;

  const modules = await moduleService.getFormationModules(parseInt(formationId));

  res.status(200).json({
    success: true,
    data: modules,
  });
});

/**
 * Endpoint: GET /api/modules/:id
 * Récupérer un module avec ses quiz
 */
const getModuleById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const module = await moduleService.getModuleById(parseInt(id));

  res.status(200).json({
    success: true,
    data: module,
  });
});

/**
 * Endpoint: PUT /api/modules/:id
 * Mettre à jour un module
 */
const updateModule = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { title, description, content, videoUrl, order, duration } = req.body;

  const module = await moduleService.updateModule(parseInt(id), {
    ...(title && { title }),
    ...(description && { description }),
    ...(content && { content }),
    ...(videoUrl && { videoUrl }),
    ...(order && { order }),
    ...(duration && { duration }),
  });

  res.status(200).json({
    success: true,
    message: 'Module mis à jour avec succès',
    data: module,
  });
});

/**
 * Endpoint: DELETE /api/modules/:id
 * Supprimer un module
 */
const deleteModule = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const result = await moduleService.deleteModule(parseInt(id));

  res.status(200).json({
    success: true,
    message: result.message,
  });
});

/**
 * Endpoint: POST /api/modules/:id/complete
 * Marquer un module comme complété
 */
const markModuleCompleted = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { progressionId } = req.body;

  const moduleProgress = await moduleService.markModuleCompleted(parseInt(progressionId), parseInt(id));

  res.status(200).json({
    success: true,
    message: 'Module marqué comme complété',
    data: moduleProgress,
  });
});

/**
 * Endpoint: GET /api/formations/:formationId/progress
 * Récupérer la progression d'un utilisateur dans les modules
 */
const getUserModuleProgress = asyncHandler(async (req, res) => {
  const { formationId } = req.params;

  const progress = await moduleService.getUserModuleProgress(parseInt(formationId), req.user.id);

  res.status(200).json({
    success: true,
    data: progress,
  });
});

module.exports = {
  createModule,
  getFormationModules,
  getModuleById,
  updateModule,
  deleteModule,
  markModuleCompleted,
  getUserModuleProgress,
};
