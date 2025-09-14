import React from 'react';
import MovieCard from './MovieCard';
import { LoadingMovieCard } from '../common/LoadingSpinner';
import { FiFilm } from 'react-icons/fi';

const MovieList = ({ 
  movies, 
  loading, 
  error, 
  emptyMessage = "No movies found",
  className = ""
}) => {
  if (loading) {
    return (
      <div className={`grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 ${className}`}>
        {[...Array(8)].map((_, index) => (
          <LoadingMovieCard key={index} />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="card p-12 text-center">
        <div className="text-red-500 mb-4">
          <FiFilm className="w-12 h-12 mx-auto" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">Error loading movies</h3>
        <p className="text-gray-500">{error.message || 'Something went wrong'}</p>
      </div>
    );
  }

  if (!movies || movies.length === 0) {
    return (
      <div className="card p-12 text-center">
        <div className="text-gray-400 mb-4">
          <FiFilm className="w-12 h-12 mx-auto" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">No Movies Found</h3>
        <p className="text-gray-500">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className={`grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 ${className}`}>
      {movies.map((movie) => (
        <MovieCard key={movie._id} movie={movie} />
      ))}
    </div>
  );
};

export default MovieList;
