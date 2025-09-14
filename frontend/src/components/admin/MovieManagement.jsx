import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { adminAPI, moviesAPI } from '../../services/api';
import LoadingSpinner from '../common/LoadingSpinner';
import MovieForm from './MovieForm';
import {
  FiSearch,
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiEye,
  FiStar,
  FiCalendar
} from 'react-icons/fi';
import { formatDate } from '../../utils/helpers';
import toast from 'react-hot-toast';

const MovieManagement = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [showMovieForm, setShowMovieForm] = useState(false);
  const [editingMovie, setEditingMovie] = useState(null);
  const queryClient = useQueryClient();

  const { data: moviesData, isLoading, error } = useQuery(
    ['admin-movies', currentPage, searchTerm],
    () => adminAPI.getMovies({
      page: currentPage,
      limit: 10,
      search: searchTerm || undefined
    }),
    {
      select: (data) => data.data,
      keepPreviousData: true
    }
  );

  const deleteMovieMutation = useMutation(
    (movieId) => moviesAPI.deleteMovie(movieId),
    {
      onSuccess: () => {
        toast.success('Movie deleted successfully');
        queryClient.invalidateQueries(['admin-movies']);
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to delete movie');
      }
    }
  );

  const handleEditMovie = (movie) => {
    setEditingMovie(movie);
    setShowMovieForm(true);
  };

  const handleDeleteMovie = (movie) => {
    if (window.confirm(`Are you sure you want to delete "${movie.title}"? This will also delete all associated reviews.`)) {
      deleteMovieMutation.mutate(movie._id);
    }
  };

  const handleFormClose = () => {
    setShowMovieForm(false);
    setEditingMovie(null);
  };

  const handleFormSuccess = () => {
    handleFormClose();
    queryClient.invalidateQueries(['admin-movies']);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="card p-8 text-center">
        <p className="text-red-600">Error loading movies</p>
      </div>
    );
  }

  const movies = moviesData?.movies || [];
  const totalPages = moviesData?.totalPages || 1;
  const total = moviesData?.total || 0;

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="card p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Movie Management</h3>
            <p className="text-gray-600">{total} movies total</p>
          </div>
          <button
            onClick={() => setShowMovieForm(true)}
            className="btn btn-primary flex items-center space-x-2"
          >
            <FiPlus className="w-4 h-4" />
            <span>Add Movie</span>
          </button>
        </div>

        {/* Search */}
        <div className="relative">
          <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search movies..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="input pl-10"
          />
        </div>
      </div>

      {/* Movies Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {movies.map((movie) => (
          <div key={movie._id} className="card overflow-hidden">
            <div className="aspect-[2/3] bg-gray-100 relative">
              <img
                src={`http://localhost:5000${movie.posterUrl}`}
                alt={movie.title}
                className="w-full h-full object-cover"
              />

              <div className="absolute top-2 right-2 flex space-x-1">
                {movie.featured && (
                  <span className="bg-yellow-500 text-white px-2 py-1 rounded text-xs font-medium">
                    Featured
                  </span>
                )}
                {movie.trending && (
                  <span className="bg-red-500 text-white px-2 py-1 rounded text-xs font-medium">
                    Trending
                  </span>
                )}
              </div>
            </div>
            <div className="p-4">
              <h4 className="font-semibold text-gray-900 mb-2 line-clamp-2">
                {movie.title}
              </h4>
              <div className="space-y-2 text-sm text-gray-600">
                <div className="flex items-center space-x-2">
                  <FiCalendar className="w-4 h-4" />
                  <span>{movie.releaseYear}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <FiStar className="w-4 h-4" />
                  <span>{movie.averageRating?.toFixed(1) || '0.0'}</span>
                  <span>({movie.totalReviews} reviews)</span>
                </div>
                <div className="text-xs text-gray-500">
                  Added {formatDate(movie.createdAt)}
                </div>
              </div>
              <div className="flex items-center justify-between mt-4">
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleEditMovie(movie)}
                    className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                    title="Edit movie"
                  >
                    <FiEdit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteMovie(movie)}
                    disabled={deleteMovieMutation.isLoading}
                    className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                    title="Delete movie"
                  >
                    <FiTrash2 className="w-4 h-4" />
                  </button>
                </div>
                <a
                  href={`/movies/${movie._id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                  title="View movie"
                >
                  <FiEye className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center space-x-2">
          <button
            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className="px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          <span className="px-3 py-2 text-sm text-gray-500">
            Page {currentPage} of {totalPages}
          </span>
          <button
            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
            className="px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
      )}

      {/* Movie Form Modal */}
      {showMovieForm && (
        <MovieForm
          movie={editingMovie}
          onClose={handleFormClose}
          onSuccess={handleFormSuccess}
        />
      )}
    </div>
  );
};

export default MovieManagement;
