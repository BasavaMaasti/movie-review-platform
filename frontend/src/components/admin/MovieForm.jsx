import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation } from 'react-query';
import { moviesAPI } from '../../services/api';
import LoadingSpinner from '../common/LoadingSpinner';
import { FiX, FiPlus, FiTrash2, FiUpload, FiImage } from 'react-icons/fi';
import toast from 'react-hot-toast';

const GENRES = [
  'Action', 'Adventure', 'Animation', 'Biography', 'Comedy', 'Crime',
  'Documentary', 'Drama', 'Family', 'Fantasy', 'History', 'Horror',
  'Musical', 'Mystery', 'Romance', 'Sci-Fi', 'Sport', 'Thriller',
  'War', 'Western'
];

// Helper function to get full image URL
const getFullImageUrl = (posterUrl) => {
  if (!posterUrl) return null;
  
  // If it's already a full URL (starts with http), use as-is
  if (posterUrl.startsWith('http')) {
    return posterUrl;
  }
  
  // If it's a relative path, prepend server URL
  if (posterUrl.startsWith('/uploads')) {
    return `http://localhost:5000${posterUrl}`;
  }
  
  // For any other case, return as-is
  return posterUrl;
};

const MovieForm = ({ movie, onClose, onSuccess }) => {
  const isEditing = !!movie;
  const [selectedGenres, setSelectedGenres] = useState(movie?.genre || []);
  const [castMembers, setCastMembers] = useState(movie?.cast || [{ name: '', character: '' }]);
  const [selectedImage, setSelectedImage] = useState(null);
  // Fix: Use the helper function to get the full URL for existing movies
  const [imagePreview, setImagePreview] = useState(
    movie?.posterUrl ? getFullImageUrl(movie.posterUrl) : null
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      title: movie?.title || '',
      releaseYear: movie?.releaseYear || new Date().getFullYear(),
      director: movie?.director || '',
      synopsis: movie?.synopsis || '',
      posterUrl: movie?.posterUrl || '',
      trailerUrl: movie?.trailerUrl || '',
      duration: movie?.duration || '',
      language: movie?.language || 'English',
      country: movie?.country || 'USA',
      featured: movie?.featured || false,
      trending: movie?.trending || false
    }
  });

  const movieMutation = useMutation(
    (formData) => {
      if (isEditing) {
        return moviesAPI.updateMovieWithImage(movie._id, formData);
      } else {
        return moviesAPI.createMovieWithImage(formData);
      }
    },
    {
      onSuccess: () => {
        toast.success(`Movie ${isEditing ? 'updated' : 'created'} successfully!`);
        onSuccess();
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || `Failed to ${isEditing ? 'update' : 'create'} movie`);
      }
    }
  );

  const handleImageChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedImage(file);

      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

const onSubmit = (data) => {
  // Ensure at least one genre
  if (selectedGenres.length === 0) {
    toast.error('Please select at least one genre');
    return;
  }

  const formData = new FormData();

  // Append all form fields
  formData.append('title', data.title || '');
  formData.append('releaseYear', data.releaseYear || '');
  formData.append('director', data.director || '');
  formData.append('synopsis', data.synopsis || '');
  formData.append('posterUrl', data.posterUrl || '');
  formData.append('trailerUrl', data.trailerUrl || '');
  formData.append('duration', data.duration || '');
  formData.append('language', data.language || '');
  formData.append('country', data.country || '');
  formData.append('featured', data.featured ? 'true' : 'false');
  formData.append('trending', data.trending ? 'true' : 'false');

  // Append genres individually
  selectedGenres.forEach((genre) => {
    formData.append('genre', genre);
  });

  // Append cast as JSON string
  const validCast = castMembers.filter((member) => member.name.trim() !== '');
  formData.append('cast', JSON.stringify(validCast));

  // Append poster file if selected
  if (selectedImage) {
    formData.append('poster', selectedImage);
  }

  // Debug: log all FormData entries
  for (let pair of formData.entries()) {
    console.log(pair[0], pair[1]);
  }

  // Trigger mutation
  movieMutation.mutate(formData);
};
  const handleGenreToggle = (genre) => {
    setSelectedGenres(prev =>
      prev.includes(genre)
        ? prev.filter(g => g !== genre)
        : [...prev, genre]
    );
  };

  const addCastMember = () => {
    setCastMembers(prev => [...prev, { name: '', character: '' }]);
  };

  const removeCastMember = (index) => {
    setCastMembers(prev => prev.filter((_, i) => i !== index));
  };

  const updateCastMember = (index, field, value) => {
    setCastMembers(prev =>
      prev.map((member, i) =>
        i === index ? { ...member, [field]: value } : member
      )
    );
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            {isEditing ? 'Edit Movie' : 'Add New Movie'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <FiX className="w-6 h-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
          {/* Image Upload Section */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Image Preview */}
            <div className="md:col-span-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Movie Poster
              </label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                {imagePreview ? (
                  <div className="relative">
                    <img
                      src={imagePreview}
                      alt="Movie poster preview"
                      className="w-full aspect-[2/3] object-cover rounded"
                      onError={(e) => {
                        console.error('Image failed to load:', imagePreview);
                        e.target.style.display = 'none';
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setImagePreview(null);
                        setSelectedImage(null);
                      }}
                      className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                    >
                      <FiX className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <FiImage className="mx-auto h-12 w-12 text-gray-400" />
                    <p className="mt-2 text-sm text-gray-600">No image selected</p>
                  </div>
                )}
              </div>
            </div>

            {/* Basic Info */}
            <div className="md:col-span-2 space-y-4">
              <div>
                <label className="btn btn-outline w-full flex items-center justify-center space-x-2 cursor-pointer">
                  <FiUpload className="w-4 h-4" />
                  <span>Upload Movie Poster</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>
                <p className="text-xs text-gray-500 mt-1">
                  Recommended: 300x450px, JPG/PNG, max 5MB
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Title *
                  </label>
                  <input
                    {...register('title', { required: 'Title is required' })}
                    type="text"
                    className="input"
                    placeholder="Movie title"
                  />
                  {errors.title && (
                    <p className="text-sm text-red-600 mt-1">{errors.title.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Release Year *
                  </label>
                  <input
                    {...register('releaseYear', {
                      required: 'Release year is required',
                      min: { value: 1900, message: 'Year must be after 1900' },
                      max: { value: new Date().getFullYear() + 2, message: 'Year cannot be too far in future' }
                    })}
                    type="number"
                    className="input"
                    min="1900"
                    max={new Date().getFullYear() + 2}
                  />
                  {errors.releaseYear && (
                    <p className="text-sm text-red-600 mt-1">{errors.releaseYear.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Director *
                </label>
                <input
                  {...register('director', { required: 'Director is required' })}
                  type="text"
                  className="input"
                  placeholder="Director name"
                />
                {errors.director && (
                  <p className="text-sm text-red-600 mt-1">{errors.director.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* Rest of your form remains the same */}
          {/* Genres */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Genres * (Select at least one)
            </label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {GENRES.map(genre => (
                <label key={genre} className="flex items-center">
                  <input
                    type="checkbox"
                    checked={selectedGenres.includes(genre)}
                    onChange={() => handleGenreToggle(genre)}
                    className="rounded border-gray-300 text-primary-600 mr-2"
                  />
                  <span className="text-sm">{genre}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Cast */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-gray-700">
                Cast
              </label>
              <button
                type="button"
                onClick={addCastMember}
                className="btn btn-outline btn-sm flex items-center space-x-1"
              >
                <FiPlus className="w-4 h-4" />
                <span>Add Cast</span>
              </button>
            </div>
            <div className="space-y-3">
              {castMembers.map((member, index) => (
                <div key={index} className="flex items-center space-x-3">
                  <input
                    type="text"
                    placeholder="Actor name"
                    value={member.name}
                    onChange={(e) => updateCastMember(index, 'name', e.target.value)}
                    className="input flex-1"
                  />
                  <input
                    type="text"
                    placeholder="Character name"
                    value={member.character}
                    onChange={(e) => updateCastMember(index, 'character', e.target.value)}
                    className="input flex-1"
                  />
                  {castMembers.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeCastMember(index)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <FiTrash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Synopsis */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Synopsis *
            </label>
            <textarea
              {...register('synopsis', { required: 'Synopsis is required' })}
              rows={4}
              className="input resize-none"
              placeholder="Movie synopsis"
            />
            {errors.synopsis && (
              <p className="text-sm text-red-600 mt-1">{errors.synopsis.message}</p>
            )}
          </div>

          {/* URLs and Additional Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Poster URL (Optional - if not uploading image)
              </label>
              <input
                {...register('posterUrl')}
                type="url"
                className="input"
                placeholder="https://example.com/poster.jpg"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Trailer URL
              </label>
              <input
                {...register('trailerUrl')}
                type="url"
                className="input"
                placeholder="https://youtube.com/watch?v=..."
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Duration (minutes)
              </label>
              <input
                {...register('duration')}
                type="number"
                className="input"
                placeholder="120"
                min="1"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Language
              </label>
              <input
                {...register('language')}
                type="text"
                className="input"
                placeholder="English"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Country
              </label>
              <input
                {...register('country')}
                type="text"
                className="input"
                placeholder="USA"
              />
            </div>
          </div>

          {/* Featured/Trending */}
          <div className="flex items-center space-x-6">
            <label className="flex items-center">
              <input
                {...register('featured')}
                type="checkbox"
                className="rounded border-gray-300 text-primary-600 mr-2"
              />
              <span className="text-sm font-medium text-gray-700">Featured Movie</span>
            </label>
            <label className="flex items-center">
              <input
                {...register('trending')}
                type="checkbox"
                className="rounded border-gray-300 text-primary-600 mr-2"
              />
              <span className="text-sm font-medium text-gray-700">Trending Movie</span>
            </label>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end space-x-4 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="btn btn-outline"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={movieMutation.isLoading}
              className="btn btn-primary flex items-center space-x-2"
            >
              {movieMutation.isLoading && <LoadingSpinner size="sm" />}
              <span>{isEditing ? 'Update Movie' : 'Create Movie'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MovieForm;