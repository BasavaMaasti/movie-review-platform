const { body, param, query, validationResult } = require('express-validator');

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: 'Validation failed',
      errors: errors.array()
    });
  }
  next();
};

// Updated movie validation for multipart form data
// Updated movie validation for multipart form data
const validateMovie = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Movie title is required')
    .isLength({ max: 200 })
    .withMessage('Title cannot exceed 200 characters'),
    
  // Handle genre - FormData might send multiple values with same key
  body('genre')
    .custom((value, { req }) => {
      let genres = [];
      
      // FormData can send genre as multiple fields or array
      if (Array.isArray(req.body.genre)) {
        genres = req.body.genre;
      } else if (typeof req.body.genre === 'string') {
        genres = req.body.genre.split(',').map(g => g.trim()).filter(g => g);
      }
      
      if (genres.length === 0) {
        throw new Error('At least one genre is required');
      }
      
      req.body.genre = genres; // Normalize to array
      return true;
    }),
    
  body('releaseYear')
    .isInt({ min: 1900, max: new Date().getFullYear() + 2 })
    .withMessage('Please provide a valid release year'),
    
  body('director')
    .trim()
    .notEmpty()
    .withMessage('Director is required'),
    
  body('synopsis')
    .trim()
    .notEmpty()
    .withMessage('Synopsis is required')
    .isLength({ max: 2000 })
    .withMessage('Synopsis cannot exceed 2000 characters'),
    
  // Handle cast as JSON string for FormData
  body('cast')
    .optional()
    .custom((value, { req }) => {
      if (value) {
        try {
          const cast = JSON.parse(value);
          if (!Array.isArray(cast)) {
            throw new Error('Cast must be an array');
          }
          req.body.cast = cast; // Parse and store
        } catch {
          throw new Error('Invalid cast format - must be valid JSON array');
        }
      }
      return true;
    }),
    
  // Optional fields
  body('duration')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Duration must be a positive number'),
    
  body('language')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Language cannot exceed 50 characters'),
    
  body('country')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Country cannot exceed 50 characters'),
    
  body('posterUrl')
    .optional()
    .isURL()
    .withMessage('Poster URL must be a valid URL'),
    
  body('trailerUrl')
    .optional()
    .isURL()
    .withMessage('Trailer URL must be a valid URL'),
    
  body('featured')
    .optional()
    .isBoolean()
    .withMessage('Featured must be true or false'),
    
  body('trending')
    .optional()
    .isBoolean()
    .withMessage('Trending must be true or false')
];

// Rest of validations remain the same...
const validateRegister = [
  body('username')
    .trim()
    .isLength({ min: 3, max: 30 })
    .withMessage('Username must be between 3 and 30 characters')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username can only contain letters, numbers, and underscores'),
  
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one lowercase letter, one uppercase letter, and one number')
];

const validateLogin = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  
  body('password')
    .notEmpty()
    .withMessage('Password is required')
];

const validateReview = [
  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
  
  body('reviewText')
    .trim()
    .notEmpty()
    .withMessage('Review text is required')
    .isLength({ min: 10, max: 1000 })
    .withMessage('Review must be between 10 and 1000 characters')
];

const validateObjectId = (paramName) => [
  param(paramName)
    .isMongoId()
    .withMessage(`Invalid ${paramName} format`)
];

const validatePagination = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100')
];

module.exports = {
  handleValidationErrors,
  validateRegister,
  validateLogin,
  validateMovie,
  validateReview,
  validateObjectId,
  validatePagination
};
