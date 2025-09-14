// API Configuration
export const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Pagination
export const ITEMS_PER_PAGE = 12;
export const REVIEWS_PER_PAGE = 10;

// Movie Genres
export const MOVIE_GENRES = [
  'Action', 'Adventure', 'Animation', 'Biography', 'Comedy', 'Crime',
  'Documentary', 'Drama', 'Family', 'Fantasy', 'History', 'Horror',
  'Musical', 'Mystery', 'Romance', 'Sci-Fi', 'Sport', 'Thriller',
  'War', 'Western'
];

// Rating Scale
export const RATING_SCALE = {
  MIN: 1,
  MAX: 5
};

// Local Storage Keys
export const STORAGE_KEYS = {
  TOKEN: 'token',
  USER: 'user',
  THEME: 'theme'
};

// Routes
export const ROUTES = {
  HOME: '/',
  MOVIES: '/movies',
  MOVIE_DETAILS: '/movies/:id',
  LOGIN: '/login',
  REGISTER: '/register',
  PROFILE: '/profile'
};

// Image Placeholders
export const PLACEHOLDERS = {
  MOVIE_POSTER: 'https://via.placeholder.com/300x450/333333/ffffff?text=No+Poster',
  USER_AVATAR: 'https://via.placeholder.com/150x150/007bff/ffffff?text=User'
};

// Validation Rules
export const VALIDATION = {
  USERNAME: {
    MIN_LENGTH: 3,
    MAX_LENGTH: 30,
    PATTERN: /^[a-zA-Z0-9_]+$/
  },
  PASSWORD: {
    MIN_LENGTH: 6,
    PATTERN: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/
  },
  REVIEW: {
    MIN_LENGTH: 10,
    MAX_LENGTH: 1000
  }
};

// Toast Messages
export const MESSAGES = {
  LOGIN_SUCCESS: 'Login successful!',
  LOGOUT_SUCCESS: 'Logged out successfully',
  REGISTRATION_SUCCESS: 'Registration successful!',
  REVIEW_SUBMITTED: 'Review submitted successfully!',
  REVIEW_UPDATED: 'Review updated successfully!',
  REVIEW_DELETED: 'Review deleted successfully!',
  WATCHLIST_ADDED: 'Movie added to watchlist!',
  WATCHLIST_REMOVED: 'Movie removed from watchlist!',
  PROFILE_UPDATED: 'Profile updated successfully!',
  ERROR_GENERIC: 'Something went wrong. Please try again.',
  ERROR_NETWORK: 'Network error. Please check your connection.',
  ERROR_UNAUTHORIZED: 'Please log in to continue.'
};

export default {
  API_BASE_URL,
  ITEMS_PER_PAGE,
  REVIEWS_PER_PAGE,
  MOVIE_GENRES,
  RATING_SCALE,
  STORAGE_KEYS,
  ROUTES,
  PLACEHOLDERS,
  VALIDATION,
  MESSAGES
};
