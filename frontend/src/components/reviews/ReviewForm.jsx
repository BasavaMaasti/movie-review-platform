import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useCreateReview } from '../../hooks/useMovies';
import StarRating from './StarRating';
import LoadingSpinner from '../common/LoadingSpinner';

const ReviewForm = ({ movieId, onSuccess }) => {
  const [rating, setRating] = useState(0);
  const { register, handleSubmit, formState: { errors }, reset } = useForm();
  const createReviewMutation = useCreateReview();

  const onSubmit = async (data) => {
    if (rating === 0) return;

    try {
      await createReviewMutation.mutateAsync({
        movieId,
        reviewData: {
          rating,
          reviewText: data.reviewText
        }
      });
      
      // Reset form
      reset();
      setRating(0);
      
      if (onSuccess) {
        onSuccess();
      }
    } catch (error) {
      // Error is handled by the mutation
    }
  };

  return (
    <div className="card p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Write a Review</h3>
      
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Rating */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Your Rating *
          </label>
          <StarRating 
            rating={rating} 
            onRatingChange={setRating}
            size="lg"
          />
          {rating === 0 && (
            <p className="text-sm text-red-600 mt-1">Please select a rating</p>
          )}
        </div>

        {/* Review Text */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Your Review *
          </label>
          <textarea
            {...register('reviewText', {
              required: 'Review text is required',
              minLength: {
                value: 10,
                message: 'Review must be at least 10 characters long'
              },
              maxLength: {
                value: 1000,
                message: 'Review cannot exceed 1000 characters'
              }
            })}
            rows={4}
            className="input resize-none"
            placeholder="Share your thoughts about this movie..."
          />
          {errors.reviewText && (
            <p className="text-sm text-red-600 mt-1">{errors.reviewText.message}</p>
          )}
        </div>

        {/* Submit Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={createReviewMutation.isLoading || rating === 0}
            className="btn btn-primary flex items-center space-x-2"
          >
            {createReviewMutation.isLoading && <LoadingSpinner size="sm" />}
            <span>Submit Review</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default ReviewForm;
