const express = require('express');
const {
  getUserProfile,
  updateUserProfile,
  updateProfilePicture,
  getUserWatchlist,
  addToWatchlist,
  removeFromWatchlist,
  getUserReviews
} = require('../controllers/userController');
const auth = require('../middleware/auth');
const { uploadProfile } = require('../middleware/upload');
const {
  validateObjectId,
  validatePagination,
  handleValidationErrors
} = require('../middleware/validation');

const router = express.Router();

// User profile routes
router.get('/:id', validateObjectId('id'), handleValidationErrors, getUserProfile);
router.put('/:id', auth, validateObjectId('id'), handleValidationErrors, updateUserProfile);

// Profile picture upload route
router.put('/:id/profile-picture', 
  auth, 
  validateObjectId('id'), 
  handleValidationErrors, 
  uploadProfile.single('profilePicture'), 
  updateProfilePicture
);

// User reviews
router.get('/:id/reviews', validateObjectId('id'), validatePagination, handleValidationErrors, getUserReviews);

// Watchlist routes
router.get('/:id/watchlist', auth, validateObjectId('id'), validatePagination, handleValidationErrors, getUserWatchlist);

router.post('/:id/watchlist', auth, validateObjectId('id'), handleValidationErrors, addToWatchlist);
router.delete('/:id/watchlist/:movieId', auth, validateObjectId('id'), validateObjectId('movieId'), handleValidationErrors, removeFromWatchlist);

module.exports = router;