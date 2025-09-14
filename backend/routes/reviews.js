const express = require('express');
const {
  getMovieReviews,
  createReview,
  updateReview,
  deleteReview,
  markReviewHelpful
} = require('../controllers/reviewController');
const auth = require('../middleware/auth');
const { 
  validateReview, 
  validateObjectId, 
  validatePagination, 
  handleValidationErrors 
} = require('../middleware/validation');

const router = express.Router();

// Movie reviews routes
router.get('/movies/:movieId', validateObjectId('movieId'), validatePagination, handleValidationErrors, getMovieReviews);
router.post('/movies/:movieId', auth, validateObjectId('movieId'), validateReview, handleValidationErrors, createReview);

// Individual review routes
router.put('/:id', auth, validateObjectId('id'), validateReview, handleValidationErrors, updateReview);
router.delete('/:id', auth, validateObjectId('id'), handleValidationErrors, deleteReview);
router.post('/:id/helpful', auth, validateObjectId('id'), handleValidationErrors, markReviewHelpful);

module.exports = router;
