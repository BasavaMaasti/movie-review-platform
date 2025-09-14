import React, { useState, useRef } from 'react';
import { FiCamera, FiUpload, FiX, FiCheck } from 'react-icons/fi';

const ProfilePictureUpload = ({ currentImage, onImageSelect, isUploading = false }) => {
  const [preview, setPreview] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);

  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleFileSelect = (file) => {
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    // Validate file size (2MB limit)
    if (file.size > 2 * 1024 * 1024) {
      alert('File size must be less than 2MB');
      return;
    }

    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreview(e.target.result);
    };
    reader.readAsDataURL(file);

    // Pass file to parent component
    onImageSelect(file);
  };

  const handleInputChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const clearSelection = () => {
    setPreview(null);
    onImageSelect(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const currentImageUrl = preview || (currentImage?.startsWith('http') 
    ? currentImage 
    : `${process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:5000'}/${currentImage}`);

  return (
    <div className="flex flex-col items-center space-y-4">
      {/* Current/Preview Image */}
      <div className="relative group">
        <img
          src={currentImageUrl}
          alt="Profile"
          className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-lg"
        />
        
        {/* Upload Overlay */}
        <div
          className={`absolute inset-0 rounded-full bg-black bg-opacity-50 flex items-center justify-center transition-opacity cursor-pointer ${
            dragActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
          }`}
          onClick={() => fileInputRef.current?.click()}
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
        >
          {isUploading ? (
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
          ) : (
            <FiCamera className="w-8 h-8 text-white" />
          )}
        </div>

        {/* Clear Selection Button */}
        {preview && (
          <button
            onClick={clearSelection}
            className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 shadow-lg transition-colors"
            disabled={isUploading}
          >
            <FiX className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Upload Area */}
      <div
        className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors cursor-pointer ${
          dragActive 
            ? 'border-primary-500 bg-primary-50' 
            : 'border-gray-300 hover:border-primary-400 hover:bg-gray-50'
        }`}
        onClick={() => fileInputRef.current?.click()}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <FiUpload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
        <p className="text-sm text-gray-600">
          {dragActive ? (
            'Drop your image here'
          ) : (
            <>
              <span className="font-medium text-primary-600">Click to upload</span> or drag and drop
            </>
          )}
        </p>
        <p className="text-xs text-gray-400 mt-1">
          PNG, JPG, GIF up to 2MB
        </p>
      </div>

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleInputChange}
        className="hidden"
        disabled={isUploading}
      />

      {/* Upload Status */}
      {preview && (
        <div className="flex items-center space-x-2 text-sm">
          <FiCheck className="w-4 h-4 text-green-500" />
          <span className="text-green-600">
            {isUploading ? 'Uploading...' : 'Ready to upload'}
          </span>
        </div>
      )}
    </div>
  );
};

export default ProfilePictureUpload;