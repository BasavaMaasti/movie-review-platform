const Review = require('../models/Review');
const Movie = require('../models/Movie');

// Helper function to update movie average rating
const updateMovieRating = async (movieId) => {
  const reviews = await Review.find({ movie: movieId });
  const totalReviews = reviews.length;
  const averageRating = totalReviews > 0 
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / totalReviews 
    : 0;

  await Movie.findByIdAndUpdate(movieId, {
    averageRating: Math.round(averageRating * 10) / 10,
    totalReviews
  });
};

// @desc    Get reviews for a movie
// @route   GET /api/movies/:movieId/reviews
// @access  Public
const getMovieReviews = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const reviews = await Review.find({ movie: req.params.movieId })
      .populate('user', 'username profilePicture')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip)
      .lean();

    const total = await Review.countDocuments({ movie: req.params.movieId });

    res.json({
      reviews,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get movie reviews error:', error);
    res.status(500).json({ message: 'Server error while fetching reviews' });
  }
};

// @desc    Create review
// @route   POST /api/movies/:movieId/reviews
// @access  Private
const createReview = async (req, res) => {
  try {
    const { rating, reviewText } = req.body;
    const movieId = req.params.movieId;
    const userId = req.user.id;

    // Check if movie exists
    const movie = await Movie.findById(movieId);
    if (!movie) {
      return res.status(404).json({ message: 'Movie not found' });
    }

    // Check if user already reviewed this movie
    const existingReview = await Review.findOne({
      user: userId,
      movie: movieId
    });

    if (existingReview) {
      return res.status(400).json({ 
        message: 'You have already reviewed this movie. You can update your existing review.' 
      });
    }

    // Create review
    const review = await Review.create({
      user: userId,
      movie: movieId,
      rating,
      reviewText
    });

    // Populate user data
    await review.populate('user', 'username profilePicture');

    // Update movie average rating
    await updateMovieRating(movieId);

    res.status(201).json({
      message: 'Review created successfully',
      review
    });
  } catch (error) {
    console.error('Create review error:', error);
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => ({
        field: err.path,
        message: err.message
      }));
      return res.status(400).json({ message: 'Validation failed', errors });
    }
    res.status(500).json({ message: 'Server error while creating review' });
  }
};

// @desc    Update review
// @route   PUT /api/reviews/:id
// @access  Private
const updateReview = async (req, res) => {
  try {
    const { rating, reviewText } = req.body;
    
    const review = await Review.findById(req.params.id);
    
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    // Check if user owns this review
    if (review.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update this review' });
    }

    // Update review
    review.rating = rating;
    review.reviewText = reviewText;
    await review.save();

    // Populate user data
    await review.populate('user', 'username profilePicture');

    // Update movie average rating
    await updateMovieRating(review.movie);

    res.json({
      message: 'Review updated successfully',
      review
    });
  } catch (error) {
    console.error('Update review error:', error);
    if (error.name === 'CastError') {
      return res.status(404).json({ message: 'Review not found' });
    }
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => ({
        field: err.path,
        message: err.message
      }));
      return res.status(400).json({ message: 'Validation failed', errors });
    }
    res.status(500).json({ message: 'Server error while updating review' });
  }
};

// @desc    Delete review
// @route   DELETE /api/reviews/:id
// @access  Private
const deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    // Check if user owns this review or is admin
    if (review.user.toString() !== req.user.id && !req.user.isAdmin) {
      return res.status(403).json({ message: 'Not authorized to delete this review' });
    }

    const movieId = review.movie;
    await Review.findByIdAndDelete(req.params.id);

    // Update movie average rating
    await updateMovieRating(movieId);

    res.json({ message: 'Review deleted successfully' });
  } catch (error) {
    console.error('Delete review error:', error);
    if (error.name === 'CastError') {
      return res.status(404).json({ message: 'Review not found' });
    }
    res.status(500).json({ message: 'Server error while deleting review' });
  }
};

// @desc    Mark review as helpful
// @route   POST /api/reviews/:id/helpful
// @access  Private
const markReviewHelpful = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    // Check if user already marked this review as helpful
    const alreadyHelpful = review.helpful.some(
      item => item.user.toString() === req.user.id
    );

    if (alreadyHelpful) {
      // Remove helpful mark
      review.helpful = review.helpful.filter(
        item => item.user.toString() !== req.user.id
      );
      review.helpfulCount = Math.max(0, review.helpfulCount - 1);
    } else {
      // Add helpful mark
      review.helpful.push({ user: req.user.id });
      review.helpfulCount += 1;
    }

    await review.save();

    res.json({
      message: alreadyHelpful ? 'Removed helpful mark' : 'Marked as helpful',
      helpfulCount: review.helpfulCount,
      isHelpful: !alreadyHelpful
    });
  } catch (error) {
    console.error('Mark review helpful error:', error);
    if (error.name === 'CastError') {
      return res.status(404).json({ message: 'Review not found' });
    }
    res.status(500).json({ message: 'Server error while marking review' });
  }
};

module.exports = {
  getMovieReviews,
  createReview,
  updateReview,
  deleteReview,
  markReviewHelpful
};
