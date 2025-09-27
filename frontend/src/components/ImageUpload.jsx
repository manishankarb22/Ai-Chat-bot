import React, { useState, useRef, useCallback } from 'react';
import { Camera, Upload, X, Eye, AlertCircle } from 'lucide-react';
import nvidiaApiService from '../services/nvidiaApiService';

const ImageUpload = ({ 
  onImageSelect, 
  onImageRemove, 
  selectedImage, 
  disabled = false,
  className = "" 
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  // Handle file validation and processing
  const processFile = useCallback(async (file) => {
    setError(null);
    
    try {
      // Validate the file
      nvidiaApiService.validateImageFile(file);
      
      // Convert to base64
      const base64 = await nvidiaApiService.fileToBase64(file);
      
      // Create preview URL
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      
      // Pass the data to parent component
      const imageData = {
        file,
        base64,
        url,
        name: file.name,
        size: file.size,
        type: file.type
      };
      
      onImageSelect?.(imageData);
      
    } catch (err) {
      setError(err.message);
      console.error('Image processing error:', err);
    }
  }, [onImageSelect]);

  // Handle file selection
  const handleFileSelect = useCallback((files) => {
    if (!files || files.length === 0) return;
    
    const file = files[0];
    processFile(file);
  }, [processFile]);

  // Handle drag events
  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  // Handle drop
  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (disabled) return;
    
    const files = Array.from(e.dataTransfer.files);
    handleFileSelect(files);
  }, [handleFileSelect, disabled]);

  // Handle file input change
  const handleInputChange = useCallback((e) => {
    const files = Array.from(e.target.files || []);
    handleFileSelect(files);
  }, [handleFileSelect]);

  // Handle remove image
  const handleRemove = useCallback(() => {
    setPreviewUrl(null);
    setError(null);
    
    // Clear file inputs
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    if (cameraInputRef.current) {
      cameraInputRef.current.value = '';
    }
    
    // Revoke URL if exists
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    
    onImageRemove?.();
  }, [previewUrl, onImageRemove]);

  // Handle click to open file dialog
  const handleClick = useCallback(() => {
    if (disabled || selectedImage) return;
    fileInputRef.current?.click();
  }, [disabled, selectedImage]);

  // Handle camera click
  const handleCameraClick = useCallback(() => {
    if (disabled || selectedImage) return;
    cameraInputRef.current?.click();
  }, [disabled, selectedImage]);

  // Clean up URLs on unmount
  React.useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const displayUrl = selectedImage?.url || previewUrl;
  const hasImage = selectedImage || previewUrl;

  return (
    <div className={`relative ${className}`}>
      {/* Upload Area */}
      {!hasImage && (
        <div
          className={`
            relative border-2 border-dashed rounded-lg p-6 text-center transition-all duration-200
            ${dragActive 
              ? 'border-blue-400 bg-blue-50 dark:bg-blue-900/20' 
              : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
            }
            ${disabled 
              ? 'opacity-50 cursor-not-allowed' 
              : 'cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50'
            }
          `}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={handleClick}
        >
          <div className="flex flex-col items-center justify-center space-y-3">
            <div className="flex space-x-2">
              <div className="p-2 bg-gray-100 dark:bg-gray-700 rounded-lg">
                <Upload className="w-6 h-6 text-gray-600 dark:text-gray-400" />
              </div>
              <button
                type="button"
                onClick={handleCameraClick}
                className="p-2 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                disabled={disabled}
              >
                <Camera className="w-6 h-6 text-gray-600 dark:text-gray-400" />
              </button>
            </div>
            
            <div className="space-y-1">
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Upload an image for vision analysis
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Drag & drop, click to browse, or use camera
              </p>
              <p className="text-xs text-gray-400 dark:text-gray-500">
                Supports JPEG, PNG, GIF, WebP (max 10MB)
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Image Preview */}
      {hasImage && (
        <div className="relative rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700">
          <img
            src={displayUrl}
            alt="Upload preview"
            className="w-full h-32 object-cover"
          />
          
          {/* Overlay with controls */}
          <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity duration-200">
            <div className="absolute top-2 right-2 flex space-x-1">
              <button
                type="button"
                onClick={() => window.open(displayUrl, '_blank')}
                className="p-1.5 bg-white/90 dark:bg-gray-800/90 rounded hover:bg-white dark:hover:bg-gray-800 transition-colors"
                title="View full size"
              >
                <Eye className="w-4 h-4 text-gray-700 dark:text-gray-300" />
              </button>
              <button
                type="button"
                onClick={handleRemove}
                className="p-1.5 bg-white/90 dark:bg-gray-800/90 rounded hover:bg-white dark:hover:bg-gray-800 transition-colors"
                title="Remove image"
              >
                <X className="w-4 h-4 text-gray-700 dark:text-gray-300" />
              </button>
            </div>
          </div>
          
          {/* Image info */}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-2">
            <p className="text-xs text-white truncate">
              {selectedImage?.name || 'Uploaded image'}
            </p>
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="mt-2 flex items-center space-x-2 text-red-600 dark:text-red-400">
          <AlertCircle className="w-4 h-4" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      {/* Hidden file inputs */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleInputChange}
        className="hidden"
        disabled={disabled}
      />
      
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleInputChange}
        className="hidden"
        disabled={disabled}
      />

      {/* Vision Model Info */}
      {hasImage && (
        <div className="mt-2 p-2 bg-blue-50 dark:bg-blue-900/20 rounded text-xs text-blue-700 dark:text-blue-300">
          <p className="font-medium">Vision Mode Active</p>
          <p>This image will be analyzed by the selected vision model.</p>
        </div>
      )}
    </div>
  );
};

export default ImageUpload;
