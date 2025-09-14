import React from 'react';
import { useQuery } from 'react-query';
import { adminAPI } from '../../services/api';
import LoadingSpinner from '../common/LoadingSpinner';
import { 
  FiUsers, 
  FiFilm, 
  FiMessageSquare, 
  FiUserCheck,
  FiTrendingUp,
  FiActivity
} from 'react-icons/fi';
import { formatDateRelative, formatDate } from '../../utils/helpers';

const AdminStats = () => {
  const { data: stats, isLoading, error } = useQuery(
    'admin-stats',
    adminAPI.getStats,
    {
      select: (data) => data.data,
      refetchInterval: 60000 // Refetch every minute
    }
  );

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
        <p className="text-red-600">Error loading dashboard stats</p>
        <p className="text-sm text-gray-500 mt-2">
          {error.response?.data?.message || error.message}
        </p>
      </div>
    );
  }

  // Provide default empty objects to prevent null/undefined errors
  const { 
    overview = {}, 
    recentActivities = { movies: [], users: [], reviews: [] }, 
    topRatedMovies = [] 
  } = stats || {};

  return (
    <div className="space-y-8">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Users"
          value={overview.totalUsers || 0}
          icon={FiUsers}
          color="blue"
        />
        <StatCard
          title="Total Movies"
          value={overview.totalMovies || 0}
          icon={FiFilm}
          color="purple"
        />
        <StatCard
          title="Total Reviews"
          value={overview.totalReviews || 0}
          icon={FiMessageSquare}
          color="green"
        />
        <StatCard
          title="Admin Users"
          value={overview.totalAdmins || 0}
          icon={FiUserCheck}
          color="red"
        />
      </div>

      {/* Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Movies */}
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <FiFilm className="w-5 h-5 mr-2" />
            Recent Movies
          </h3>
          <div className="space-y-4">
            {recentActivities.movies && recentActivities.movies.length > 0 ? (
              recentActivities.movies.map((movie) => (
                <div key={movie._id} className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium text-gray-900">{movie.title || 'Untitled'}</h4>
                    <p className="text-sm text-gray-500">
                      {movie.createdAt ? formatDateRelative(movie.createdAt) : 'Recently added'}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium">
                      ⭐ {movie.averageRating?.toFixed(1) || '0.0'}
                    </div>
                    <div className="text-xs text-gray-500">
                      {movie.totalReviews || 0} reviews
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-4">No recent movies</p>
            )}
          </div>
        </div>

        {/* Recent Users */}
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <FiUsers className="w-5 h-5 mr-2" />
            Recent Users
          </h3>
          <div className="space-y-4">
            {recentActivities.users && recentActivities.users.length > 0 ? (
              recentActivities.users.map((user) => (
                <div key={user._id} className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium text-gray-900">{user.username || 'Anonymous'}</h4>
                    <p className="text-sm text-gray-500">{user.email || 'No email'}</p>
                  </div>
                  <div className="text-sm text-gray-500">
                    {user.joinDate ? formatDateRelative(user.joinDate) : 'Recently joined'}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-4">No recent users</p>
            )}
          </div>
        </div>
      </div>

      {/* Recent Reviews & Top Movies */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Reviews */}
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <FiMessageSquare className="w-5 h-5 mr-2" />
            Recent Reviews
          </h3>
          <div className="space-y-4">
            {recentActivities.reviews && recentActivities.reviews.length > 0 ? (
              recentActivities.reviews.map((review) => (
                <div key={review._id} className="border-b border-gray-100 pb-4 last:border-b-0">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <span className="font-medium text-gray-900">
                          {review.user?.username || 'Anonymous User'}
                        </span>
                        <div className="flex text-yellow-400">
                          {[...Array(5)].map((_, i) => (
                            <span key={i}>
                              {i < (review.rating || 0) ? '★' : '☆'}
                            </span>
                          ))}
                        </div>
                      </div>
                      <p className="text-sm font-medium text-gray-700 mb-1">
                        {review.movie?.title || 'Unknown Movie'}
                      </p>
                      <p className="text-sm text-gray-600 line-clamp-2">
                        {review.reviewText || 'No review text'}
                      </p>
                    </div>
                    <div className="text-xs text-gray-500 ml-4">
                      {review.createdAt ? formatDateRelative(review.createdAt) : 'Recently'}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-4">No recent reviews</p>
            )}
          </div>
        </div>

        {/* Top Rated Movies */}
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <FiTrendingUp className="w-5 h-5 mr-2" />
            Top Rated Movies
          </h3>
          <div className="space-y-4">
            {topRatedMovies && topRatedMovies.length > 0 ? (
              topRatedMovies.map((movie, index) => (
                <div key={movie._id} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="flex-shrink-0 w-8 h-8 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center text-sm font-medium">
                      #{index + 1}
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">{movie.title || 'Untitled'}</h4>
                      <p className="text-sm text-gray-500">
                        {movie.totalReviews || 0} reviews
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-yellow-600">
                      {movie.averageRating?.toFixed(1) || '0.0'}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-4">No rated movies yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon: Icon, color }) => {
  const colorClasses = {
    blue: 'bg-blue-500',
    purple: 'bg-purple-500',
    green: 'bg-green-500',
    red: 'bg-red-500'
  };

  return (
    <div className="card p-6">
      <div className="flex items-center">
        <div className={`${colorClasses[color]} p-3 rounded-lg`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        <div className="ml-4">
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
      </div>
    </div>
  );
};

export default AdminStats;
