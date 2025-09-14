const Movie = require('../models/Movie');
const User = require('../models/User');
const Review = require('../models/Review');
const Watchlist = require('../models/Watchlist');

// @desc    Get admin dashboard stats
// @route   GET /api/admin/stats
// @access  Private/Admin
const getDashboardStats = async (req, res) => {
  try {
    const totalMovies = await Movie.countDocuments();
    const totalUsers = await User.countDocuments();
    const totalReviews = await Review.countDocuments();
    const totalAdmins = await User.countDocuments({ isAdmin: true });

    // Recent activities
    const recentMovies = await Movie.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('title createdAt averageRating totalReviews');

    const recentUsers = await User.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('username email joinDate');

    const recentReviews = await Review.find()
      .populate('user', 'username')
      .populate('movie', 'title')
      .sort({ createdAt: -1 })
      .limit(5)
      .select('rating reviewText createdAt');

    // Top rated movies
    const topRatedMovies = await Movie.find()
      .sort({ averageRating: -1, totalReviews: -1 })
      .limit(5)
      .select('title averageRating totalReviews');

    // Monthly stats (last 12 months)
    const monthlyStats = await Promise.all([
      getMonthlyMovieStats(),
      getMonthlyUserStats(),
      getMonthlyReviewStats()
    ]);

    res.json({
      overview: {
        totalMovies,
        totalUsers,
        totalReviews,
        totalAdmins
      },
      recentActivities: {
        movies: recentMovies,
        users: recentUsers,
        reviews: recentReviews
      },
      topRatedMovies,
      monthlyStats: {
        movies: monthlyStats[0],
        users: monthlyStats[1],
        reviews: monthlyStats[2]
      }
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ message: 'Server error while fetching dashboard stats' });
  }
};

// Helper functions for monthly stats
const getMonthlyMovieStats = async () => {
  const result = await Movie.aggregate([
    {
      $group: {
        _id: {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' }
        },
        count: { $sum: 1 }
      }
    },
    { $sort: { '_id.year': -1, '_id.month': -1 } },
    { $limit: 12 }
  ]);
  return result.reverse();
};

const getMonthlyUserStats = async () => {
  const result = await User.aggregate([
    {
      $group: {
        _id: {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' }
        },
        count: { $sum: 1 }
      }
    },
    { $sort: { '_id.year': -1, '_id.month': -1 } },
    { $limit: 12 }
  ]);
  return result.reverse();
};

const getMonthlyReviewStats = async () => {
  const result = await Review.aggregate([
    {
      $group: {
        _id: {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' }
        },
        count: { $sum: 1 }
      }
    },
    { $sort: { '_id.year': -1, '_id.month': -1 } },
    { $limit: 12 }
  ]);
  return result.reverse();
};

// @desc    Get all users with pagination
// @route   GET /api/admin/users
// @access  Private/Admin
const getUsers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Build filter
    let filter = {};
    if (req.query.search) {
      filter.$or = [
        { username: { $regex: req.query.search, $options: 'i' } },
        { email: { $regex: req.query.search, $options: 'i' } }
      ];
    }
    if (req.query.isAdmin !== undefined) {
      filter.isAdmin = req.query.isAdmin === 'true';
    }

    const users = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip);

    const total = await User.countDocuments(filter);

    res.json({
      users,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Server error while fetching users' });
  }
};

// @desc    Update user (admin can change admin status, ban users, etc.)
// @route   PUT /api/admin/users/:id
// @access  Private/Admin
const updateUser = async (req, res) => {
  try {
    const { isAdmin, isActive } = req.body;
    
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isAdmin, isActive },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      message: 'User updated successfully',
      user
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ message: 'Server error while updating user' });
  }
};

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
const deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Delete all user's reviews and watchlist entries
    await Review.deleteMany({ user: req.params.id });
    await Watchlist.deleteMany({ user: req.params.id });

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ message: 'Server error while deleting user' });
  }
};

// @desc    Get all movies with admin details
// @route   GET /api/admin/movies
// @access  Private/Admin
const getMoviesAdmin = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Build filter
    let filter = {};
    if (req.query.search) {
      filter.$text = { $search: req.query.search };
    }
    if (req.query.genre) {
      filter.genre = { $in: req.query.genre.split(',') };
    }

    const movies = await Movie.find(filter)
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip);

    const total = await Movie.countDocuments(filter);

    res.json({
      movies,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get movies admin error:', error);
    res.status(500).json({ message: 'Server error while fetching movies' });
  }
};

// @desc    Get all reviews with admin details
// @route   GET /api/admin/reviews
// @access  Private/Admin
const getReviewsAdmin = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const reviews = await Review.find()
      .populate('user', 'username email')
      .populate('movie', 'title posterUrl')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip);

    const total = await Review.countDocuments();

    res.json({
      reviews,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get reviews admin error:', error);
    res.status(500).json({ message: 'Server error while fetching reviews' });
  }
};

// @desc    Delete review (admin)
// @route   DELETE /api/admin/reviews/:id
// @access  Private/Admin
const deleteReviewAdmin = async (req, res) => {
  try {
    const review = await Review.findByIdAndDelete(req.params.id);

    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    // Update movie average rating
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

    await updateMovieRating(review.movie);

    res.json({ message: 'Review deleted successfully' });
  } catch (error) {
    console.error('Delete review admin error:', error);
    res.status(500).json({ message: 'Server error while deleting review' });
  }
};

module.exports = {
  getDashboardStats,
  getUsers,
  updateUser,
  deleteUser,
  getMoviesAdmin,
  getReviewsAdmin,
  deleteReviewAdmin
};
