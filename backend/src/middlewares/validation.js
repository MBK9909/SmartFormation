// Middleware de validation des inputs
const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const validatePassword = (password) => {
  // Minimum 8 caractères, au moins 1 majuscule, 1 minuscule, 1 chiffre
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
  return passwordRegex.test(password);
};

const validateRequired = (value, fieldName) => {
  if (!value || (typeof value === 'string' && value.trim() === '')) {
    const error = new Error(`${fieldName} est requis`);
    error.statusCode = 400;
    throw error;
  }
};

const validateRegister = (req, res, next) => {
  try {
    const { email, password, firstName, lastName } = req.body;

    validateRequired(email, 'Email');
    validateRequired(password, 'Mot de passe');
    validateRequired(firstName, 'Prénom');
    validateRequired(lastName, 'Nom');

    if (!validateEmail(email)) {
      const error = new Error('Format email invalide');
      error.statusCode = 400;
      throw error;
    }

    if (!validatePassword(password)) {
      const error = new Error(
        'Le mot de passe doit contenir au moins 8 caractères, 1 majuscule, 1 minuscule et 1 chiffre'
      );
      error.statusCode = 400;
      throw error;
    }

    next();
  } catch (error) {
    next(error);
  }
};

const validateLogin = (req, res, next) => {
  try {
    const { email, password } = req.body;

    validateRequired(email, 'Email');
    validateRequired(password, 'Mot de passe');

    if (!validateEmail(email)) {
      const error = new Error('Format email invalide');
      error.statusCode = 400;
      throw error;
    }

    next();
  } catch (error) {
    next(error);
  }
};

const validateFormation = (req, res, next) => {
  try {
    const { title, description, category, level, duration } = req.body;

    validateRequired(title, 'Titre');
    validateRequired(description, 'Description');
    validateRequired(category, 'Catégorie');
    validateRequired(level, 'Niveau');
    validateRequired(duration, 'Durée');

    if (typeof duration !== 'number' || duration <= 0) {
      const error = new Error('La durée doit être un nombre positif');
      error.statusCode = 400;
      throw error;
    }

    next();
  } catch (error) {
    next(error);
  }
};

const validateModule = (req, res, next) => {
  try {
    const { title, description, content, order, duration } = req.body;

    validateRequired(title, 'Titre');
    validateRequired(description, 'Description');
    validateRequired(content, 'Contenu');
    validateRequired(order, 'Ordre');
    validateRequired(duration, 'Durée');

    if (typeof order !== 'number' || order < 0) {
      const error = new Error('L\'ordre doit être un nombre positif');
      error.statusCode = 400;
      throw error;
    }

    next();
  } catch (error) {
    next(error);
  }
};

const validateQuiz = (req, res, next) => {
  try {
    const { title, moduleId, passingScore } = req.body;

    validateRequired(title, 'Titre');
    validateRequired(moduleId, 'ID Module');
    validateRequired(passingScore, 'Score de passage');

    if (typeof passingScore !== 'number' || passingScore < 0 || passingScore > 100) {
      const error = new Error('Le score de passage doit être entre 0 et 100');
      error.statusCode = 400;
      throw error;
    }

    next();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  validateEmail,
  validatePassword,
  validateRequired,
  validateRegister,
  validateLogin,
  validateFormation,
  validateModule,
  validateQuiz,
};
