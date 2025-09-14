import axios from 'axios';

// Use environment variable or fallback to local development
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

console.log('API Base URL:', API_BASE_URL); // For debugging

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 seconds timeout
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error);
    
    if (error.code === 'ERR_NETWORK') {
      console.error('Network error - make sure backend is running');
    }
    
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
  getMe: () => api.get('/auth/me'),
};

// Movies API - Fixed with proper FormData handling
export const moviesAPI = {
  getMovies: (params) => api.get('/movies', { params }),
  getMovie: (id) => api.get(`/movies/${id}`),
  getFeatured: () => api.get('/movies/featured'),
  getTrending: () => api.get('/movies/trending'),

  // Create movie with image - receives FormData directly
  createMovieWithImage: (formData) => {
    console.log('API: Sending FormData for movie creation');
    
    // Log FormData contents for debugging
    for (let pair of formData.entries()) {
      console.log('FormData:', pair[0], typeof pair[1] === 'object' ? 'File' : pair[1]);
    }
    
    return api.post('/movies', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      timeout: 30000, // 30 seconds for large uploads
    });
  },

  // Update movie with image - Added missing function
  updateMovieWithImage: (id, formData) => {
    console.log('API: Sending FormData for movie update');
    
    // Log FormData contents for debugging
    for (let pair of formData.entries()) {
      console.log('FormData:', pair[0], typeof pair[1] === 'object' ? 'File' : pair[1]);
    }
    
    return api.put(`/movies/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      timeout: 30000, // 30 seconds for large uploads
    });
  },

  // Regular update without image
  updateMovie: (id, movieData) => api.put(`/movies/${id}`, movieData),
  deleteMovie: (id) => api.delete(`/movies/${id}`),
};

// Reviews API
export const reviewsAPI = {
  getMovieReviews: (movieId, params) => api.get(`/reviews/movies/${movieId}`, { params }),
  createReview: (movieId, reviewData) => api.post(`/reviews/movies/${movieId}`, reviewData),
  updateReview: (reviewId, reviewData) => api.put(`/reviews/${reviewId}`, reviewData),
  deleteReview: (reviewId) => api.delete(`/reviews/${reviewId}`),
  markHelpful: (reviewId) => api.post(`/reviews/${reviewId}/helpful`),
};

// Users API
export const usersAPI = {
  getProfile: (userId) => api.get(`/users/${userId}`),
  updateProfile: (userId, userData) => api.put(`/users/${userId}`, userData),
  
  // New profile picture upload function
  updateProfilePicture: (userId, formData) => {
    console.log('API: Sending FormData for profile picture update');
    
    // Log FormData contents for debugging
    for (let pair of formData.entries()) {
      console.log('FormData:', pair[0], typeof pair[1] === 'object' ? 'File' : pair[1]);
    }
    
    return api.put(`/users/${userId}/profile-picture`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      timeout: 30000, // 30 seconds for large uploads
    });
  },
  
  getWatchlist: (userId, params) => api.get(`/users/${userId}/watchlist`, { params }),
  addToWatchlist: (userId, movieId) => api.post(`/users/${userId}/watchlist`, { movieId }),
  removeFromWatchlist: (userId, movieId) => api.delete(`/users/${userId}/watchlist/${movieId}`),
  getUserReviews: (userId, params) => api.get(`/users/${userId}/reviews`, { params }),
};

// Admin API
export const adminAPI = {
  // Dashboard
  getStats: () => api.get('/admin/stats'),
  
  // User Management
  getUsers: (params) => api.get('/admin/users', { params }),
  updateUser: (userId, userData) => api.put(`/admin/users/${userId}`, userData),
  deleteUser: (userId) => api.delete(`/admin/users/${userId}`),
  
  // Movie Management
  getMovies: (params) => api.get('/admin/movies', { params }),
  
  // Review Management
  getReviews: (params) => api.get('/admin/reviews', { params }),
  deleteReview: (reviewId) => api.delete(`/admin/reviews/${reviewId}`),
};

export default api;