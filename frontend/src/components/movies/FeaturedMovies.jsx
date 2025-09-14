import React from 'react';
import { Link } from 'react-router-dom';
import { useFeaturedMovies } from '../../hooks/useMovies';
import MovieCard from './MovieCard';
import { LoadingMovieCard } from '../common/LoadingSpinner';
import { FiStar, FiArrowRight } from 'react-icons/fi';

const FeaturedMovies = ({ limit = 6, showHeader = true, showViewAll = true }) => {
  const { data: movies, isLoading, error } = useFeaturedMovies();

  const displayMovies = limit ? movies?.slice(0, limit) : movies;

  if (isLoading) {
    return (
      <section className="py-8">
        {showHeader && (
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <FiStar className="w-6 h-6 text-primary-600" />
              <h2 className="text-2xl font-bold text-gray-900">Featured Movies</h2>
            </div>
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[...Array(limit || 4)].map((_, index) => (
            <LoadingMovieCard key={index} />
          ))}
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="py-8">
        {showHeader && (
          <div className="flex items-center space-x-3 mb-6">
            <FiStar className="w-6 h-6 text-primary-600" />
            <h2 className="text-2xl font-bold text-gray-900">Featured Movies</h2>
          </div>
        )}
        <div className="card p-8 text-center">
          <p className="text-gray-500">Unable to load featured movies at this time.</p>
        </div>
      </section>
    );
  }

  if (!displayMovies || displayMovies.length === 0) {
    return (
      <section className="py-8">
        {showHeader && (
          <div className="flex items-center space-x-3 mb-6">
            <FiStar className="w-6 h-6 text-primary-600" />
            <h2 className="text-2xl font-bold text-gray-900">Featured Movies</h2>
          </div>
        )}
        <div className="card p-8 text-center">
          <p className="text-gray-500">No featured movies available at the moment.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="py-8">
      {showHeader && (
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <FiStar className="w-6 h-6 text-primary-600" />
            <h2 className="text-2xl font-bold text-gray-900">Featured Movies</h2>
          </div>
          {showViewAll && (
            <Link
              to="/movies?featured=true"
              className="flex items-center space-x-2 text-primary-600 hover:text-primary-700 font-medium group"
            >
              <span>View all</span>
              <FiArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {displayMovies.map((movie) => (
          <MovieCard key={movie._id} movie={movie} />
        ))}
      </div>
    </section>
  );
};

export default FeaturedMovies;
