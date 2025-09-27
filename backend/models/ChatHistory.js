const mongoose = require('mongoose');

const chatHistorySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  conversationId: {
    type: String,
    required: true,
    index: true
  },
  messages: [{
    id: {
      type: String,
      required: true
    },
    role: {
      type: String,
      enum: ['user', 'assistant'],
      required: true
    },
    content: {
      type: String,
      required: true
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    mode: {
      type: String,
      enum: ['general', 'reasoning', 'code', 'visualization', 'vision'],
      default: 'general'
    },
    model: {
      type: String,
      required: true
    },
    reasoning: {
      type: String
    },
    image: {
      name: {
        type: String
      },
      data: {
        type: String
      },
      type: {
        type: String
      }
    },
    metadata: {
      responseTime: Number,
      usage: {
        prompt_tokens: Number,
        completion_tokens: Number,
        total_tokens: Number
      }
    }
  }],
  title: {
    type: String,
    default: 'New Conversation'
  },
  lastMessageAt: {
    type: Date,
    default: Date.now
  },
  isArchived: {
    type: Boolean,
    default: false
  },
  isFavorite: {
    type: Boolean,
    default: false
  },
  settings: {
    selectedModel: String,
    currentMode: String,
    customSettings: {
      personality: String,
      responseStyle: String,
      temperature: Number
    }
  }
}, {
  timestamps: true,
  toJSON: {
    transform: function(doc, ret) {
      delete ret.__v;
      return ret;
    }
  }
});

// Index for performance
chatHistorySchema.index({ userId: 1, lastMessageAt: -1 });
chatHistorySchema.index({ conversationId: 1 });
chatHistorySchema.index({ userId: 1, isArchived: 1 });

// Static method to get user's recent conversations
chatHistorySchema.statics.getUserConversations = function(userId, limit = 20) {
  return this.find({ 
    userId, 
    isArchived: false 
  })
  .sort({ lastMessageAt: -1 })
  .limit(limit)
  .select('conversationId title lastMessageAt messages.length');
};

// Static method to get conversation by ID
chatHistorySchema.statics.getConversation = function(userId, conversationId) {
  return this.findOne({ 
    userId, 
    conversationId 
  });
};

// Instance method to add message
chatHistorySchema.methods.addMessage = function(messageData) {
  this.messages.push({
    ...messageData,
    id: messageData.id || Date.now().toString()
  });
  
  this.lastMessageAt = new Date();
  
  // Update conversation title based on first user message
  if (this.messages.length <= 2 && messageData.role === 'user') {
    this.title = messageData.content.slice(0, 50) + (messageData.content.length > 50 ? '...' : '');
  }
  
  return this.save();
};

// Instance method to get recent messages for context
chatHistorySchema.methods.getRecentMessages = function(limit = 10) {
  return this.messages.slice(-limit);
};

const ChatHistory = mongoose.model('ChatHistory', chatHistorySchema);

module.exports = ChatHistory;
