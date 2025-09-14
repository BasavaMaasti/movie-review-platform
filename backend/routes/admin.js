const express = require('express');
const {
  getDashboardStats,
  getUsers,
  updateUser,
  deleteUser,
  getMoviesAdmin,
  getReviewsAdmin,
  deleteReviewAdmin
} = require('../controllers/adminController');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const { 
  validateObjectId, 
  validatePagination, 
  handleValidationErrors 
} = require('../middleware/validation');

const router = express.Router();

// All admin routes require authentication and admin privileges
router.use(auth);
router.use(admin);

// Dashboard
router.get('/stats', getDashboardStats);

// User management
router.get('/users', validatePagination, handleValidationErrors, getUsers);
router.put('/users/:id', validateObjectId('id'), handleValidationErrors, updateUser);
router.delete('/users/:id', validateObjectId('id'), handleValidationErrors, deleteUser);

// Movie management (admin view)
router.get('/movies', validatePagination, handleValidationErrors, getMoviesAdmin);

// Review management
router.get('/reviews', validatePagination, handleValidationErrors, getReviewsAdmin);
router.delete('/reviews/:id', validateObjectId('id'), handleValidationErrors, deleteReviewAdmin);

module.exports = router;
