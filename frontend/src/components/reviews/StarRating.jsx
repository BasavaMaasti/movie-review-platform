import React from 'react';
import { FiStar } from 'react-icons/fi';
import classNames from 'classnames';

const StarRating = ({ 
  rating = 0, 
  onRatingChange = null, 
  size = 'md', 
  readonly = false,
  showValue = false 
}) => {
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
    xl: 'w-8 h-8'
  };

  const handleStarClick = (starValue) => {
    if (!readonly && onRatingChange) {
      onRatingChange(starValue);
    }
  };

  return (
    <div className="flex items-center space-x-1">
      <div className="flex items-center space-x-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            disabled={readonly}
            onClick={() => handleStarClick(star)}
            className={classNames(
              'transition-colors',
              sizes[size],
              {
                'cursor-pointer hover:scale-110': !readonly,
                'cursor-default': readonly,
                'text-yellow-400 fill-current': star <= rating,
                'text-gray-300': star > rating,
              }
            )}
          >
            <FiStar className="w-full h-full" fill={star <= rating ? 'currentColor' : 'none'} />
          </button>
        ))}
      </div>
      {showValue && (
        <span className="text-sm text-gray-600 ml-2">
          ({rating.toFixed(1)})
        </span>
      )}
    </div>
  );
};

export default StarRating;
