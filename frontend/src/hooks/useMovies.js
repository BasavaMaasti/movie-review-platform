import { useQuery, useMutation, useQueryClient } from 'react-query';
import { moviesAPI, reviewsAPI } from '../services/api';
import toast from 'react-hot-toast';

export const useMovies = (params = {}) => {
  return useQuery(
    ['movies', params],
    () => moviesAPI.getMovies(params),
    {
      keepPreviousData: true,
      select: (data) => data.data,
    }
  );
};

export const useMovie = (id) => {
  return useQuery(
    ['movie', id],
    () => moviesAPI.getMovie(id),
    {
      enabled: !!id,
      select: (data) => data.data,
    }
  );
};

export const useFeaturedMovies = () => {
  return useQuery(
    'featured-movies',
    moviesAPI.getFeatured,
    {
      select: (data) => data.data.movies,
    }
  );
};

export const useTrendingMovies = () => {
  return useQuery(
    'trending-movies',
    moviesAPI.getTrending,
    {
      select: (data) => data.data.movies,
    }
  );
};

export const useMovieReviews = (movieId, params = {}) => {
  return useQuery(
    ['movie-reviews', movieId, params],
    () => reviewsAPI.getMovieReviews(movieId, params),
    {
      enabled: !!movieId,
      select: (data) => data.data,
    }
  );
};

export const useCreateReview = () => {
  const queryClient = useQueryClient();

  return useMutation(
    ({ movieId, reviewData }) => reviewsAPI.createReview(movieId, reviewData),
    {
      onSuccess: (data, variables) => {
        toast.success('Review submitted successfully!');
        // Invalidate and refetch movie reviews
        queryClient.invalidateQueries(['movie-reviews', variables.movieId]);
        queryClient.invalidateQueries(['movie', variables.movieId]);
      },
      onError: (error) => {
        const message = error.response?.data?.message || 'Failed to submit review';
        toast.error(message);
      },
    }
  );
};

export const useUpdateReview = () => {
  const queryClient = useQueryClient();

  return useMutation(
    ({ reviewId, reviewData }) => reviewsAPI.updateReview(reviewId, reviewData),
    {
      onSuccess: () => {
        toast.success('Review updated successfully!');
        queryClient.invalidateQueries(['movie-reviews']);
        queryClient.invalidateQueries(['user-reviews']);
      },
      onError: (error) => {
        const message = error.response?.data?.message || 'Failed to update review';
        toast.error(message);
      },
    }
  );
};

export const useDeleteReview = () => {
  const queryClient = useQueryClient();

  return useMutation(
    (reviewId) => reviewsAPI.deleteReview(reviewId),
    {
      onSuccess: () => {
        toast.success('Review deleted successfully!');
        queryClient.invalidateQueries(['movie-reviews']);
        queryClient.invalidateQueries(['user-reviews']);
      },
      onError: (error) => {
        const message = error.response?.data?.message || 'Failed to delete review';
        toast.error(message);
      },
    }
  );
};
