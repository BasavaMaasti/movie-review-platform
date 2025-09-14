import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { adminAPI } from '../../services/api';
import LoadingSpinner from '../common/LoadingSpinner';
import StarRating from '../reviews/StarRating';
import {
  FiSearch,
  FiTrash2,
  FiEye,
  FiUser,
  FiFilm
} from 'react-icons/fi';
import { formatDate, formatDateRelative } from '../../utils/helpers';
import toast from 'react-hot-toast';

const ReviewManagement = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const queryClient = useQueryClient();

  const { data: reviewsData, isLoading, error } = useQuery(
    ['admin-reviews', currentPage, searchTerm],
    () => adminAPI.getReviews({
      page: currentPage,
      limit: 10,
      search: searchTerm || undefined
    }),
    {
      select: (data) => data.data,
      keepPreviousData: true
    }
  );

  const deleteReviewMutation = useMutation(
    (reviewId) => adminAPI.deleteReview(reviewId),
    {
      onSuccess: () => {
        toast.success('Review deleted successfully');
        queryClient.invalidateQueries(['admin-reviews']);
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to delete review');
      }
    }
  );

  const handleDeleteReview = (review) => {
    if (window.confirm(`Are you sure you want to delete this review by ${review.user?.username}?`)) {
      deleteReviewMutation.mutate(review._id);
    }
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
        <p className="text-red-600">Error loading reviews</p>
      </div>
    );
  }

  const reviews = reviewsData?.reviews || [];
  const totalPages = reviewsData?.totalPages || 1;
  const total = reviewsData?.total || 0;

  return (
    <div className="space-y-6">
      {/* Header & Search */}
      <div className="card p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Review Management</h3>
            <p className="text-gray-600">{total} reviews total</p>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search reviews, users, or movies..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="input pl-10"
          />
        </div>
      </div>

      {/* Reviews List */}
      <div className="space-y-4">
        {reviews.map((review) => (
          <div key={review._id} className="card p-6">
            <div className="flex items-start justify-between mb-4">
              {/* Review Header */}
              <div className="flex items-start space-x-4 flex-1">
                <img
                  src={
                    review.movie?.posterUrl
                      ? `http://localhost:5000${review.movie.posterUrl}`
                      : "/default-poster.png" // fallback if movie is missing
                  }
                  alt={review.movie?.title || "No Title"}
                  className="w-16 h-24 object-cover rounded"
                />

                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h4 className="font-semibold text-lg text-gray-900">
                      {review.movie?.title || "Deleted Movie"}
                    </h4>
                    <StarRating rating={review.rating} readonly size="sm" />
                  </div>
                  <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
                    <div className="flex items-center space-x-1">
                      <FiUser className="w-4 h-4" />
                      <span>{review.user?.username}</span>
                      <span className="text-gray-400">({review.user?.email})</span>
                    </div>
                    <div>
                      {formatDateRelative(review.createdAt)}
                    </div>
                  </div>
                  <p className="text-gray-700 leading-relaxed">
                    {review.reviewText}
                  </p>
                  {review.helpfulCount > 0 && (
                    <div className="mt-2 text-sm text-gray-500">
                      {review.helpfulCount} people found this helpful
                    </div>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center space-x-2 ml-4">
                {review.movie?._id && (
                  <a
                    href={`/movies/${review.movie._id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                    title="View movie"
                  >
                    <FiEye className="w-4 h-4" />
                  </a>
                )}
                <button
                  onClick={() => handleDeleteReview(review)}
                  disabled={deleteReviewMutation.isLoading}
                  className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                  title="Delete review"
                >
                  <FiTrash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Review Stats */}
            <div className="flex items-center justify-between pt-4 border-t border-gray-100">
              <div className="flex items-center space-x-6 text-sm text-gray-500">
                <span>Review ID: {review._id.slice(-8)}</span>
                <span>Posted: {formatDate(review.createdAt)}</span>
              </div>
              <div className="flex items-center space-x-2">
                {review.rating >= 4 && (
                  <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded">
                    Positive
                  </span>
                )}
                {review.rating === 3 && (
                  <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs font-medium rounded">
                    Neutral
                  </span>
                )}
                {review.rating <= 2 && (
                  <span className="px-2 py-1 bg-red-100 text-red-800 text-xs font-medium rounded">
                    Negative
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {reviews.length === 0 && !isLoading && (
        <div className="card p-12 text-center">
          <FiFilm className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Reviews Found</h3>
          <p className="text-gray-500">
            {searchTerm ? 'No reviews match your search criteria.' : 'No reviews have been submitted yet.'}
          </p>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center space-x-2">
          <button
            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          <span className="px-3 py-2 text-sm text-gray-500">
            Page {currentPage} of {totalPages}
          </span>
          <button
            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default ReviewManagement;
