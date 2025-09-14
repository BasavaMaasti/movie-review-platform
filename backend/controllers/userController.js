const User = require('../models/User');
const Review = require('../models/Review');
const Watchlist = require('../models/Watchlist');
const path = require('path');
const fs = require('fs');

// @desc    Get user profile
// @route   GET /api/users/:id
// @access  Public
const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).lean();
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Get user's reviews with movie details
    const reviews = await Review.find({ user: req.params.id })
      .populate('movie', 'title posterUrl releaseYear')
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    // Get review stats
    const totalReviews = await Review.countDocuments({ user: req.params.id });
    const avgRating = await Review.aggregate([
      { $match: { user: req.params.id } },
      { $group: { _id: null, avgRating: { $avg: '$rating' } } }
    ]);

    res.json({
      user,
      reviews,
      stats: {
        totalReviews,
        averageRating: avgRating.length > 0 ? Math.round(avgRating[0].avgRating * 10) / 10 : 0
      }
    });
  } catch (error) {
    console.error('Get user profile error:', error);
    if (error.name === 'CastError') {
      return res.status(404).json({ message: 'User not found' });
    }
    res.status(500).json({ message: 'Server error while fetching profile' });
  }
};

// @desc    Update user profile
// @route   PUT /api/users/:id
// @access  Private
const updateUserProfile = async (req, res) => {
  try {
    // Check if user is updating their own profile
    if (req.params.id !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update this profile' });
    }

    const { username, profilePicture } = req.body;
    
    // Check if username is already taken by another user
    if (username) {
      const existingUser = await User.findOne({
        username,
        _id: { $ne: req.user.id }
      });

      if (existingUser) {
        return res.status(400).json({ message: 'Username already taken' });
      }
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { username, profilePicture },
      { new: true, runValidators: true }
    );

    res.json({
      message: 'Profile updated successfully',
      user
    });
  } catch (error) {
    console.error('Update user profile error:', error);
    if (error.name === 'CastError') {
      return res.status(404).json({ message: 'User not found' });
    }
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => ({
        field: err.path,
        message: err.message
      }));
      return res.status(400).json({ message: 'Validation failed', errors });
    }
    res.status(500).json({ message: 'Server error while updating profile' });
  }
};

// @desc    Update user profile with picture
// @route   PUT /api/users/:id/profile-picture
// @access  Private
const updateProfilePicture = async (req, res) => {
  try {
    // Check if user is updating their own profile
    if (req.params.id !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update this profile' });
    }

    // Check if file was uploaded
    if (!req.file) {
      return res.status(400).json({ message: 'No image file provided' });
    }

    // Get current user to check if they have an existing profile picture
    const currentUser = await User.findById(req.params.id);
    if (!currentUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Delete old profile picture if it exists and is not the default
    if (currentUser.profilePicture && 
        !currentUser.profilePicture.includes('placeholder') && 
        !currentUser.profilePicture.startsWith('http')) {
      
      const oldImagePath = path.join(__dirname, '../', currentUser.profilePicture);
      if (fs.existsSync(oldImagePath)) {
        fs.unlinkSync(oldImagePath);
        console.log('Deleted old profile picture:', oldImagePath);
      }
    }

    // Update user with new profile picture path
    const profilePicturePath = `uploads/profiles/${req.file.filename}`;
    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      { profilePicture: profilePicturePath },
      { new: true, runValidators: true }
    );

    res.json({
      message: 'Profile picture updated successfully',
      user: updatedUser,
      profilePicture: profilePicturePath
    });

  } catch (error) {
    console.error('Update profile picture error:', error);
    
    // Clean up uploaded file if there was an error
    if (req.file) {
      const filePath = path.join(__dirname, '../uploads/profiles/', req.file.filename);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    if (error.name === 'CastError') {
      return res.status(404).json({ message: 'User not found' });
    }
    res.status(500).json({ message: 'Server error while updating profile picture' });
  }
};

// @desc    Get user's watchlist
// @route   GET /api/users/:id/watchlist
// @access  Private
const getUserWatchlist = async (req, res) => {
  try {
    // Check if user is accessing their own watchlist
    if (req.params.id !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to access this watchlist' });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const skip = (page - 1) * limit;

    const watchlist = await Watchlist.find({ user: req.params.id })
      .populate('movie', 'title genre posterUrl releaseYear averageRating')
      .sort({ dateAdded: -1 })
      .limit(limit)
      .skip(skip)
      .lean();

    const total = await Watchlist.countDocuments({ user: req.params.id });

    res.json({
      watchlist: watchlist.map(item => ({
        ...item.movie,
        dateAdded: item.dateAdded,
        watchlistId: item._id
      })),
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get user watchlist error:', error);
    res.status(500).json({ message: 'Server error while fetching watchlist' });
  }
};

// @desc    Add movie to watchlist
// @route   POST /api/users/:id/watchlist
// @access  Private
const addToWatchlist = async (req, res) => {
  try {
    // Check if user is adding to their own watchlist
    if (req.params.id !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to modify this watchlist' });
    }

    const { movieId } = req.body;

    // Check if movie is already in watchlist
    const existingItem = await Watchlist.findOne({
      user: req.params.id,
      movie: movieId
    });

    if (existingItem) {
      return res.status(400).json({ message: 'Movie is already in your watchlist' });
    }

    // Add to watchlist
    const watchlistItem = await Watchlist.create({
      user: req.params.id,
      movie: movieId
    });

    // Populate movie details
    await watchlistItem.populate('movie', 'title genre posterUrl releaseYear averageRating');

    res.status(201).json({
      message: 'Movie added to watchlist successfully',
      watchlistItem
    });
  } catch (error) {
    console.error('Add to watchlist error:', error);
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: 'Invalid movie ID' });
    }
    res.status(500).json({ message: 'Server error while adding to watchlist' });
  }
};

// @desc    Remove movie from watchlist
// @route   DELETE /api/users/:id/watchlist/:movieId
// @access  Private
const removeFromWatchlist = async (req, res) => {
  try {
    // Check if user is removing from their own watchlist
    if (req.params.id !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to modify this watchlist' });
    }

    const result = await Watchlist.findOneAndDelete({
      user: req.params.id,
      movie: req.params.movieId
    });

    if (!result) {
      return res.status(404).json({ message: 'Movie not found in watchlist' });
    }

    res.json({ message: 'Movie removed from watchlist successfully' });
  } catch (error) {
    console.error('Remove from watchlist error:', error);
    res.status(500).json({ message: 'Server error while removing from watchlist' });
  }
};

// @desc    Get user's reviews
// @route   GET /api/users/:id/reviews
// @access  Public
const getUserReviews = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const reviews = await Review.find({ user: req.params.id })
      .populate('movie', 'title posterUrl releaseYear')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip)
      .lean();

    const total = await Review.countDocuments({ user: req.params.id });

    res.json({
      reviews,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get user reviews error:', error);
    res.status(500).json({ message: 'Server error while fetching reviews' });
  }
};

module.exports = {
  getUserProfile,
  updateUserProfile,
  updateProfilePicture,
  getUserWatchlist,
  addToWatchlist,
  removeFromWatchlist,
  getUserReviews
};