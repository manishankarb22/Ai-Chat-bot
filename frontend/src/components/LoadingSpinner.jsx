import React from 'react';

const LoadingSpinner = ({ size = 'large', message = 'Loading...' }) => {
  const sizeClasses = {
    small: 'w-4 h-4',
    medium: 'w-8 h-8',
    large: 'w-12 h-12',
    xlarge: 'w-16 h-16'
  };

  const textSizes = {
    small: 'text-sm',
    medium: 'text-base',
    large: 'text-lg',
    xlarge: 'text-xl'
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
      <div className="flex flex-col items-center space-y-4">
        <div className="relative">
          {/* Outer ring */}
          <div className={`${sizeClasses[size]} border-4 border-gray-200 border-solid rounded-full animate-spin`}>
            {/* Inner colored segment */}
            <div className={`${sizeClasses[size]} border-4 border-nvidia-green border-t-transparent border-solid rounded-full animate-spin absolute top-0 left-0`}></div>
          </div>
        </div>
        
        {message && (
          <p className={`${textSizes[size]} text-gray-600 font-medium animate-pulse`}>
            {message}
          </p>
        )}
      </div>
    </div>
  );
};

export default LoadingSpinner;
