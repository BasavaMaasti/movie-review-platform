const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Movie title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  genre: [{
    type: String,
    required: [true, 'At least one genre is required'],
    enum: [
      'Action', 'Adventure', 'Animation', 'Biography', 'Comedy', 'Crime',
      'Documentary', 'Drama', 'Family', 'Fantasy', 'History', 'Horror',
      'Musical', 'Mystery', 'Romance', 'Sci-Fi', 'Sport', 'Thriller',
      'War', 'Western'
    ]
  }],
  releaseYear: {
    type: Number,
    required: [true, 'Release year is required'],
    min: [1900, 'Release year must be after 1900'],
    max: [new Date().getFullYear() + 2, 'Release year cannot be more than 2 years in the future']
  },
  director: {
    type: String,
    required: [true, 'Director is required'],
    trim: true,
    maxlength: [100, 'Director name cannot exceed 100 characters']
  },
  cast: [{
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: [100, 'Actor name cannot exceed 100 characters']
    },
    character: {
      type: String,
      trim: true,
      maxlength: [100, 'Character name cannot exceed 100 characters']
    }
  }],
  synopsis: {
    type: String,
    required: [true, 'Synopsis is required'],
    trim: true,
    maxlength: [2000, 'Synopsis cannot exceed 2000 characters']
  },
  posterUrl: {
    type: String,
    default: 'https://via.placeholder.com/300x450/333333/ffffff?text=No+Poster'
  },
  trailerUrl: {
    type: String,
    validate: {
      validator: function(v) {
        return !v || /^https?:\/\/.+/.test(v);
      },
      message: 'Trailer URL must be a valid URL'
    }
  },
  averageRating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  totalReviews: {
    type: Number,
    default: 0,
    min: 0
  },
  duration: {
    type: Number,
    min: [1, 'Duration must be at least 1 minute']
  },
  language: {
    type: String,
    default: 'English'
  },
  country: {
    type: String,
    default: 'USA'
  },
  featured: {
    type: Boolean,
    default: false
  },
  trending: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Index for search functionality
movieSchema.index({ title: 'text', synopsis: 'text', director: 'text' });
movieSchema.index({ genre: 1, releaseYear: 1, averageRating: -1 });

module.exports = mongoose.model('Movie', movieSchema);
