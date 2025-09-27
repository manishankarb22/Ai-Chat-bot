const express = require('express');
const axios = require('axios');
const { body, validationResult } = require('express-validator');
const rateLimit = require('express-rate-limit');
const ChatHistory = require('../models/ChatHistory');
const auth = require('../middleware/auth');

const router = express.Router();

// Rate limiting for chat endpoints
const chatLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 20, // limit each IP to 20 chat requests per minute
  message: 'Too many chat requests, please slow down.',
  standardHeaders: true,
  legacyHeaders: false,
});

// Validation middleware for chat messages
const validateChatMessage = [
  body('message')
    .isString()
    .trim()
    .isLength({ min: 1, max: 4000 })
    .withMessage('Message must be between 1 and 4000 characters'),
  body('model')
    .optional()
    .isString()
    .trim()
    .withMessage('Model must be a string'),
  body('temperature')
    .optional()
    .isFloat({ min: 0, max: 2 })
    .withMessage('Temperature must be a number between 0 and 2'),
  body('max_tokens')
    .optional()
    .isInt({ min: 1, max: 4000 })
    .withMessage('Max tokens must be an integer between 1 and 4000'),
];

// Helper function to handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array()
    });
  }
  next();
};

// NVIDIA NIM API configuration
const NVIDIA_NIM_CONFIG = {
  baseURL: process.env.NVIDIA_NIM_BASE_URL || 'https://integrate.api.nvidia.com/v1',
  apiKey: process.env.NVIDIA_NIM_API_KEY,
  defaultModel: process.env.NVIDIA_NIM_DEFAULT_MODEL || 'meta/llama3-70b-instruct',
  timeout: 30000 // 30 seconds
};

// Create axios instance for NVIDIA NIM API
const nvidiaClient = axios.create({
  baseURL: NVIDIA_NIM_CONFIG.baseURL,
  timeout: NVIDIA_NIM_CONFIG.timeout,
  headers: {
    'Authorization': `Bearer ${NVIDIA_NIM_CONFIG.apiKey}`,
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
});

// Add request interceptor for logging
nvidiaClient.interceptors.request.use(
  (config) => {
    console.log(`[NVIDIA API] ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('[NVIDIA API] Request error:', error);
    return Promise.reject(error);
  }
);

// Add response interceptor for error handling
nvidiaClient.interceptors.response.use(
  (response) => {
    console.log(`[NVIDIA API] Response: ${response.status} ${response.statusText}`);
    return response;
  },
  (error) => {
    console.error('[NVIDIA API] Response error:', error.response?.status, error.response?.statusText);
    return Promise.reject(error);
  }
);

// Enhanced validation for chat with history
const validateEnhancedChat = [
  body('message')
    .notEmpty()
    .withMessage('Message is required')
    .isString()
    .withMessage('Message must be a string')
    .trim()
    .isLength({ min: 1, max: 4000 })
    .withMessage('Message must be between 1 and 4000 characters'),
  body('conversationId')
    .custom((value) => {
      return value === null || value === undefined || typeof value === 'string';
    })
    .withMessage('ConversationId must be a string or null'),
  body('mode')
    .optional()
    .isIn(['general', 'reasoning', 'code', 'visualization', 'vision'])
    .withMessage('Mode must be one of: general, reasoning, code, visualization, vision'),
  body('model')
    .custom((value) => {
      return value === null || value === undefined || typeof value === 'string';
    })
    .withMessage('Model must be a string or null'),
  body('image')
    .custom((value) => {
      if (value === null || value === undefined) {
        return true;
      }
      if (typeof value !== 'object') {
        return false;
      }
      // If image is provided, check if it has required properties
      if (value && (!value.data || !value.data.startsWith('data:image/'))) {
        throw new Error('Image data must be a valid base64 data URL starting with "data:image/"');
      }
      return true;
    })
    .withMessage('Image must be a valid object with base64 data or null')
];

// POST /api/chat/send - Enhanced chat with history support
router.post('/send', auth, chatLimiter, validateEnhancedChat, handleValidationErrors, async (req, res) => {
  try {
    const { message, conversationId, mode = 'general', model = 'meta/llama-3.1-8b-instruct', image } = req.body;
    const userId = req.user.id;

    if (!NVIDIA_NIM_CONFIG.apiKey) {
      return res.status(503).json({ 
        error: 'NVIDIA NIM API is not configured. Please set NVIDIA_NIM_API_KEY environment variable.' 
      });
    }

    // Generate conversation ID if not provided
    const convId = conversationId || `conv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Find or create conversation
    let conversation = await ChatHistory.getConversation(userId, convId);
    if (!conversation) {
      conversation = new ChatHistory({
        userId,
        conversationId: convId,
        messages: [],
        settings: {
          selectedModel: model,
          currentMode: mode
        }
      });
    }

    // Add user message
    const userMessage = {
      id: `msg_${Date.now()}`,
      role: 'user',
      content: message,
      timestamp: new Date(),
      mode,
      model,
      image
    };

    await conversation.addMessage(userMessage);

    // Get recent messages for context
    const recentMessages = conversation.getRecentMessages(10);
    
    // Send to AI API with context
    const startTime = Date.now();
    let aiResponse;
    
    try {
      aiResponse = await sendToAIWithContext(message, recentMessages, model, mode, image);
    } catch (aiError) {
      console.error('AI API Error:', aiError);
      // Fallback response
      aiResponse = {
        content: "I apologize, but I'm experiencing technical difficulties. Please try again in a moment.",
        reasoning: mode === 'reasoning' ? "Error occurred while processing the request through the reasoning pipeline." : undefined
      };
    }

    const responseTime = Date.now() - startTime;

    // Add AI response
    const assistantMessage = {
      id: `msg_${Date.now() + 1}`,
      role: 'assistant',
      content: aiResponse.content,
      reasoning: aiResponse.reasoning,
      timestamp: new Date(),
      mode,
      model,
      metadata: {
        responseTime,
        usage: aiResponse.usage
      }
    };

    await conversation.addMessage(assistantMessage);

    res.json({
      success: true,
      data: {
        conversationId: convId,
        userMessage,
        assistantMessage,
        responseTime
      }
    });

  } catch (error) {
    console.error('Enhanced chat error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to process chat message'
    });
  }
});

// POST /api/chat/message - Send message to NVIDIA NIM API (Legacy support)
router.post('/message', chatLimiter, validateChatMessage, handleValidationErrors, async (req, res) => {
  try {
    const { message, model, temperature, max_tokens } = req.body;
    const userId = req.user.id;

    // Check if API key is configured
    if (!NVIDIA_NIM_CONFIG.apiKey) {
      return res.status(503).json({ 
        error: 'NVIDIA NIM API is not configured. Please set NVIDIA_NIM_API_KEY environment variable.' 
      });
    }

    // Prepare request payload for NVIDIA NIM API
    const requestPayload = {
      model: model || NVIDIA_NIM_CONFIG.defaultModel,
      messages: [
        {
          role: 'user',
          content: message
        }
      ],
      temperature: temperature !== undefined ? temperature : 0.7,
      max_tokens: max_tokens || 1000,
      stream: false
    };

    console.log(`[Chat] User ${userId} (${req.user.username}) sent message:`, message.substring(0, 100) + '...');

    // Make request to NVIDIA NIM API
    const startTime = Date.now();
    const response = await nvidiaClient.post('/chat/completions', requestPayload);
    const responseTime = Date.now() - startTime;

    // Extract response data
    const aiResponse = response.data;
    const aiMessage = aiResponse.choices?.[0]?.message?.content || 'No response generated';

    console.log(`[Chat] NVIDIA API responded in ${responseTime}ms:`, aiMessage.substring(0, 100) + '...');

    // Return formatted response
    res.json({
      message: 'Chat response generated successfully',
      data: {
        userMessage: message,
        aiResponse: aiMessage,
        model: requestPayload.model,
        usage: aiResponse.usage,
        responseTime: responseTime,
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('Chat error:', error);

    // Handle different types of errors
    if (error.code === 'ECONNABORTED') {
      return res.status(408).json({ 
        error: 'Request timeout',
        message: 'The AI service took too long to respond. Please try again.'
      });
    }

    if (error.response) {
      // NVIDIA API returned an error
      const status = error.response.status;
      const message = error.response.data?.error?.message || error.response.data?.message || 'API request failed';

      switch (status) {
        case 400:
          return res.status(400).json({ 
            error: 'Invalid request',
            message: `Bad request to AI service: ${message}`
          });
        case 401:
          return res.status(503).json({ 
            error: 'AI service authentication failed',
            message: 'The AI service credentials are invalid or expired.'
          });
        case 403:
          return res.status(503).json({ 
            error: 'AI service access denied',
            message: 'Access to the AI service is forbidden.'
          });
        case 429:
          return res.status(429).json({ 
            error: 'Rate limit exceeded',
            message: 'Too many requests to the AI service. Please try again later.'
          });
        case 500:
        case 502:
        case 503:
        case 504:
          return res.status(503).json({ 
            error: 'AI service unavailable',
            message: 'The AI service is temporarily unavailable. Please try again later.'
          });
        default:
          return res.status(502).json({ 
            error: 'AI service error',
            message: `The AI service returned an error: ${message}`
          });
      }
    }

    // Network or other errors
    res.status(500).json({ 
      error: 'Chat service failed',
      message: 'An unexpected error occurred while processing your message.'
    });
  }
});

// GET /api/chat/models - Get available models
router.get('/models', async (req, res) => {
  try {
    if (!NVIDIA_NIM_CONFIG.apiKey) {
      return res.status(503).json({ 
        error: 'NVIDIA NIM API is not configured' 
      });
    }

    const response = await nvidiaClient.get('/models');
    
    res.json({
      message: 'Models retrieved successfully',
      models: response.data.data || [],
      defaultModel: NVIDIA_NIM_CONFIG.defaultModel
    });

  } catch (error) {
    console.error('Models API error:', error);
    
    if (error.response?.status === 401) {
      return res.status(503).json({ 
        error: 'AI service authentication failed' 
      });
    }

    res.status(500).json({ 
      error: 'Failed to retrieve models',
      message: 'Could not fetch available AI models.'
    });
  }
});

// GET /api/chat/health - Check NVIDIA NIM API health
router.get('/health', async (req, res) => {
  try {
    if (!NVIDIA_NIM_CONFIG.apiKey) {
      return res.status(503).json({ 
        status: 'error',
        message: 'NVIDIA NIM API key not configured' 
      });
    }

    // Try to get models as a health check
    const startTime = Date.now();
    await nvidiaClient.get('/models');
    const responseTime = Date.now() - startTime;

    res.json({
      status: 'healthy',
      service: 'NVIDIA NIM API',
      responseTime: `${responseTime}ms`,
      timestamp: new Date().toISOString(),
      baseURL: NVIDIA_NIM_CONFIG.baseURL,
      defaultModel: NVIDIA_NIM_CONFIG.defaultModel
    });

  } catch (error) {
    console.error('Health check error:', error);
    
    res.status(503).json({
      status: 'unhealthy',
      service: 'NVIDIA NIM API',
      error: error.response?.status ? `HTTP ${error.response.status}` : error.code,
      message: 'AI service is not responding properly',
      timestamp: new Date().toISOString()
    });
  }
});

// Helper function to send message to AI with conversation context
async function sendToAIWithContext(message, conversationHistory, model, mode, image = null) {
  if (!NVIDIA_NIM_CONFIG.apiKey) {
    throw new Error('NVIDIA API key not configured');
  }

  // Prepare conversation context
  const messages = [];
  
  // Add system message based on mode
  const systemPrompts = {
    general: "You are a helpful AI assistant. Provide clear, concise, and helpful responses.",
    reasoning: "You are an advanced reasoning AI. Think through problems step-by-step and show your reasoning process clearly. Provide both the final answer and explain your thought process.",
    code: "You are an expert programmer. Provide clean, well-commented code solutions and explain your approach. Include best practices and error handling.",
    visualization: "You are a data visualization expert. Help create charts, analyze data patterns, and provide insights. Include sample data when appropriate.",
    vision: "You are a computer vision expert. Analyze images thoroughly and provide detailed descriptions of what you see, including objects, text, colors, and spatial relationships. Provide specific details about any text, objects, people, or scenes visible in the image."
  };

  messages.push({
    role: "system",
    content: systemPrompts[mode] || systemPrompts.general
  });

  // Add conversation history for context (last 8 messages to leave room for current message)
  const contextMessages = conversationHistory.slice(-8);
  contextMessages.forEach(msg => {
    if (msg.role === 'user' || msg.role === 'assistant') {
      const messageContent = {
        role: msg.role,
        content: msg.content
      };
      
      // Add image to message if it exists
      if (msg.image && msg.image.data && msg.role === 'user') {
        messageContent.content = [
          {
            type: "text",
            text: msg.content
          },
          {
            type: "image_url",
            image_url: {
              url: msg.image.data
            }
          }
        ];
      }
      
      messages.push(messageContent);
    }
  });

  // Prepare current user message
  let currentUserMessage = {
    role: "user",
    content: message
  };

  // Handle image in current message
  if (image && image.data) {
    console.log('[Vision] Processing image with message:', message.substring(0, 100));
    
    // For vision mode or when image is provided, format as multimodal message
    currentUserMessage.content = [
      {
        type: "text", 
        text: message || "Please analyze this image."
      },
      {
        type: "image_url",
        image_url: {
          url: image.data
        }
      }
    ];
    
    // Switch to vision mode if not already
    if (mode !== 'vision') {
      mode = 'vision';
    }
  }

  messages.push(currentUserMessage);

  try {
    // Use a vision-capable model if image is provided
    const selectedModel = (image && image.data) || mode === 'vision' 
      ? 'meta/llama-3.2-11b-vision-instruct' 
      : model;

    console.log('[API Call] Model:', selectedModel, 'Mode:', mode, 'Has Image:', !!(image && image.data));
    
    const response = await nvidiaClient.post('/chat/completions', {
      model: selectedModel,
      messages: messages,
      temperature: mode === 'reasoning' ? 0.1 : 0.7,
      max_tokens: mode === 'vision' ? 1024 : 2048,
      stream: false
    });

    const aiMessage = response.data.choices[0].message.content;
    
    // For reasoning mode, try to extract reasoning if the model provides it
    let reasoning = undefined;
    if (mode === 'reasoning') {
      // Simple heuristic to extract reasoning sections
      const reasoningMatch = aiMessage.match(/(?:Reasoning|Thinking|Analysis):\s*([\s\S]*?)(?:\n\n|$)/i);
      if (reasoningMatch) {
        reasoning = reasoningMatch[1].trim();
      }
    }

    return {
      content: aiMessage,
      reasoning: reasoning,
      usage: response.data.usage
    };

  } catch (error) {
    console.error('NVIDIA API Error:', error.response?.data || error.message);
    throw error;
  }
}

// GET /api/chat/history/:conversationId? - Get conversation history
router.get('/history/:conversationId?', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const { conversationId } = req.params;

    if (conversationId) {
      // Get specific conversation
      const conversation = await ChatHistory.getConversation(userId, conversationId);
      if (!conversation) {
        return res.status(404).json({
          success: false,
          error: 'Conversation not found'
        });
      }

      res.json({
        success: true,
        data: conversation
      });
    } else {
      // Get all conversations
      const conversations = await ChatHistory.getUserConversations(userId);
      res.json({
        success: true,
        data: conversations
      });
    }
  } catch (error) {
    console.error('Get history error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve chat history'
    });
  }
});

// POST /api/chat/conversation - Create new conversation
router.post('/conversation', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const { title, mode = 'general', model = 'meta/llama-3.1-8b-instruct' } = req.body;
    
    const conversationId = `conv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const conversation = new ChatHistory({
      userId,
      conversationId,
      title: title || 'New Conversation',
      messages: [],
      settings: {
        selectedModel: model,
        currentMode: mode
      }
    });

    await conversation.save();

    res.json({
      success: true,
      data: {
        conversationId,
        title: conversation.title,
        settings: conversation.settings
      }
    });
  } catch (error) {
    console.error('Create conversation error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create conversation'
    });
  }
});

// PUT /api/chat/conversation/:conversationId/archive - Archive conversation
router.put('/conversation/:conversationId/archive', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const { conversationId } = req.params;

    const conversation = await ChatHistory.findOneAndUpdate(
      { userId, conversationId },
      { isArchived: true },
      { new: true }
    );

    if (!conversation) {
      return res.status(404).json({
        success: false,
        error: 'Conversation not found'
      });
    }

    res.json({
      success: true,
      message: 'Conversation archived successfully'
    });
  } catch (error) {
    console.error('Archive conversation error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to archive conversation'
    });
  }
});

// PUT /api/chat/conversation/:conversationId/settings - Update conversation settings
router.put('/conversation/:conversationId/settings', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const { conversationId } = req.params;
    const { selectedModel, currentMode, customSettings, title } = req.body;

    const updateData = {};
    if (selectedModel) updateData['settings.selectedModel'] = selectedModel;
    if (currentMode) updateData['settings.currentMode'] = currentMode;
    if (customSettings) updateData['settings.customSettings'] = customSettings;
    if (title !== undefined) updateData['title'] = title;

    const conversation = await ChatHistory.findOneAndUpdate(
      { userId, conversationId },
      { $set: updateData },
      { new: true }
    );

    if (!conversation) {
      return res.status(404).json({
        success: false,
        error: 'Conversation not found'
      });
    }

    res.json({
      success: true,
      data: conversation.settings
    });
  } catch (error) {
    console.error('Update settings error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update conversation settings'
    });
  }
});

// DELETE /api/chat/conversation/:conversationId - Delete conversation
router.delete('/conversation/:conversationId', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const { conversationId } = req.params;

    const conversation = await ChatHistory.findOneAndDelete({
      userId,
      conversationId
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        error: 'Conversation not found'
      });
    }

    res.json({
      success: true,
      message: 'Conversation deleted successfully'
    });
  } catch (error) {
    console.error('Delete conversation error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete conversation'
    });
  }
});

// GET /api/chat/search - Search conversations
router.get('/search', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const { q: query, limit = 20, skip = 0 } = req.query;

    if (!query || query.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Search query is required'
      });
    }

    // Create text search index on messages.content and title
    const searchRegex = new RegExp(query.trim(), 'i');
    
    const conversations = await ChatHistory.find({
      userId,
      isArchived: false,
      $or: [
        { title: { $regex: searchRegex } },
        { 'messages.content': { $regex: searchRegex } }
      ]
    })
    .sort({ lastMessageAt: -1 })
    .limit(parseInt(limit))
    .skip(parseInt(skip))
    .select('conversationId title lastMessageAt messages');

    res.json({
      success: true,
      data: conversations,
      query: query.trim()
    });
  } catch (error) {
    console.error('Search conversations error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to search conversations'
    });
  }
});

// GET /api/chat/statistics - Get user chat statistics
router.get('/statistics', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Aggregate statistics
    const stats = await ChatHistory.aggregate([
      { $match: { userId: userId, isArchived: false } },
      {
        $group: {
          _id: null,
          totalConversations: { $sum: 1 },
          totalMessages: {
            $sum: { $size: '$messages' }
          },
          averageMessagesPerConversation: {
            $avg: { $size: '$messages' }
          }
        }
      }
    ]);

    // Get most used models
    const modelStats = await ChatHistory.aggregate([
      { $match: { userId: userId } },
      { $unwind: '$messages' },
      { $match: { 'messages.role': 'assistant' } },
      {
        $group: {
          _id: '$messages.model',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    // Get recent activity (last 7 days)
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    
    const recentActivity = await ChatHistory.aggregate([
      {
        $match: {
          userId: userId,
          lastMessageAt: { $gte: weekAgo }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: '%Y-%m-%d',
              date: '$lastMessageAt'
            }
          },
          conversationsCount: { $sum: 1 },
          messagesCount: { $sum: { $size: '$messages' } }
        }
      },
      { $sort: { '_id': 1 } }
    ]);

    const result = {
      totalConversations: stats[0]?.totalConversations || 0,
      totalMessages: stats[0]?.totalMessages || 0,
      averageMessagesPerConversation: Math.round(stats[0]?.averageMessagesPerConversation || 0),
      mostUsedModels: modelStats,
      recentActivity
    };

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Get statistics error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve statistics'
    });
  }
});

// POST /api/chat/conversation/:conversationId/favorite - Toggle favorite status
router.post('/conversation/:conversationId/favorite', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const { conversationId } = req.params;

    const conversation = await ChatHistory.findOne({ userId, conversationId });
    if (!conversation) {
      return res.status(404).json({
        success: false,
        error: 'Conversation not found'
      });
    }

    const isFavorite = !conversation.isFavorite;
    await ChatHistory.findOneAndUpdate(
      { userId, conversationId },
      { isFavorite },
      { new: true }
    );

    res.json({
      success: true,
      data: { isFavorite },
      message: isFavorite ? 'Added to favorites' : 'Removed from favorites'
    });
  } catch (error) {
    console.error('Toggle favorite error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to toggle favorite status'
    });
  }
});

// PUT /api/chat/conversation/:conversationId - Update conversation (general)
router.put('/conversation/:conversationId', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const { conversationId } = req.params;
    const { title, isFavorite, isArchived } = req.body;

    const updateData = {};
    if (title !== undefined) updateData.title = title;
    if (isFavorite !== undefined) updateData.isFavorite = isFavorite;
    if (isArchived !== undefined) updateData.isArchived = isArchived;

    const conversation = await ChatHistory.findOneAndUpdate(
      { userId, conversationId },
      { $set: updateData },
      { new: true }
    );

    if (!conversation) {
      return res.status(404).json({
        success: false,
        error: 'Conversation not found'
      });
    }

    res.json({
      success: true,
      data: conversation,
      message: 'Conversation updated successfully'
    });
  } catch (error) {
    console.error('Update conversation error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update conversation'
    });
  }
});

// PUT /api/chat/conversation/:conversationId/favorite - Toggle favorite status
router.put('/conversation/:conversationId/favorite', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const { conversationId } = req.params;

    const conversation = await ChatHistory.findOne({ userId, conversationId });
    
    if (!conversation) {
      return res.status(404).json({
        success: false,
        error: 'Conversation not found'
      });
    }

    // Toggle favorite status
    conversation.isFavorite = !conversation.isFavorite;
    await conversation.save();

    res.json({
      success: true,
      data: conversation,
      message: `Conversation ${conversation.isFavorite ? 'added to' : 'removed from'} favorites`
    });
  } catch (error) {
    console.error('Toggle favorite error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to toggle favorite status'
    });
  }
});

module.exports = router;
