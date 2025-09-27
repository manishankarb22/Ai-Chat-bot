import React, { useState, useEffect, useContext } from 'react';
import { Settings, Key, Eye, EyeOff, CheckCircle, X, AlertTriangle } from 'lucide-react';
import nvidiaApiService from '../services/nvidiaApiService';
import ThemeContext from '../contexts/ThemeContext';

const NvidiaApiSettings = ({ isOpen, onClose, onApiKeySet }) => {
  const { isDarkMode } = useContext(ThemeContext);
  const [apiKey, setApiKey] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState(null);
  const [error, setError] = useState('');

  // Load existing API key on mount
  useEffect(() => {
    const existingKey = nvidiaApiService.getApiKey();
    if (existingKey) {
      setApiKey(existingKey);
    }
  }, []);

  // Test the API connection
  const testConnection = async () => {
    if (!apiKey.trim()) {
      setError('Please enter an API key');
      return;
    }

    setIsConnecting(true);
    setError('');
    setConnectionStatus(null);

    try {
      // Set the API key temporarily for testing
      nvidiaApiService.setApiKey(apiKey.trim());
      
      // Test connection with a simple model
      const result = await nvidiaApiService.testConnection('google/gemma-3-27b-it');
      
      if (result.success) {
        setConnectionStatus({
          success: true,
          message: 'Connection successful!',
          model: result.model,
          response: result.response
        });
        onApiKeySet?.(apiKey.trim());
      } else {
        setConnectionStatus({
          success: false,
          message: result.error || 'Connection failed'
        });
      }
    } catch (err) {
      setConnectionStatus({
        success: false,
        message: err.message || 'Failed to connect to NVIDIA API'
      });
      setError(err.message || 'Connection failed');
    } finally {
      setIsConnecting(false);
    }
  };

  // Save API key
  const handleSave = () => {
    if (!apiKey.trim()) {
      setError('Please enter an API key');
      return;
    }

    nvidiaApiService.setApiKey(apiKey.trim());
    onApiKeySet?.(apiKey.trim());
    onClose?.();
  };

  // Clear API key
  const handleClear = () => {
    setApiKey('');
    setConnectionStatus(null);
    setError('');
    nvidiaApiService.setApiKey('');
    localStorage.removeItem('nvidia_api_key');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className={`rounded-lg shadow-xl w-full max-w-md ${
        isDarkMode ? 'bg-gray-800' : 'bg-white'
      }`}>
        {/* Header */}
        <div className={`flex items-center justify-between p-6 border-b ${
          isDarkMode ? 'border-gray-700' : 'border-gray-200'
        }`}>
          <div className="flex items-center space-x-3">
            <Settings className="w-6 h-6 text-green-600" />
            <h2 className={`text-lg font-semibold ${
              isDarkMode ? 'text-white' : 'text-gray-900'
            }`}>
              NVIDIA API Settings
            </h2>
          </div>
          <button
            onClick={onClose}
            className={`${
              isDarkMode 
                ? 'text-gray-400 hover:text-gray-300' 
                : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* API Key Input */}
          <div className="space-y-2">
            <label className={`block text-sm font-medium ${
              isDarkMode ? 'text-gray-300' : 'text-gray-700'
            }`}>
              NVIDIA API Key
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Key className={`h-5 w-5 ${
                  isDarkMode ? 'text-gray-400' : 'text-gray-400'
                }`} />
              </div>
              <input
                type={showApiKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="nvapi-..."
                className={`block w-full pl-10 pr-12 py-2 border rounded-md shadow-sm focus:ring-green-500 focus:border-green-500 ${
                  isDarkMode 
                    ? 'bg-gray-700 border-gray-600 text-white' 
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowApiKey(!showApiKey)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
              >
                {showApiKey ? (
                  <EyeOff className={`h-5 w-5 ${
                    isDarkMode 
                      ? 'text-gray-400 hover:text-gray-300' 
                      : 'text-gray-400 hover:text-gray-600'
                  }`} />
                ) : (
                  <Eye className={`h-5 w-5 ${
                    isDarkMode 
                      ? 'text-gray-400 hover:text-gray-300' 
                      : 'text-gray-400 hover:text-gray-600'
                  }`} />
                )}
              </button>
            </div>
            <p className={`text-xs ${
              isDarkMode ? 'text-gray-400' : 'text-gray-500'
            }`}>
              Get your API key from{' '}
              <a
                href="https://build.nvidia.com/explore/discover"
                target="_blank"
                rel="noopener noreferrer"
                className="text-green-600 hover:text-green-700 underline"
              >
                NVIDIA NIM
              </a>
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className={`flex items-center space-x-2 ${
              isDarkMode ? 'text-red-400' : 'text-red-600'
            }`}>
              <AlertTriangle className="w-4 h-4" />
              <p className="text-sm">{error}</p>
            </div>
          )}

          {/* Connection Status */}
          {connectionStatus && (
            <div className={`p-3 rounded-md ${
              connectionStatus.success 
                ? (isDarkMode ? 'bg-green-900/20 text-green-300' : 'bg-green-50 text-green-700') 
                : (isDarkMode ? 'bg-red-900/20 text-red-300' : 'bg-red-50 text-red-700')
            }`}>
              <div className="flex items-center space-x-2">
                {connectionStatus.success ? (
                  <CheckCircle className="w-5 h-5" />
                ) : (
                  <XCircle className="w-5 h-5" />
                )}
                <p className="font-medium">{connectionStatus.message}</p>
              </div>
              {connectionStatus.success && connectionStatus.response && (
                <div className="mt-2">
                  <p className="text-sm opacity-90">
                    <strong>Model:</strong> {connectionStatus.model}
                  </p>
                  <p className="text-sm opacity-90 mt-1">
                    <strong>Response:</strong> {connectionStatus.response}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Test Connection Button */}
          <button
            onClick={testConnection}
            disabled={!apiKey.trim() || isConnecting}
            className={`
              w-full flex items-center justify-center space-x-2 py-2 px-4 rounded-md transition-colors
              ${apiKey.trim() && !isConnecting
                ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                : (isDarkMode 
                    ? 'bg-gray-600 text-gray-400' 
                    : 'bg-gray-300 text-gray-500')
              } cursor-not-allowed
            `}
          >
            {isConnecting ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Testing Connection...</span>
              </>
            ) : (
              <>
                <CheckCircle className="w-4 h-4" />
                <span>Test Connection</span>
              </>
            )}
          </button>
        </div>

        {/* Footer */}
        <div className={`flex justify-between items-center px-6 py-4 rounded-b-lg ${
          isDarkMode ? 'bg-gray-700/50' : 'bg-gray-50'
        }`}>
          <button
            onClick={handleClear}
            className={`text-sm font-medium ${
              isDarkMode 
                ? 'text-red-400 hover:text-red-300' 
                : 'text-red-600 hover:text-red-700'
            }`}
          >
            Clear API Key
          </button>
          
          <div className="flex space-x-3">
            <button
              onClick={onClose}
              className={`px-4 py-2 ${
                isDarkMode 
                  ? 'text-gray-300 hover:text-white' 
                  : 'text-gray-700 hover:text-gray-900'
              }`}
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={!apiKey.trim()}
              className={`
                px-4 py-2 rounded-md transition-colors
                ${apiKey.trim()
                  ? 'bg-green-600 hover:bg-green-700 text-white' 
                  : (isDarkMode 
                      ? 'bg-gray-600 text-gray-400' 
                      : 'bg-gray-300 text-gray-500')
                } cursor-not-allowed
              `}
            >
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NvidiaApiSettings;
