import React from 'react';
import { Link } from 'react-router-dom';
import StarRating from '../reviews/StarRating';
import { FiCalendar, FiClock } from 'react-icons/fi';

const MovieCard = ({ movie, className = '' }) => {
  const genreDisplay = movie.genre?.slice(0, 2).join(', ') + 
    (movie.genre?.length > 2 ? `, +${movie.genre.length - 2}` : '');

  return (
    <div className={`card overflow-hidden group hover:shadow-lg transition-all duration-300 ${className}`}>
      <Link to={`/movies/${movie._id}`} className="block">
        {/* Movie Poster */}
        <div className="aspect-[2/3] overflow-hidden bg-gray-100">
          <img
             src={`http://localhost:5000${movie.posterUrl}`}
            alt={movie.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
        </div>

        {/* Movie Info */}
        <div className="p-4">
          <h3 className="font-semibold text-gray-900 text-lg mb-2 line-clamp-2 group-hover:text-primary-600 transition-colors">
            {movie.title}
          </h3>
          
          <div className="space-y-2 mb-3">
            {/* Rating */}
            {movie.averageRating > 0 && (
              <div className="flex items-center justify-between">
                <StarRating 
                  rating={movie.averageRating} 
                  readonly 
                  size="sm" 
                />
                <span className="text-sm text-gray-500">
                  ({movie.totalReviews || 0})
                </span>
              </div>
            )}

            {/* Year and Duration */}
            <div className="flex items-center text-sm text-gray-500 space-x-4">
              <div className="flex items-center space-x-1">
                <FiCalendar className="w-3 h-3" />
                <span>{movie.releaseYear}</span>
              </div>
              {movie.duration && (
                <div className="flex items-center space-x-1">
                  <FiClock className="w-3 h-3" />
                  <span>{movie.duration}min</span>
                </div>
              )}
            </div>

            {/* Genre */}
            <div className="text-sm text-gray-600">
              {genreDisplay}
            </div>
          </div>

          {/* Synopsis Preview */}
          <p className="text-sm text-gray-600 line-clamp-3">
            {movie.synopsis}
          </p>
        </div>
      </Link>
    </div>
  );
};

export default MovieCard;
