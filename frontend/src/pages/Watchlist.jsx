import React from 'react';
import { useAuth } from '../hooks/useAuth';
import { usersAPI } from '../services/api';
import { useQuery } from 'react-query';
import MovieCard from '../components/movies/MovieCard';
import LoadingSpinner from '../components/common/LoadingSpinner';

const Watchlist = () => {
  const { user, isAuthenticated } = useAuth();
  const userId = user?._id || user?.id;

  // Debug user info
  console.log('🔍 USER DEBUG:', { 
    user, 
    userId, 
    isAuthenticated,
    userKeys: user ? Object.keys(user) : 'no user'
  });

  const { data, isLoading, error } = useQuery(
    ['watchlist', userId],
    () => usersAPI.getWatchlist(userId),
    {
      enabled: isAuthenticated && !!userId,
    }
  );

  // Debug query results
  console.log('🔍 QUERY DEBUG:', { 
    data, 
    isLoading, 
    error,
    queryEnabled: isAuthenticated && !!userId 
  });

  // Debug data structure
  console.log('🔍 Full response:', data);
  console.log('🔍 Backend data:', data?.data);
  
  if (data) {
    console.log('🔍 DATA STRUCTURE:', JSON.stringify(data, null, 2));
  }

  if (!isAuthenticated) {
    return (
      <div className="text-center py-8">
        <p className="text-lg">Please log in to view your watchlist.</p>
      </div>
    );
  }

  if (isLoading) {
    console.log('🔍 Loading watchlist...');
    return <LoadingSpinner />;
  }

  if (error) {
    console.log('🔍 Error loading watchlist:', error);
    return (
      <div className="text-center py-8">
        <p className="text-red-500 text-lg">Error loading watchlist.</p>
        <p className="text-sm text-gray-600">{error.message}</p>
      </div>
    );
  }

  // FIXED: Access the correct data path
  const watchlist = data?.data?.watchlist || [];
  
  console.log('🔍 Final watchlist array:', watchlist);
  console.log('🔍 Watchlist length:', watchlist.length);
  console.log('🔍 First item:', watchlist[0]);

  if (watchlist.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-lg">Your watchlist is empty.</p>
        <p className="text-gray-600">Start adding movies to your watchlist!</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">My Watchlist ({watchlist.length})</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {watchlist.map((movie, index) => {
          console.log(`🔍 Rendering movie ${index}:`, movie);
          return (
            <MovieCard key={movie._id || movie.id || index} movie={movie} />
          );
        })}
      </div>
    </div>
  );
};

export default Watchlist;