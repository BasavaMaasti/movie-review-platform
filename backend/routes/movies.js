const express = require('express');
const multer = require('multer');
const path = require('path');
const {
  getMovies,
  getMovie,
  createMovie,
  updateMovie,
  deleteMovie,
  getFeaturedMovies,
  getTrendingMovies
} = require('../controllers/movieController');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const { validateObjectId, validatePagination, handleValidationErrors } = require('../middleware/validation');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/posters');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'poster-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  }
});

// Add debugging middleware
const debugMiddleware = (label) => (req, res, next) => {
  console.log(`=== ${label} ===`);
  console.log('Body:', Object.keys(req.body).length ? req.body : 'Empty');
  console.log('File:', req.file ? `${req.file.filename} (${req.file.size} bytes)` : 'None');
  console.log('Headers Content-Type:', req.headers['content-type']);
  console.log(`=== End ${label} ===`);
  next();
};

// Public routes
router.get('/', validatePagination, handleValidationErrors, getMovies);
router.get('/featured', getFeaturedMovies);
router.get('/trending', getTrendingMovies);
router.get('/:id', validateObjectId('id'), handleValidationErrors, getMovie);

// Protected routes with file upload support
router.post('/', 
  debugMiddleware('BEFORE AUTH'),
  auth, 
  debugMiddleware('AFTER AUTH'),
  admin,
  debugMiddleware('AFTER ADMIN'),
  upload.single('poster'),
  debugMiddleware('AFTER MULTER'),
  // Custom validation for multipart data
  (req, res, next) => {
    // Basic validation for multipart form data
    if (!req.body.title || !req.body.director || !req.body.synopsis) {
      return res.status(400).json({
        message: 'Missing required fields',
        required: ['title', 'director', 'synopsis'],
        received: Object.keys(req.body)
      });
    }
    next();
  },
  debugMiddleware('AFTER VALIDATION'),
  createMovie
);

router.put('/:id', 
  auth, 
  admin, 
  validateObjectId('id'), 
  upload.single('poster'),
  handleValidationErrors, 
  updateMovie
);

router.delete('/:id', auth, admin, validateObjectId('id'), handleValidationErrors, deleteMovie);

module.exports = router;
