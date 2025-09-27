import axios from 'axios';

// NVIDIA API Configuration
const NVIDIA_API_CONFIG = {
  invokeUrl: "https://integrate.api.nvidia.com/v1/chat/completions",
  headers: {
    "Content-Type": "application/json"
  }
};

// Vision models that support image input
const VISION_MODELS = [
  'meta/llama-3.2-90b-vision-instruct',
  'meta/llama-3.2-11b-vision-instruct', 
  'qwen/qwen2-vl-72b-instruct',
  'microsoft/phi-4-multimodal-instruct',
  'nvidia/nemotron-4-340b-instruct'
];

class NvidiaApiService {
  constructor() {
    this.apiKey = null;
    this.initializeApiKey();
  }

  initializeApiKey() {
    // Try to get API key from environment or localStorage
    this.apiKey = import.meta.env.VITE_NVIDIA_API_KEY || 
                  localStorage.getItem('nvidia_api_key') || 
                  null;
    
    if (this.apiKey) {
      NVIDIA_API_CONFIG.headers.Authorization = `Bearer ${this.apiKey}`;
    }
  }

  setApiKey(apiKey) {
    this.apiKey = apiKey;
    localStorage.setItem('nvidia_api_key', apiKey);
    NVIDIA_API_CONFIG.headers.Authorization = `Bearer ${apiKey}`;
  }

  getApiKey() {
    return this.apiKey;
  }

  isConfigured() {
    return !!this.apiKey;
  }

  /**
   * Send a message to NVIDIA API with optional streaming
   * @param {Object} options - Configuration options
   * @param {string} options.model - Model ID to use
   * @param {Array} options.messages - Array of message objects
   * @param {boolean} options.stream - Whether to stream the response
   * @param {number} options.maxTokens - Maximum tokens to generate
   * @param {number} options.temperature - Temperature for randomness
   * @param {number} options.topP - Top-p sampling parameter
   * @param {number} options.frequencyPenalty - Frequency penalty
   * @param {number} options.presencePenalty - Presence penalty
   * @param {Function} options.onChunk - Callback for streaming chunks (if stream=true)
   */
  async sendMessage(options = {}) {
    const {
      model = "google/gemma-3-27b-it",
      messages = [],
      stream = false,
      maxTokens = 512,
      temperature = 0.20,
      topP = 0.70,
      frequencyPenalty = 0.00,
      presencePenalty = 0.00,
      onChunk = null
    } = options;

    if (!this.isConfigured()) {
      throw new Error('NVIDIA API key is not configured. Please set your API key first.');
    }

    if (!messages || messages.length === 0) {
      throw new Error('Messages array is required and cannot be empty.');
    }

    const payload = {
      model,
      messages,
      max_tokens: maxTokens,
      temperature,
      top_p: topP,
      frequency_penalty: frequencyPenalty,
      presence_penalty: presencePenalty,
      stream
    };

    const headers = {
      ...NVIDIA_API_CONFIG.headers,
      "Accept": stream ? "text/event-stream" : "application/json"
    };

    try {
      const response = await axios.post(NVIDIA_API_CONFIG.invokeUrl, payload, {
        headers,
        responseType: stream ? 'stream' : 'json',
        timeout: 60000 // 60 second timeout
      });

      if (stream) {
        return this.handleStreamResponse(response, onChunk);
      } else {
        return this.handleJsonResponse(response);
      }
    } catch (error) {
      return this.handleError(error);
    }
  }

  /**
   * Handle streaming response from NVIDIA API
   */
  async handleStreamResponse(response, onChunk) {
    return new Promise((resolve, reject) => {
      let fullContent = '';
      let chunks = [];

      response.data.on('data', (chunk) => {
        const chunkStr = chunk.toString();
        chunks.push(chunkStr);
        
        // Parse Server-Sent Events format
        const lines = chunkStr.split('\n').filter(line => line.trim());
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const dataStr = line.slice(6);
            
            if (dataStr === '[DONE]') {
              resolve({
                content: fullContent,
                chunks,
                model: response.config?.data ? JSON.parse(response.config.data).model : 'unknown',
                usage: null // Usage info typically comes in the final chunk
              });
              return;
            }

            try {
              const data = JSON.parse(dataStr);
              const deltaContent = data.choices?.[0]?.delta?.content || '';
              
              if (deltaContent) {
                fullContent += deltaContent;
                
                // Call chunk callback if provided
                if (onChunk) {
                  onChunk({
                    content: deltaContent,
                    fullContent,
                    data
                  });
                }
              }
            } catch (parseError) {
              console.warn('Failed to parse streaming chunk:', dataStr, parseError);
            }
          }
        }
      });

      response.data.on('end', () => {
        resolve({
          content: fullContent,
          chunks,
          model: response.config?.data ? JSON.parse(response.config.data).model : 'unknown',
          usage: null
        });
      });

      response.data.on('error', (error) => {
        reject(this.handleError(error));
      });
    });
  }

  /**
   * Handle JSON response from NVIDIA API
   */
  handleJsonResponse(response) {
    const data = response.data;
    
    if (!data.choices || data.choices.length === 0) {
      throw new Error('No response choices received from NVIDIA API');
    }

    const choice = data.choices[0];
    const content = choice.message?.content || choice.text || '';

    return {
      content,
      model: data.model || 'unknown',
      usage: data.usage || null,
      finishReason: choice.finish_reason || null,
      fullResponse: data
    };
  }

  /**
   * Handle API errors
   */
  handleError(error) {
    console.error('NVIDIA API Error:', error);

    if (error.response) {
      const { status, data } = error.response;
      const message = data?.error?.message || data?.message || 'Unknown API error';
      
      switch (status) {
        case 400:
          throw new Error(`Invalid request: ${message}`);
        case 401:
          throw new Error('Invalid API key. Please check your NVIDIA API key.');
        case 403:
          throw new Error('Access denied. Your API key may not have permission for this model.');
        case 404:
          throw new Error('Model not found. Please check the model ID.');
        case 429:
          throw new Error('Rate limit exceeded. Please wait and try again.');
        case 500:
        case 502:
        case 503:
          throw new Error('NVIDIA API service is temporarily unavailable. Please try again later.');
        default:
          throw new Error(`API error (${status}): ${message}`);
      }
    } else if (error.code === 'ECONNABORTED') {
      throw new Error('Request timeout. The API took too long to respond.');
    } else if (error.message.includes('Network Error')) {
      throw new Error('Network error. Please check your internet connection.');
    } else {
      throw new Error(error.message || 'An unexpected error occurred.');
    }
  }

  /**
   * Send a simple text message
   */
  async sendTextMessage(message, model = "google/gemma-3-27b-it", options = {}) {
    const messages = [
      {
        role: "user",
        content: message
      }
    ];

    return this.sendMessage({
      model,
      messages,
      ...options
    });
  }

  /**
   * Send a message with image (for vision-capable models)
   */
  async sendVisionMessage(message, imageData, model = "meta/llama-3.2-90b-vision-instruct", options = {}) {
    // Prepare image content based on the format
    let imageContent;
    
    if (typeof imageData === 'string') {
      // Assume it's a base64 string or URL
      if (imageData.startsWith('data:')) {
        // Base64 data URL
        imageContent = {
          type: "image_url",
          image_url: {
            url: imageData
          }
        };
      } else if (imageData.startsWith('http')) {
        // URL
        imageContent = {
          type: "image_url",
          image_url: {
            url: imageData
          }
        };
      } else {
        // Assume base64 without data URL prefix
        imageContent = {
          type: "image_url",
          image_url: {
            url: `data:image/jpeg;base64,${imageData}`
          }
        };
      }
    } else {
      throw new Error('Image data must be a string (base64 or URL)');
    }

    const messages = [
      {
        role: "user",
        content: [
          {
            type: "text",
            text: message
          },
          imageContent
        ]
      }
    ];

    return this.sendMessage({
      model,
      messages,
      ...options
    });
  }

  /**
   * Send a conversation with multiple messages
   */
  async sendConversation(conversationMessages, model = "google/gemma-3-27b-it", options = {}) {
    if (!Array.isArray(conversationMessages) || conversationMessages.length === 0) {
      throw new Error('Conversation messages must be a non-empty array');
    }

    return this.sendMessage({
      model,
      messages: conversationMessages,
      ...options
    });
  }

  /**
   * Get list of available models (from comprehensive models list)
   */
  getAvailableModels() {
    // Import the comprehensive models
    return import('../data/comprehensiveModels.js').then(module => {
      return module.COMPREHENSIVE_MODELS;
    });
  }

  /**
   * Get vision-capable models
   */
  async getVisionModels() {
    const models = await this.getAvailableModels();
    return models.filter(model => model.isMultimodal);
  }

  /**
   * Get models by category
   */
  async getModelsByCategory(category) {
    const models = await this.getAvailableModels();
    return models.filter(model => model.category === category);
  }

  /**
   * Test API connection
   */
  async testConnection(model = "google/gemma-3-27b-it") {
    try {
      const result = await this.sendTextMessage(
        "Hello, this is a test message. Please respond with 'Test successful'.",
        model,
        {
          maxTokens: 50,
          temperature: 0.1
        }
      );
      
      return {
        success: true,
        model,
        response: result.content,
        usage: result.usage
      };
    } catch (error) {
      return {
        success: false,
        model,
        error: error.message
      };
    }
  }

  /**
   * Convert file to base64 for vision models
   */
  async fileToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = () => {
        const result = reader.result;
        // Remove data URL prefix if present
        const base64 = result.includes(',') ? result.split(',')[1] : result;
        resolve(base64);
      };
      
      reader.onerror = () => {
        reject(new Error('Failed to convert file to base64'));
      };
      
      reader.readAsDataURL(file);
    });
  }

  /**
   * Validate image file for vision models
   */
  validateImageFile(file) {
    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    const maxSize = 10 * 1024 * 1024; // 10MB
    
    if (!validTypes.includes(file.type)) {
      throw new Error(`Invalid file type. Supported types: ${validTypes.join(', ')}`);
    }
    
    if (file.size > maxSize) {
      throw new Error('File size too large. Maximum size is 10MB.');
    }
    
    return true;
  }

  /**
   * Check if a model supports vision/multimodal input
   */
  isVisionModel(modelId) {
    return VISION_MODELS.includes(modelId);
  }

  /**
   * Specialized API call for text-only models
   * Following the exact structure from your provided code
   */
  async callTextOnlyAPI(message, model = "google/gemma-3-27b-it", options = {}) {
    const {
      stream = false,
      maxTokens = 512,
      temperature = 0.20,
      topP = 0.70,
      frequencyPenalty = 0.00,
      presencePenalty = 0.00
    } = options;

    if (!this.isConfigured()) {
      throw new Error('NVIDIA API key is not configured.');
    }

    const headers = {
      "Authorization": `Bearer ${this.apiKey}`,
      "Accept": stream ? "text/event-stream" : "application/json",
      "Content-Type": "application/json"
    };

    const payload = {
      "model": model,
      "messages": [{
        "role": "user",
        "content": message
      }],
      "max_tokens": maxTokens,
      "temperature": temperature,
      "top_p": topP,
      "frequency_penalty": frequencyPenalty,
      "presence_penalty": presencePenalty,
      "stream": stream
    };

    try {
      const response = await axios.post(NVIDIA_API_CONFIG.invokeUrl, payload, {
        headers,
        responseType: stream ? 'stream' : 'json',
        timeout: 60000
      });

      if (stream) {
        return this.handleStreamResponse(response);
      } else {
        return this.handleJsonResponse(response);
      }
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Specialized API call for vision models with image
   * Separate implementation for vision models
   */
  async callVisionAPI(message, imageData, model = "meta/llama-3.2-90b-vision-instruct", options = {}) {
    const {
      stream = false,
      maxTokens = 512,
      temperature = 0.20,
      topP = 0.70,
      frequencyPenalty = 0.00,
      presencePenalty = 0.00
    } = options;

    if (!this.isConfigured()) {
      throw new Error('NVIDIA API key is not configured.');
    }

    if (!this.isVisionModel(model)) {
      throw new Error(`Model ${model} does not support vision input. Use a vision-capable model.`);
    }

    // Prepare the image content
    let imageUrl = imageData;
    if (!imageData.startsWith('data:') && !imageData.startsWith('http')) {
      // Assume it's base64 without data URL prefix
      imageUrl = `data:image/jpeg;base64,${imageData}`;
    }

    const headers = {
      "Authorization": `Bearer ${this.apiKey}`,
      "Accept": stream ? "text/event-stream" : "application/json",
      "Content-Type": "application/json"
    };

    const payload = {
      "model": model,
      "messages": [{
        "role": "user",
        "content": [
          {
            "type": "text",
            "text": message
          },
          {
            "type": "image_url",
            "image_url": {
              "url": imageUrl
            }
          }
        ]
      }],
      "max_tokens": maxTokens,
      "temperature": temperature,
      "top_p": topP,
      "frequency_penalty": frequencyPenalty,
      "presence_penalty": presencePenalty,
      "stream": stream
    };

    try {
      const response = await axios.post(NVIDIA_API_CONFIG.invokeUrl, payload, {
        headers,
        responseType: stream ? 'stream' : 'json',
        timeout: 60000
      });

      if (stream) {
        return this.handleStreamResponse(response);
      } else {
        return this.handleJsonResponse(response);
      }
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Smart API call that automatically chooses text or vision based on input
   */
  async smartAPICall(message, model, options = {}) {
    const { imageData, ...apiOptions } = options;
    
    if (imageData && this.isVisionModel(model)) {
      return this.callVisionAPI(message, imageData, model, apiOptions);
    } else {
      return this.callTextOnlyAPI(message, model, apiOptions);
    }
  }

  /**
   * Process uploaded image for API use
   */
  async processUploadedImage(imageFile) {
    this.validateImageFile(imageFile);
    const base64 = await this.fileToBase64(imageFile);
    return {
      base64,
      dataUrl: `data:${imageFile.type};base64,${base64}`,
      name: imageFile.name,
      type: imageFile.type,
      size: imageFile.size
    };
  }
}

// Create and export a singleton instance
const nvidiaApiService = new NvidiaApiService();

export default nvidiaApiService;
export { NvidiaApiService };
