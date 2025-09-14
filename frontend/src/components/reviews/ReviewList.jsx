import React from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useDeleteReview } from '../../hooks/useMovies';
import StarRating from './StarRating';
import LoadingSpinner from '../common/LoadingSpinner';
import { FiThumbsUp, FiEdit2, FiTrash2, FiMoreVertical } from 'react-icons/fi';
import { formatDate } from '../../utils/helpers';

const ReviewItem = ({ review, onEdit }) => {
  const { user, isAuthenticated } = useAuth();
  const deleteReviewMutation = useDeleteReview();

  const canModifyReview = isAuthenticated && (
    user?.id === review.user._id || user?.isAdmin
  );

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this review?')) {
      await deleteReviewMutation.mutateAsync(review._id);
    }
  };

  return (
    <div className="card p-6 space-y-4">
      {/* Review Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center space-x-4">
          <img
            src={review.user.profilePicture}
            alt={review.user.username}
            className="w-12 h-12 rounded-full object-cover"
          />
          <div>
            <h4 className="font-semibold text-gray-900">{review.user.username}</h4>
            <p className="text-sm text-gray-500">{formatDate(review.createdAt)}</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <StarRating rating={review.rating} readonly size="sm" />
          
          {canModifyReview && (
            <div className="relative group">
              <button className="p-1 text-gray-400 hover:text-gray-600">
                <FiMoreVertical className="w-4 h-4" />
              </button>
              <div className="absolute right-0 top-full mt-1 w-32 bg-white border border-gray-200 rounded-md shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10">
                {user?.id === review.user._id && (
                  <button
                    onClick={() => onEdit(review)}
                    className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                  >
                    <FiEdit2 className="w-3 h-3" />
                    <span>Edit</span>
                  </button>
                )}
                <button
                  onClick={handleDelete}
                  disabled={deleteReviewMutation.isLoading}
                  className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                >
                  {deleteReviewMutation.isLoading ? (
                    <LoadingSpinner size="sm" />
                  ) : (
                    <FiTrash2 className="w-3 h-3" />
                  )}
                  <span>Delete</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Review Content */}
      <div className="pl-16">
        <p className="text-gray-700 leading-relaxed">{review.reviewText}</p>
        
        {/* Helpful Actions */}
        <div className="flex items-center space-x-4 mt-4 pt-4 border-t border-gray-100">
          <button className="flex items-center space-x-2 text-sm text-gray-500 hover:text-primary-600 transition-colors">
            <FiThumbsUp className="w-4 h-4" />
            <span>Helpful ({review.helpfulCount || 0})</span>
          </button>
        </div>
      </div>
    </div>
  );
};

const ReviewList = ({ reviews, loading, onEdit }) => {
  if (loading) {
    return (
      <div className="space-y-6">
        {[...Array(3)].map((_, index) => (
          <div key={index} className="card p-6 animate-pulse">
            <div className="flex items-center space-x-4 mb-4">
              <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
              <div className="flex-1">
                <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-1/6"></div>
              </div>
            </div>
            <div className="pl-16 space-y-2">
              <div className="h-4 bg-gray-200 rounded w-full"></div>
              <div className="h-4 bg-gray-200 rounded w-5/6"></div>
              <div className="h-4 bg-gray-200 rounded w-4/6"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!reviews || reviews.length === 0) {
    return (
      <div className="card p-12 text-center">
        <div className="text-gray-400 mb-4">
          <FiEdit2 className="w-12 h-12 mx-auto" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">No reviews yet</h3>
        <p className="text-gray-500">Be the first to share your thoughts about this movie!</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {reviews.map((review) => (
        <ReviewItem 
          key={review._id} 
          review={review} 
          onEdit={onEdit}
        />
      ))}
    </div>
  );
};

export default ReviewList;
