import axios from 'axios';
import nvidiaApiService from './nvidiaApiService';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const USE_DIRECT_NVIDIA_API = import.meta.env.VITE_USE_DIRECT_NVIDIA_API === 'true' || false;

// Create axios instance
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 45000, // 45 seconds for AI responses
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const chatService = {
  // Enhanced chat with history support
  async sendMessage(message, conversationId, mode = 'general', model = 'meta/llama-3.1-8b-instruct', image = null) {
    try {
      const payload = {
        message,
        conversationId,
        mode,
        model,
        image
      };

      console.log('Chat Service - Sending payload:', payload);
      console.log('Chat Service - Token exists:', !!localStorage.getItem('token'));

      const response = await apiClient.post('/chat/send', payload);
      return response.data;
    } catch (error) {
      console.error('Enhanced chat service error:', error);
      console.error('Error response data:', error.response?.data);
      console.error('Error status:', error.response?.status);
      
      // Log detailed validation errors if available
      if (error.response?.data?.details) {
        console.error('Validation details:', error.response.data.details);
        error.response.data.details.forEach((detail, index) => {
          console.error(`Validation Error ${index + 1}:`, detail);
        });
      }
      
      // Enhanced error handling with specific messages
      if (error.response) {
        const { status, data } = error.response;
        const errorMessage = data?.message || data?.error || 'Unknown server error';
        
        switch (status) {
          case 400:
            throw new Error(`Invalid request: ${errorMessage}`);
          case 401:
            throw new Error('Authentication failed. Please log in again.');
          case 403:
            throw new Error('Access denied. You may not have permission to use this feature.');
          case 503:
            if (errorMessage.includes('API is not configured') || errorMessage.includes('API key')) {
              throw new Error('AI service is not properly configured. Please contact support.');
            }
            throw new Error('AI service is temporarily unavailable. Please try again later.');
          case 429:
            throw new Error('Too many requests. Please wait a moment and try again.');
          default:
            throw new Error(`Server error (${status}): ${errorMessage}`);
        }
      } else if (error.code === 'NETWORK_ERROR' || error.message.includes('Network Error')) {
        throw new Error('Network connection failed. Please check your internet connection.');
      } else if (error.code === 'ECONNABORTED') {
        throw new Error('Request timed out. The AI service took too long to respond.');
      } else {
        throw new Error(error.message || 'An unexpected error occurred.');
      }
    }
  },

  // Legacy method for backward compatibility
  async sendSimpleMessage(message, options = {}) {
    try {
      const payload = {
        message,
        ...options
      };

      const response = await apiClient.post('/chat/message', payload);
      return response.data;
    } catch (error) {
      console.error('Chat service error:', error);
      throw error;
    }
  },

  // Chat history management
  async getConversations() {
    try {
      const response = await apiClient.get('/chat/history');
      return response.data;
    } catch (error) {
      console.error('Error fetching conversations:', error);
      throw error;
    }
  },

  async getConversation(conversationId) {
    try {
      const response = await apiClient.get(`/chat/history/${conversationId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching conversation:', error);
      throw error;
    }
  },

  async createConversation(title, mode = 'general', model = 'meta/llama-3.1-8b-instruct') {
    try {
      const response = await apiClient.post('/chat/conversation', {
        title,
        mode,
        model
      });
      return response.data;
    } catch (error) {
      console.error('Error creating conversation:', error);
      throw error;
    }
  },

  async archiveConversation(conversationId) {
    try {
      const response = await apiClient.put(`/chat/conversation/${conversationId}/archive`);
      return response.data;
    } catch (error) {
      console.error('Error archiving conversation:', error);
      throw error;
    }
  },

  async updateConversationSettings(conversationId, settings) {
    try {
      const response = await apiClient.put(`/chat/conversation/${conversationId}/settings`, settings);
      return response.data;
    } catch (error) {
      console.error('Error updating conversation settings:', error);
      throw error;
    }
  },

  async updateConversation(conversationId, updates) {
    try {
      const response = await apiClient.put(`/chat/conversation/${conversationId}`, updates);
      return response.data;
    } catch (error) {
      console.error('Error updating conversation:', error);
      throw error;
    }
  },

  // Get available models
  async getModels() {
    try {
      const response = await apiClient.get('/chat/models');
      return response.data;
    } catch (error) {
      console.error('Get models error:', error);
      throw error;
    }
  },

  // Check chat service health
  async checkHealth() {
    try {
      const response = await apiClient.get('/chat/health');
      return response.data;
    } catch (error) {
      console.error('Health check error:', error);
      throw error;
    }
  },

  // Delete conversation
  async deleteConversation(conversationId) {
    try {
      const response = await apiClient.delete(`/chat/conversation/${conversationId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting conversation:', error);
      throw error;
    }
  },

  // Search conversations
  async searchConversations(query, limit = 20, skip = 0) {
    try {
      const response = await apiClient.get('/chat/search', {
        params: { q: query, limit, skip }
      });
      return response.data;
    } catch (error) {
      console.error('Error searching conversations:', error);
      throw error;
    }
  },

  // Get chat statistics
  async getStatistics() {
    try {
      const response = await apiClient.get('/chat/statistics');
      return response.data;
    } catch (error) {
      console.error('Error getting statistics:', error);
      throw error;
    }
  },

  // Toggle favorite status
  async toggleFavorite(conversationId) {
    try {
      const response = await apiClient.put(`/chat/conversation/${conversationId}/favorite`);
      return response.data;
    } catch (error) {
      console.error('Error toggling favorite:', error);
      throw error;
    }
  },

  // Direct NVIDIA API Integration
  async sendDirectMessage(message, model, options = {}) {
    try {
      if (!nvidiaApiService.isConfigured()) {
        throw new Error('NVIDIA API is not configured. Please set your API key in settings.');
      }

      const { image, ...apiOptions } = options;
      
      // Use the smart API call that automatically detects vision vs text
      const response = await nvidiaApiService.smartAPICall(message, model, {
        imageData: image?.data || image,
        maxTokens: 1024,
        temperature: 0.7,
        ...apiOptions
      });

      return {
        success: true,
        data: {
          assistantMessage: {
            content: response.content,
            model: response.model,
            usage: response.usage
          }
        }
      };
    } catch (error) {
      console.error('Direct NVIDIA API error:', error);
      return {
        success: false,
        error: error.message || 'Failed to get response from NVIDIA API'
      };
    }
  },

  // Send message with automatic API selection
  async sendMessageWithAutoAPI(message, conversationId, mode = 'general', model = 'meta/llama-3.1-8b-instruct', image = null) {
    // If direct NVIDIA API is enabled and configured, use it
    if (USE_DIRECT_NVIDIA_API && nvidiaApiService.isConfigured()) {
      console.log('Using direct NVIDIA API');
      return this.sendDirectMessage(message, model, { image });
    }
    
    // Fallback to backend API
    console.log('Using backend API');
    return this.sendMessage(message, conversationId, mode, model, image);
  },

  // Test vision model with image
  async testVisionModel(message, imageFile, model) {
    try {
      if (!nvidiaApiService.isConfigured()) {
        throw new Error('NVIDIA API is not configured');
      }

      if (!nvidiaApiService.isVisionModel(model)) {
        throw new Error(`Model ${model} does not support vision input`);
      }

      // Process the image
      const processedImage = await nvidiaApiService.processUploadedImage(imageFile);
      
      // Call vision API
      const response = await nvidiaApiService.callVisionAPI(
        message,
        processedImage.dataUrl,
        model,
        {
          maxTokens: 1024,
          temperature: 0.7
        }
      );

      return {
        success: true,
        content: response.content,
        model: response.model,
        usage: response.usage
      };
    } catch (error) {
      console.error('Vision model test error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  },

  // Check if NVIDIA API is available
  isNvidiaApiAvailable() {
    return nvidiaApiService.isConfigured();
  },

  // Get NVIDIA API configuration status
  getNvidiaApiStatus() {
    return {
      configured: nvidiaApiService.isConfigured(),
      hasApiKey: !!nvidiaApiService.getApiKey(),
      directApiEnabled: USE_DIRECT_NVIDIA_API
    };
  }
};
