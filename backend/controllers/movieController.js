const Movie = require('../models/Movie');
const Review = require('../models/Review');

// 🔹 Language Mapping
const languageMapping = {
  'kannada': 'english',
  'hindi': 'english',
  'tamil': 'english',
  'telugu': 'english',
  'malayalam': 'english',
  'bengali': 'english',
  'marathi': 'english',
  'gujarati': 'english',
  'punjabi': 'english',
  'urdu': 'english',
  // Add other languages as needed
};

// Helper function to parse FormData
const parseMovieData = (req) => {
  const data = { ...req.body };
  
  // Parse genres - they come as individual form fields
  if (req.body.genre) {
    if (Array.isArray(req.body.genre)) {
      data.genre = req.body.genre;
    } else {
      data.genre = [req.body.genre];
    }
  }

  // Parse cast if it's a JSON string
  if (data.cast && typeof data.cast === 'string') {
    try {
      data.cast = JSON.parse(data.cast);
    } catch (error) {
      console.error('Error parsing cast:', error);
      data.cast = [];
    }
  }

  // Parse boolean fields
  data.featured = data.featured === 'true';
  data.trending = data.trending === 'true';

  // Parse numeric fields
  if (data.releaseYear) data.releaseYear = parseInt(data.releaseYear);
  if (data.duration) data.duration = parseInt(data.duration);

  return data;
};

// 🔹 Handle language mapping
const applyLanguageMapping = (data) => {
  if (data.language) {
    const originalLanguage = data.language;
    const mappedLanguage = languageMapping[data.language.toLowerCase()];
    
    if (mappedLanguage) {
      data.searchLanguage = mappedLanguage; // For MongoDB text search
      data.displayLanguage = originalLanguage; // For display purposes
    } else {
      data.searchLanguage = 'english'; // Default fallback
      data.displayLanguage = originalLanguage;
    }

    // Store normalized language
    data.language = data.searchLanguage;
  }
  return data;
};

// @desc    Create movie
// @route   POST /api/movies
// @access  Private/Admin
const createMovie = async (req, res) => {
  try {
    console.log('=== CREATE MOVIE ===');
    console.log('Raw body:', req.body);
    console.log('File:', req.file);

    let movieData = parseMovieData(req);
    movieData = applyLanguageMapping(movieData);

    // Set poster URL
    if (req.file) {
      movieData.posterUrl = `/uploads/posters/${req.file.filename}`;
      console.log('Using uploaded file for poster:', movieData.posterUrl);
    } else if (movieData.posterUrl) {
      console.log('Using provided poster URL:', movieData.posterUrl);
    } else {
      movieData.posterUrl = 'https://images.unsplash.com/photo-1489599088293-359c9d902ad5?w=300&h=450&fit=crop&auto=format';
      console.log('Using default poster URL');
    }

    console.log('Final movie data:', movieData);

    const movie = await Movie.create(movieData);
    console.log('Movie created successfully:', movie._id);

    res.status(201).json({
      message: 'Movie created successfully',
      movie
    });
  } catch (error) {
    console.error('Create movie error:', error);
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => ({
        field: err.path,
        message: err.message
      }));
      return res.status(400).json({ message: 'Validation failed', errors });
    }
    res.status(500).json({ 
      message: 'Server error while creating movie',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// @desc    Update movie
// @route   PUT /api/movies/:id
// @access  Private/Admin
const updateMovie = async (req, res) => {
  try {
    console.log('=== UPDATE MOVIE ===');
    console.log('Movie ID:', req.params.id);
    console.log('Raw body:', req.body);
    console.log('File:', req.file);

    let movieData = parseMovieData(req);
    movieData = applyLanguageMapping(movieData);

    // Update poster if file uploaded
    if (req.file) {
      movieData.posterUrl = `/uploads/posters/${req.file.filename}`;
      console.log('Updating with new poster:', movieData.posterUrl);
    }

    console.log('Update data:', movieData);

    const movie = await Movie.findByIdAndUpdate(
      req.params.id,
      movieData,
      { new: true, runValidators: true }
    );

    if (!movie) {
      return res.status(404).json({ message: 'Movie not found' });
    }

    console.log('Movie updated successfully:', movie._id);

    res.json({
      message: 'Movie updated successfully',
      movie
    });
  } catch (error) {
    console.error('Update movie error:', error);
    if (error.name === 'CastError') {
      return res.status(404).json({ message: 'Movie not found' });
    }
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => ({
        field: err.path,
        message: err.message
      }));
      return res.status(400).json({ message: 'Validation failed', errors });
    }
    res.status(500).json({ 
      message: 'Server error while updating movie',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// 🔹 Rest of your controllers unchanged...
const getMovies = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const skip = (page - 1) * limit;

    let filter = {};
    
    if (req.query.genre) {
      filter.genre = { $in: req.query.genre.split(',') };
    }
    
    if (req.query.year) {
      filter.releaseYear = parseInt(req.query.year);
    }
    
    if (req.query.rating) {
      filter.averageRating = { $gte: parseFloat(req.query.rating) };
    }
    
    if (req.query.search) {
      filter.$text = { $search: req.query.search };
    }

    let sort = {};
    switch (req.query.sortBy) {
      case 'rating':
        sort.averageRating = -1;
        break;
      case 'year':
        sort.releaseYear = -1;
        break;
      case 'title':
        sort.title = 1;
        break;
      default:
        sort.createdAt = -1;
    }

    const movies = await Movie.find(filter)
      .sort(sort)
      .limit(limit)
      .skip(skip)
      .lean();

    const total = await Movie.countDocuments(filter);

    res.json({
      movies,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get movies error:', error);
    res.status(500).json({ message: 'Server error while fetching movies' });
  }
};

const getMovie = async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id).lean();
    
    if (!movie) {
      return res.status(404).json({ message: 'Movie not found' });
    }

    const reviews = await Review.find({ movie: req.params.id })
      .populate('user', 'username profilePicture')
      .sort({ createdAt: -1 })
      .lean();

    res.json({
      ...movie,
      reviews
    });
  } catch (error) {
    console.error('Get movie error:', error);
    if (error.name === 'CastError') {
      return res.status(404).json({ message: 'Movie not found' });
    }
    res.status(500).json({ message: 'Server error while fetching movie' });
  }
};

const deleteMovie = async (req, res) => {
  try {
    const movie = await Movie.findByIdAndDelete(req.params.id);

    if (!movie) {
      return res.status(404).json({ message: 'Movie not found' });
    }

    await Review.deleteMany({ movie: req.params.id });

    res.json({ message: 'Movie deleted successfully' });
  } catch (error) {
    console.error('Delete movie error:', error);
    if (error.name === 'CastError') {
      return res.status(404).json({ message: 'Movie not found' });
    }
    res.status(500).json({ message: 'Server error while deleting movie' });
  }
};

const getFeaturedMovies = async (req, res) => {
  try {
    const movies = await Movie.find({ featured: true })
      .sort({ averageRating: -1 })
      .limit(6)
      .lean();

    res.json({ movies });
  } catch (error) {
    console.error('Get featured movies error:', error);
    res.status(500).json({ message: 'Server error while fetching featured movies' });
  }
};

const getTrendingMovies = async (req, res) => {
  try {
    const movies = await Movie.find({ trending: true })
      .sort({ totalReviews: -1 })
      .limit(6)
      .lean();

    res.json({ movies });
  } catch (error) {
    console.error('Get trending movies error:', error);
    res.status(500).json({ message: 'Server error while fetching trending movies' });
  }
};

module.exports = {
  getMovies,
  getMovie,
  createMovie,
  updateMovie,
  deleteMovie,
  getFeaturedMovies,
  getTrendingMovies
};
