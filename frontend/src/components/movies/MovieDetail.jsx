import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useMovie, useMovieReviews } from '../../hooks/useMovies';
import { useAuth } from '../../hooks/useAuth';
import { usersAPI } from '../../services/api';
import StarRating from '../reviews/StarRating';
import ReviewForm from '../reviews/ReviewForm';
import ReviewList from '../reviews/ReviewList';
import LoadingSpinner, { LoadingPage } from '../common/LoadingSpinner';
import { 
  FiCalendar, 
  FiClock, 
  FiUser, 
  FiPlus, 
  FiCheck, 
  FiPlay, 
  FiShare2,
  FiHeart
} from 'react-icons/fi';
import { formatDate } from '../../utils/helpers';
import toast from 'react-hot-toast';
import { useMutation, useQueryClient } from 'react-query';

const MovieDetail = () => {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [isInWatchlist, setIsInWatchlist] = useState(false);
  const [watchlistLoading, setWatchlistLoading] = useState(false);

  const { data: movie, isLoading: movieLoading, error: movieError } = useMovie(id);
  const { data: reviewsData, isLoading: reviewsLoading } = useMovieReviews(id, { limit: 10 });

  // Check if movie is in user's watchlist
  // Add this debug logging in the MovieDetail component
React.useEffect(() => {
  console.log('MovieDetail - Auth Debug:');
  console.log('isAuthenticated:', isAuthenticated);
  console.log('user:', user);
  console.log('user.id:', user?.id);
  console.log('user._id:', user?._id);
  
  if (isAuthenticated && user && movie) {
    checkWatchlistStatus();
  }
}, [isAuthenticated, user, movie]);

const checkWatchlistStatus = async () => {
  // Try both user.id and user._id in case of inconsistency
  const userId = user?.id || user?._id;
  
  if (!userId) {
    console.error('No valid user ID found:', { user });
    return;
  }

  try {
    console.log('Checking watchlist for user ID:', userId);
    const response = await usersAPI.getWatchlist(userId);
    console.log('Watchlist response:', response);
    const inWatchlist = response.data.watchlist.some(item => item._id === movie._id);
    setIsInWatchlist(inWatchlist);
  } catch (error) {
    console.error('Error checking watchlist:', error);
    console.error('Error details:', error.response?.data);
  }
};

const watchlistMutation = useMutation(
  async () => {
    // Try both user.id and user._id
    const userId = user?.id || user?._id;
    
    if (!userId) {
      throw new Error('User ID not found');
    }

    console.log('Watchlist mutation - User ID:', userId, 'Movie ID:', movie._id);

    if (isInWatchlist) {
      return await usersAPI.removeFromWatchlist(userId, movie._id);
    } else {
      return await usersAPI.addToWatchlist(userId, movie._id);
    }
  },
  {
    onMutate: () => {
      setWatchlistLoading(true);
    },
    onSuccess: () => {
      setIsInWatchlist(!isInWatchlist);
      toast.success(isInWatchlist ? 'Removed from watchlist' : 'Added to watchlist');
      queryClient.invalidateQueries(['watchlist']);
    },
    onError: (error) => {
      console.error('Watchlist mutation error:', error);
      console.error('Error response:', error.response?.data);
      toast.error(error.response?.data?.message || 'Failed to update watchlist');
    },
    onSettled: () => {
      setWatchlistLoading(false);
    }
  }
);

const handleWatchlistToggle = () => {
  const userId = user?.id || user?._id;
  
  if (!isAuthenticated || !userId) {
    console.log('Authentication check failed:', {
      isAuthenticated,
      userId,
      user
    });
    toast.error('Please log in to add movies to your watchlist');
    return;
  }
  
  console.log('Proceeding with watchlist toggle');
  watchlistMutation.mutate();
};
  const handleReviewSuccess = () => {
    setShowReviewForm(false);
    queryClient.invalidateQueries(['movie', id]);
    queryClient.invalidateQueries(['movie-reviews', id]);
  };

  if (movieLoading) {
    return <LoadingPage message="Loading movie details..." />;
  }

  if (movieError) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="card p-8 text-center max-w-md">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Movie not found</h2>
          <p className="text-gray-600 mb-4">
            The movie you're looking for doesn't exist or has been removed.
          </p>
          <button
            onClick={() => window.history.back()}
            className="btn btn-primary"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  if (!movie) return null;

  const userHasReviewed = isAuthenticated && user?.id && reviewsData?.reviews?.some(
    review => review.user._id === user.id
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="relative bg-gray-900 text-white">
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-black/30"></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            {/* Movie Poster */}
            <div className="lg:col-span-1">
              <div className="aspect-[2/3] rounded-lg overflow-hidden shadow-2xl">
                <img
                  src={`http://localhost:5000${movie.posterUrl}`}
                  alt={movie.title}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Movie Info */}
            <div className="lg:col-span-2 space-y-6">
              <div>
                <h1 className="text-4xl font-bold mb-2">{movie.title}</h1>
                <div className="flex flex-wrap items-center gap-4 text-gray-300">
                  <div className="flex items-center space-x-1">
                    <FiCalendar className="w-4 h-4" />
                    <span>{movie.releaseYear}</span>
                  </div>
                  {movie.duration && (
                    <div className="flex items-center space-x-1">
                      <FiClock className="w-4 h-4" />
                      <span>{movie.duration}min</span>
                    </div>
                  )}
                  <div className="flex items-center space-x-1">
                    <FiUser className="w-4 h-4" />
                    <span>{movie.director}</span>
                  </div>
                </div>
              </div>

              {/* Rating */}
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <StarRating 
                    rating={movie.averageRating} 
                    readonly 
                    size="lg" 
                  />
                  <span className="text-xl font-semibold">
                    {movie.averageRating ? movie.averageRating.toFixed(1) : '0.0'}
                  </span>
                </div>
                <span className="text-gray-300">
                  ({movie.totalReviews || 0} reviews)
                </span>
              </div>

              {/* Genres */}
              <div className="flex flex-wrap gap-2">
                {movie.genre?.map((g, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-primary-600 text-white rounded-full text-sm"
                  >
                    {g}
                  </span>
                ))}
              </div>

              {/* Synopsis */}
              <div>
                <h3 className="text-xl font-semibold mb-2">Synopsis</h3>
                <p className="text-gray-300 leading-relaxed">{movie.synopsis}</p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-4">
                {movie.trailerUrl && (
                  <a
                    href={movie.trailerUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn bg-red-600 hover:bg-red-700 text-white flex items-center space-x-2"
                  >
                    <FiPlay className="w-4 h-4" />
                    <span>Watch Trailer</span>
                  </a>
                )}

                <button
                  onClick={handleWatchlistToggle}
                  disabled={watchlistLoading}
                  className={`btn flex items-center space-x-2 ${
                    isInWatchlist
                      ? 'bg-green-600 hover:bg-green-700 text-white'
                      : 'btn bg-red-600 hover:bg-red-700 text-white flex items-center space-x-2'
                  }`}
                >
                  {watchlistLoading ? (
                    <LoadingSpinner size="sm" />
                  ) : isInWatchlist ? (
                    <FiCheck className="w-4 h-4" />
                  ) : (
                    <FiPlus className="w-4 h-4" />
                  )}
                  <span>
                    {isInWatchlist ? 'In Watchlist' : 'Add to Watchlist'}
                  </span>
                </button>

                <button className="btn bg-red-600 hover:bg-red-700 text-white flex items-center space-x-2">
                  <FiShare2 className="w-4 h-4" />
                  <span>Share</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Cast */}
        {movie.cast && movie.cast.length > 0 && (
          <section className="mb-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Cast</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {movie.cast.slice(0, 12).map((actor, index) => (
                <div key={index} className="text-center">
                  <div className="w-20 h-20 bg-gray-200 rounded-full mx-auto mb-2 flex items-center justify-center">
                    <FiUser className="w-8 h-8 text-gray-400" />
                  </div>
                  <p className="font-medium text-sm text-gray-900">{actor.name}</p>
                  {actor.character && (
                    <p className="text-xs text-gray-600">{actor.character}</p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Reviews Section */}
        <section>
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-gray-900">
              Reviews ({reviewsData?.total || 0})
            </h2>
            
            {isAuthenticated && !userHasReviewed && (
              <button
                onClick={() => setShowReviewForm(!showReviewForm)}
                className="btn btn-primary flex items-center space-x-2"
              >
                <FiPlus className="w-4 h-4" />
                <span>Write Review</span>
              </button>
            )}
          </div>

          {/* Review Form */}
          {showReviewForm && isAuthenticated && !userHasReviewed && (
            <div className="mb-8">
              <ReviewForm 
                movieId={id}
                onSuccess={handleReviewSuccess}
              />
            </div>
          )}

          {/* User's existing review notice */}
          {userHasReviewed && (
            <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-blue-800">
                You have already reviewed this movie. You can edit your review from your profile page.
              </p>
            </div>
          )}

          {/* Reviews List */}
          <ReviewList
            reviews={reviewsData?.reviews}
            loading={reviewsLoading}
            onEdit={() => {
              toast.info('Edit functionality coming soon!');
            }}
          />

          {/* Load More Reviews */}
          {reviewsData && reviewsData.totalPages > 1 && (
            <div className="text-center mt-8">
              <button className="btn btn-outline">
                Load More Reviews
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default MovieDetail;
