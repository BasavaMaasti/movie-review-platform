import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useQuery } from 'react-query';
import { usersAPI } from '../services/api';
import LoadingSpinner, { LoadingPage, LoadingCard } from '../components/common/LoadingSpinner';
import MovieCard from '../components/movies/MovieCard';
import ReviewList from '../components/reviews/ReviewList';
import StarRating from '../components/reviews/StarRating';
import ProfilePictureUpload from '../components/common/ProfilePictureUpload';
import { 
  FiUser, 
  FiEdit3, 
  FiCalendar, 
  FiStar, 
  FiHeart, 
  FiMessageSquare,
  FiSettings,
  FiBookmark,
  FiSave,
  FiX
} from 'react-icons/fi';
import { formatDate, formatDateRelative } from '../utils/helpers';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [isEditing, setIsEditing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [editData, setEditData] = useState({
    username: user?.username || ''
  });

  // Fetch user profile data
  const { data: profileData, isLoading: profileLoading } = useQuery(
    ['user-profile', user?._id || user?.id],
    () => usersAPI.getProfile(user?._id || user?.id),
    {
      enabled: !!(user?._id || user?.id),
      select: (data) => data.data
    }
  );

  // Fetch user watchlist
  const { data: watchlistData, isLoading: watchlistLoading } = useQuery(
    ['user-watchlist', user?._id || user?.id],
    () => usersAPI.getWatchlist(user?._id || user?.id),
    {
      enabled: !!(user?._id || user?.id) && activeTab === 'watchlist',
      select: (data) => data.data
    }
  );

  // Fetch user reviews
  const { data: reviewsData, isLoading: reviewsLoading } = useQuery(
    ['user-reviews', user?._id || user?.id],
    () => usersAPI.getUserReviews(user?._id || user?.id),
    {
      enabled: !!(user?._id || user?.id) && activeTab === 'reviews',
      select: (data) => data.data
    }
  );

  const handleEditProfile = async () => {
    try {
      const response = await usersAPI.updateProfile(user?._id || user?.id, editData);
      updateUser(response.data.user);
      setIsEditing(false);
      toast.success('Profile updated successfully!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    }
  };

  const handleProfilePictureUpload = async () => {
    if (!selectedFile) {
      toast.error('Please select an image first');
      return;
    }

    try {
      setIsUploading(true);
      
      const formData = new FormData();
      formData.append('profilePicture', selectedFile);

      const response = await usersAPI.updateProfilePicture(user?._id || user?.id, formData);
      
      // Update user context with new profile picture
      updateUser(response.data.user);
      
      // Clear selected file
      setSelectedFile(null);
      
      toast.success('Profile picture updated successfully!');
    } catch (error) {
      console.error('Profile picture upload error:', error);
      toast.error(error.response?.data?.message || 'Failed to update profile picture');
    } finally {
      setIsUploading(false);
    }
  };

  const handleImageSelect = (file) => {
    setSelectedFile(file);
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: FiUser },
    { id: 'reviews', label: 'My Reviews', icon: FiMessageSquare },
    { id: 'watchlist', label: 'Watchlist', icon: FiBookmark },
    { id: 'settings', label: 'Settings', icon: FiSettings }
  ];

  if (profileLoading) {
    return <LoadingPage message="Loading profile..." />;
  }

  // Get current profile picture URL
  const getProfilePictureUrl = (profilePicture) => {
    if (!profilePicture || profilePicture.includes('placeholder')) {
      return 'https://via.placeholder.com/150x150/007bff/ffffff?text=User';
    }
    
    if (profilePicture.startsWith('http')) {
      return profilePicture;
    }
    
    // For local uploads
    const baseUrl = process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:5000';
    return `${baseUrl}/${profilePicture}`;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Profile Header */}
        <div className="card p-6 mb-8">
          <div className="flex flex-col md:flex-row items-start md:items-center space-y-6 md:space-y-0 md:space-x-8">
            {/* Profile Picture Section */}
            <div className="flex flex-col items-center space-y-4">
              {isEditing ? (
                <div>
                  <ProfilePictureUpload
                    currentImage={getProfilePictureUrl(user?.profilePicture)}
                    onImageSelect={handleImageSelect}
                    isUploading={isUploading}
                  />
                  {selectedFile && (
                    <div className="flex space-x-2 mt-4">
                      <button
                        onClick={handleProfilePictureUpload}
                        disabled={isUploading}
                        className="btn btn-primary text-sm flex items-center space-x-2"
                      >
                        <FiSave className="w-4 h-4" />
                        <span>{isUploading ? 'Uploading...' : 'Save Picture'}</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="relative">
                  <img
                    src={getProfilePictureUrl(user?.profilePicture)}
                    alt={user?.username}
                    className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-lg"
                  />
                </div>
              )}
            </div>

            {/* Profile Info */}
            <div className="flex-1">
              {isEditing ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Username
                    </label>
                    <input
                      type="text"
                      value={editData.username}
                      onChange={(e) => setEditData(prev => ({ ...prev, username: e.target.value }))}
                      className="input max-w-xs"
                    />
                  </div>
                  <div className="flex space-x-3">
                    <button
                      onClick={handleEditProfile}
                      className="btn btn-primary flex items-center space-x-2"
                    >
                      <FiSave className="w-4 h-4" />
                      <span>Save Changes</span>
                    </button>
                    <button
                      onClick={() => {
                        setIsEditing(false);
                        setSelectedFile(null);
                        setEditData({
                          username: user?.username || ''
                        });
                      }}
                      className="btn btn-outline flex items-center space-x-2"
                    >
                      <FiX className="w-4 h-4" />
                      <span>Cancel</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="flex items-center space-x-3 mb-2">
                    <h1 className="text-3xl font-bold text-gray-900">{user?.username}</h1>
                    <button
                      onClick={() => setIsEditing(true)}
                      className="text-gray-400 hover:text-primary-600 transition-colors"
                    >
                      <FiEdit3 className="w-5 h-5" />
                    </button>
                  </div>
                  <p className="text-gray-600 mb-4">{user?.email}</p>
                  <div className="flex items-center space-x-4 text-sm text-gray-500">
                    <div className="flex items-center space-x-1">
                      <FiCalendar className="w-4 h-4" />
                      <span>Joined {formatDate(user?.joinDate)}</span>
                    </div>
                    {user?.isAdmin && (
                      <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs font-medium">
                        Admin
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-6 text-center">
              <div>
                <div className="text-2xl font-bold text-gray-900">
                  {profileData?.stats?.totalReviews || 0}
                </div>
                <div className="text-sm text-gray-500">Reviews</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">
                  {profileData?.stats?.averageRating || 0}
                </div>
                <div className="text-sm text-gray-500">Avg Rating</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">
                  {watchlistData?.total || 0}
                </div>
                <div className="text-sm text-gray-500">Watchlist</div>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="card mb-8">
          <div className="flex space-x-8 px-6">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 py-4 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === tab.id
                      ? 'border-primary-600 text-primary-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Content */}
        <div className="space-y-8">
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Recent Reviews */}
              <div className="card p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Reviews</h3>
                {profileData?.reviews?.length > 0 ? (
                  <div className="space-y-4">
                    {profileData.reviews.slice(0, 3).map((review) => (
                      <div key={review._id} className="border-b border-gray-200 pb-4 last:border-b-0">
                        <div className="flex items-start space-x-3">
                          <img
                            src={review.movie?.posterUrl}
                            alt={review.movie?.title}
                            className="w-12 h-16 object-cover rounded"
                          />
                          <div className="flex-1 min-w-0">
                            <h4 className="font-medium text-gray-900 truncate">
                              {review.movie?.title}
                            </h4>
                            <StarRating rating={review.rating} readonly size="sm" />
                            <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                              {review.reviewText}
                            </p>
                            <p className="text-xs text-gray-400 mt-2">
                              {formatDateRelative(review.createdAt)}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-8">No reviews yet</p>
                )}
              </div>

              {/* Watchlist Preview */}
              <div className="card p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Watchlist</h3>
                {watchlistData?.watchlist?.length > 0 ? (
                  <div className="grid grid-cols-2 gap-4">
                    {watchlistData.watchlist.slice(0, 4).map((movie) => (
                      <div key={movie._id} className="text-center">
                        <img
                          src={movie.posterUrl}
                          alt={movie.title}
                          className="w-full aspect-[2/3] object-cover rounded mb-2"
                        />
                        <h5 className="text-sm font-medium text-gray-900 truncate">
                          {movie.title}
                        </h5>
                        <p className="text-xs text-gray-500">{movie.releaseYear}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-8">No movies in watchlist</p>
                )}
              </div>
            </div>
          )}

          {/* Reviews Tab */}
          {activeTab === 'reviews' && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">My Reviews</h2>
                <p className="text-gray-600">
                  {reviewsData?.total || 0} reviews
                </p>
              </div>
              
              {reviewsLoading ? (
                <div className="space-y-6">
                  {[...Array(3)].map((_, i) => (
                    <LoadingCard key={i} />
                  ))}
                </div>
              ) : (
                <ReviewList
                  reviews={reviewsData?.reviews}
                  loading={reviewsLoading}
                />
              )}
            </div>
          )}

          {/* Watchlist Tab */}
          {activeTab === 'watchlist' && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">My Watchlist</h2>
                <p className="text-gray-600">
                  {watchlistData?.total || 0} movies
                </p>
              </div>
              
              {watchlistLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {[...Array(8)].map((_, i) => (
                    <LoadingCard key={i} />
                  ))}
                </div>
              ) : watchlistData?.watchlist?.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {watchlistData.watchlist.map((movie) => (
                    <MovieCard key={movie._id} movie={movie} />
                  ))}
                </div>
              ) : (
                <div className="card p-12 text-center">
                  <FiHeart className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Your watchlist is empty
                  </h3>
                  <p className="text-gray-500 mb-6">
                    Start adding movies you want to watch later!
                  </p>
                  <button
                    onClick={() => window.location.href = '/movies'}
                    className="btn btn-primary"
                  >
                    Browse Movies
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Settings Tab */}
          {activeTab === 'settings' && (
            <div className="card p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Account Settings</h2>
              
              <div className="space-y-6">
                {/* Account Information */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Account Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Username
                      </label>
                      <p className="text-gray-900">{user?.username}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Email
                      </label>
                      <p className="text-gray-900">{user?.email}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Member Since
                      </label>
                      <p className="text-gray-900">{formatDate(user?.joinDate)}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Account Type
                      </label>
                      <p className="text-gray-900">
                        {user?.isAdmin ? 'Administrator' : 'Regular User'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Danger Zone */}
                <div className="border-t border-gray-200 pt-6">
                  <h3 className="text-lg font-semibold text-red-600 mb-4">
                    Danger Zone
                  </h3>
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <h4 className="font-medium text-red-800 mb-2">Delete Account</h4>
                    <p className="text-sm text-red-600 mb-4">
                      Once you delete your account, there is no going back. 
                      This will permanently delete your profile, reviews, and watchlist.
                    </p>
                    <button className="btn bg-red-600 hover:bg-red-700 text-white">
                      Delete Account
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;