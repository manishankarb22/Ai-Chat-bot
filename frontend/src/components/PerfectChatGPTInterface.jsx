import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { chatService } from '../services/chatService';
import EnhancedCodeBlock from './EnhancedCodeBlock';
import EnhancedDataVisualization from './EnhancedDataVisualization';
import NvidiaApiSettings from './NvidiaApiSettings';
import EnhancedChatHistorySidebar from './EnhancedChatHistorySidebar';
import { 
  Paperclip, 
  Mic, 
  ChevronDown, 
  Send, 
  Check, 
  Settings, 
  User, 
  LogOut, 
  Sun, 
  Moon,
  Menu,
  X
} from 'lucide-react';
import { 
  COMPREHENSIVE_MODELS, 
  getModelsByCategory, 
  getModelsByProvider,
  getRecommendedModels 
} from '../data/comprehensiveModels';

// Chat modes with enhanced descriptions
const CHAT_MODES = [
  { 
    id: 'general', 
    name: 'General', 
    icon: '💬', 
    color: 'blue',
    description: 'General purpose conversations and assistance',
    categories: ['Language']
  },
  { 
    id: 'reasoning', 
    name: 'Reasoning', 
    icon: '🧠', 
    color: 'purple',
    description: 'Advanced logical reasoning and problem solving',
    categories: ['Reasoning', 'Language']
  },
  { 
    id: 'code', 
    name: 'Code', 
    icon: '💻', 
    color: 'green',
    description: 'Programming assistance and code generation',
    categories: ['Code', 'Language']
  },
  { 
    id: 'vision', 
    name: 'Vision', 
    icon: '👁️', 
    color: 'pink',
    description: 'Image understanding and visual analysis',
    categories: ['Vision']
  }
];

// Typing animation with ChatGPT-style dots
const ChatGPTTyping = ({ isDark }) => (
  <div className="flex items-center space-x-1 py-2">
    <div className={`w-2 h-2 rounded-full animate-pulse ${isDark ? 'bg-gray-400' : 'bg-gray-600'}`}></div>
    <div className={`w-2 h-2 rounded-full animate-pulse ${isDark ? 'bg-gray-400' : 'bg-gray-600'}`} style={{animationDelay: '0.3s'}}></div>
    <div className={`w-2 h-2 rounded-full animate-pulse ${isDark ? 'bg-gray-400' : 'bg-gray-600'}`} style={{animationDelay: '0.6s'}}></div>
  </div>
);

// Enhanced message component with square design
const ChatGPTMessage = ({ message, isUser, isDark, isStreaming = false }) => {
  const [parsedContent, setParsedContent] = useState([]);

  useEffect(() => {
    const parseMessage = (content) => {
      const parts = [];
      let currentIndex = 0;
      
      // Parse code blocks
      const codeBlockRegex = /```(\w+)?\n?([\s\S]*?)```/g;
      let match;
      
      while ((match = codeBlockRegex.exec(content)) !== null) {
        // Add text before code block
        if (match.index > currentIndex) {
          parts.push({
            type: 'text',
            content: content.slice(currentIndex, match.index)
          });
        }
        
        // Add code block
        parts.push({
          type: 'code',
          language: match[1] || 'text',
          content: match[2].trim()
        });
        
        currentIndex = match.index + match[0].length;
      }
      
      // Add remaining text
      if (currentIndex < content.length) {
        parts.push({
          type: 'text',
          content: content.slice(currentIndex)
        });
      }
      
      return parts.length > 0 ? parts : [{ type: 'text', content }];
    };

    setParsedContent(parseMessage(message.content));
  }, [message.content]);

  // Helper function to detect data visualization content
  const detectDataVisualizationContent = (content) => {
    // Only show visualizations for very specific requests
    const specificDataRequests = [
      'create a chart', 'show me a graph', 'visualize this data', 'plot this',
      'create visualization', 'generate chart', 'make a graph', 'display chart',
      'draw a chart', 'show chart', 'create graph', 'data visualization',
      'bar chart', 'line chart', 'pie chart', 'scatter plot'
    ];
    
    const lowerContent = content.toLowerCase();
    
    // Check for explicit visualization requests
    const hasExplicitRequest = specificDataRequests.some(request => 
      lowerContent.includes(request)
    );
    
    // Check if content contains structured data (JSON with chart-like structure)
    const hasChartData = extractChartData(content) !== null;
    
    // Only show visualization if explicitly requested or contains valid chart data
    return hasExplicitRequest || hasChartData;
  };

  // Helper function to extract chart data from content
  const extractChartData = (content) => {
    // Try to extract JSON from markdown code blocks or content
    const jsonMatch = content.match(/```(?:json)?\s*(\{[\s\S]*?\})\s*```/) || 
                      content.match(/\{[\s\S]*?\}/);
    
    if (jsonMatch) {
      try {
        const data = JSON.parse(jsonMatch[1] || jsonMatch[0]);
        // Check if it looks like chart data
        if (data.labels || data.datasets || (data.data && Array.isArray(data.data))) {
          return data;
        }
      } catch (e) {
        // Not valid JSON, ignore
      }
    }
    return null;
  };

  // Helper function to clean markdown formatting
  const cleanMarkdownFormatting = (content) => {
    // Remove markdown headers (##, ###, etc.) but keep content
    content = content.replace(/^#{1,6}\s+/gm, '');
    
    // Remove bold/italic markers but keep content
    content = content.replace(/\*\*(.*?)\*\*/g, '$1'); // Bold
    content = content.replace(/\*(.*?)\*/g, '$1'); // Italic
    content = content.replace(/__(.*?)__/g, '$1'); // Bold alt
    content = content.replace(/_(.*?)_/g, '$1'); // Italic alt
    
    // Remove inline code markers for display (but preserve for code block detection)
    content = content.replace(/`([^`]+)`/g, '$1');
    
    // Remove list markers
    content = content.replace(/^[\s]*[-\*\+]\s+/gm, '• ');
    content = content.replace(/^[\s]*\d+\.\s+/gm, (match, offset, string) => {
      const lineStart = string.lastIndexOf('\n', offset) + 1;
      const lineNumber = (string.slice(0, offset).match(/^\s*\d+\./gm) || []).length;
      return `${lineNumber + 1}. `;
    });
    
    // Clean up excessive whitespace
    content = content.replace(/\n\s*\n\s*\n/g, '\n\n');
    content = content.trim();
    
    return content;
  };

  const renderContent = (part, index) => {
    switch (part.type) {
      case 'code':
        return (
          <div key={index} className="my-4">
            <EnhancedCodeBlock
              code={part.content}
              language={part.language}
              isDark={isDark}
              showLineNumbers={true}
            />
          </div>
        );
      
      case 'text':
      default:
        // Clean markdown formatting from text content
        const cleanedContent = cleanMarkdownFormatting(part.content);
        
        // Check if this text content contains data visualization content
        const shouldShowVisualization = detectDataVisualizationContent(cleanedContent);
        const chartData = extractChartData(part.content); // Use original content for data extraction
        
        return (
          <div key={index}>
            <div className="whitespace-pre-wrap leading-relaxed">
              {cleanedContent}
            </div>
            
            {/* Auto-display visualization if data is detected */}
            {(shouldShowVisualization || chartData) && (
              <div className="mt-4">
                <EnhancedDataVisualization
                  data={chartData || {
                    labels: ['Sample A', 'Sample B', 'Sample C', 'Sample D', 'Sample E'],
                    datasets: [{
                      label: 'Data Visualization',
                      data: [12, 19, 3, 5, 2],
                      backgroundColor: 'rgba(54, 162, 235, 0.5)',
                      borderColor: 'rgba(54, 162, 235, 1)',
                      borderWidth: 2
                    }]
                  }}
                  isDark={isDark}
                  autoDetect={true}
                  content={cleanedContent}
                  className="rounded-lg"
                />
              </div>
            )}
          </div>
        );
    }
  };

  return (
    <div className={`group w-full border-b transition-colors ${
      isDark ? 'border-gray-700' : 'border-gray-100'
    } ${!isUser ? (isDark ? 'bg-gray-800/30' : 'bg-gray-50') : ''}`}>
      <div className="max-w-none sm:max-w-2xl lg:max-w-3xl xl:max-w-4xl mx-auto px-3 sm:px-4 md:px-6 py-4 sm:py-6">
        <div className="flex gap-3 sm:gap-4 md:gap-6">
          {/* Avatar - Square design - Responsive sizing */}
          <div className={`w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 flex items-center justify-center flex-shrink-0 rounded-sm ${
            isUser 
              ? 'bg-blue-500' 
              : isDark 
                ? 'bg-green-600' 
                : 'bg-green-500'
          }`}>
            {isUser ? (
              <span className="text-white text-xs sm:text-sm font-bold">U</span>
            ) : (
              <span className="text-white text-xs sm:text-sm font-bold">AI</span>
            )}
          </div>
          
          {/* Message Content */}
          <div className={`flex-1 min-w-0 ${
            isUser ? 'order-2' : 'order-1'
          }`}>
            <div className={`text-sm ${
              isUser 
                ? (isDark ? 'text-gray-200' : 'text-gray-900')
                : (isDark ? 'text-gray-300' : 'text-gray-800')
            }`}>
              {isUser ? 'You' : 'ChatGPT'}
            </div>
            
            <div className={`text-sm sm:text-base leading-relaxed ${
              isDark ? 'text-gray-100' : 'text-gray-800'
            }`}>
              {parsedContent.map(renderContent)}
              
              {/* Image display */}
              {message.image && (
                <div className="mt-3 sm:mt-4">
                  <div className="border border-gray-200 dark:border-gray-600 overflow-hidden rounded-lg">
                    <img 
                      src={message.image.data} 
                      alt={message.image.name}
                      className="max-w-full h-auto"
                    />
                  </div>
                  <p className={`text-xs mt-2 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                    {message.image.name}
                  </p>
                </div>
              )}
              
              {/* Error indicator */}
              {message.error && (
                <div className={`mt-3 sm:mt-4 p-3 sm:p-4 border rounded-lg ${
                  isDark 
                    ? 'bg-red-900/20 border-red-800 text-red-300' 
                    : 'bg-red-50 border-red-200 text-red-600'
                }`}>
                  <div className="flex items-start gap-2 text-sm">
                    <span className="flex-shrink-0">⚠️</span>
                    <span>This message was generated due to a technical issue</span>
                  </div>
                </div>
              )}
            </div>
            
            {/* Timestamp */}
            <div className={`text-xs mt-2 sm:mt-3 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              {new Date(message.timestamp).toLocaleTimeString()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Enhanced model selector with comprehensive models
const ModelSelector = ({ selectedModel, onModelSelect, filteredModels, isDark }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterProvider, setFilterProvider] = useState('all');
  const [filterSize, setFilterSize] = useState('all');

  const providers = [...new Set(filteredModels.map(m => m.provider))];
  const sizes = [...new Set(filteredModels.map(m => m.size))];

  const searchFilteredModels = filteredModels.filter(model => {
    const matchesSearch = !searchTerm || 
      model.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      model.provider.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesProvider = filterProvider === 'all' || model.provider === filterProvider;
    const matchesSize = filterSize === 'all' || model.size === filterSize;
    
    return matchesSearch && matchesProvider && matchesSize;
  });

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 px-4 py-2 border text-sm transition-all rounded ${
          isDark 
            ? 'bg-gray-800 border-gray-600 text-white hover:bg-gray-700' 
            : 'bg-white border-gray-300 text-gray-900 hover:bg-gray-50'
        } focus:outline-none focus:ring-2 focus:ring-blue-500/30`}
      >
        <span className="truncate max-w-48">
          {selectedModel.name}
        </span>
        <span className={`text-xs px-2 py-0.5 bg-opacity-20 ${
          isDark ? 'bg-gray-600 text-gray-300' : 'bg-gray-200 text-gray-600'
        }`}>
          {selectedModel.provider}
        </span>
        <span className="text-sm">▼</span>
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          <div className={`absolute top-full right-0 mt-2 w-96 border shadow-lg z-50 max-h-96 overflow-hidden rounded ${
            isDark ? 'bg-gray-800 border-gray-600' : 'bg-white border-gray-300'
          }`}>
            {/* Search and filters */}
            <div className={`p-3 border-b space-y-2 ${isDark ? 'border-gray-600' : 'border-gray-200'}`}>
              <input
                type="text"
                placeholder="Search models..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={`w-full px-3 py-2 text-sm border rounded ${
                  isDark 
                    ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                    : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                } focus:outline-none focus:ring-2 focus:ring-blue-500/30`}
              />
              
              <div className="flex gap-2">
                <select
                  value={filterProvider}
                  onChange={(e) => setFilterProvider(e.target.value)}
                  className={`flex-1 px-2 py-1 text-xs border rounded ${
                    isDark 
                      ? 'bg-gray-700 border-gray-600 text-white' 
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                >
                  <option value="all">All Providers</option>
                  {providers.map(provider => (
                    <option key={provider} value={provider}>{provider}</option>
                  ))}
                </select>
                
                <select
                  value={filterSize}
                  onChange={(e) => setFilterSize(e.target.value)}
                  className={`flex-1 px-2 py-1 text-xs border rounded ${
                    isDark 
                      ? 'bg-gray-700 border-gray-600 text-white' 
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                >
                  <option value="all">All Sizes</option>
                  {sizes.map(size => (
                    <option key={size} value={size}>{size}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Models list */}
            <div className="overflow-y-auto max-h-64">
              {searchFilteredModels.length === 0 ? (
                <div className={`p-4 text-center text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                  No models found
                </div>
              ) : (
                searchFilteredModels.map(model => (
                  <button
                    key={model.id}
                    onClick={() => {
                      onModelSelect(model);
                      setIsOpen(false);
                    }}
                    className={`w-full p-3 text-left transition-colors ${
                      selectedModel.id === model.id
                        ? isDark ? 'bg-gray-700' : 'bg-blue-50'
                        : isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className={`font-medium text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>
                          {model.name}
                        </div>
                        <div className={`text-xs mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                          {model.description}
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                          <span className={`text-xs px-2 py-0.5 rounded ${
                            isDark ? 'bg-gray-600 text-gray-300' : 'bg-gray-100 text-gray-600'
                          }`}>
                            {model.provider}
                          </span>
                          <span className={`text-xs px-2 py-0.5 rounded ${
                            isDark ? 'bg-gray-600 text-gray-300' : 'bg-gray-100 text-gray-600'
                          }`}>
                            {model.size}
                          </span>
                          <span className={`text-xs px-2 py-0.5 rounded ${
                            isDark ? 'bg-gray-600 text-gray-300' : 'bg-gray-100 text-gray-600'
                          }`}>
                            {model.category}
                          </span>
                        </div>
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

// Main Perfect ChatGPT Interface Component
const PerfectChatGPTInterface = ({ onShowProfile }) => {
  // State
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false); // Controls Chat History Sidebar
  const [currentMode, setCurrentMode] = useState('general');
  const [selectedModel, setSelectedModel] = useState(COMPREHENSIVE_MODELS[0]);
  const [conversationId, setConversationId] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [uploadedImage, setUploadedImage] = useState(null);
  const [showNvidiaSettings, setShowNvidiaSettings] = useState(false);
  const [showModeDropdown, setShowModeDropdown] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showSettingsMenu, setShowSettingsMenu] = useState(false);

  // Refs
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const textareaRef = useRef(null);
  
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  // Filter models based on current mode
  const getFilteredModels = useCallback(() => {
    const mode = CHAT_MODES.find(m => m.id === currentMode);
    if (!mode) return COMPREHENSIVE_MODELS;
    
    const filtered = [];
    mode.categories.forEach(category => {
      filtered.push(...getModelsByCategory(category));
    });
    
    return [...new Set(filtered)]; // Remove duplicates
  }, [currentMode, getModelsByCategory]);

  // Update selected model when mode changes
  useEffect(() => {
    const filteredModels = getFilteredModels();
    if (filteredModels.length > 0 && !filteredModels.find(m => m.id === selectedModel.id)) {
      setSelectedModel(filteredModels[0]);
    }
  }, [currentMode]);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.mode-dropdown-container') && 
          !event.target.closest('.settings-dropdown-container') && 
          !event.target.closest('.user-dropdown-container')) {
        setShowModeDropdown(false);
        setShowSettingsMenu(false);
        setShowUserMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Auto-scroll to bottom
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [inputMessage]);

  // Load conversations
  useEffect(() => {
    loadConversations();
  }, []);

  const loadConversations = async () => {
    try {
      const response = await chatService.getConversations();
      if (response.success) {
        setConversations(response.data || []);
      }
    } catch (error) {
      console.error('Failed to load conversations:', error);
    }
  };

  // Send message
  const handleSendMessage = async () => {
    const trimmedMessage = inputMessage?.trim();
    if (!trimmedMessage && !uploadedImage) return;

    const userMessage = {
      id: `user_${Date.now()}`,
      role: 'user',
      content: trimmedMessage,
      timestamp: new Date(),
      image: uploadedImage
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setUploadedImage(null);
    setIsLoading(true);

    try {
      const response = await chatService.sendMessageWithAutoAPI(
        trimmedMessage,
        conversationId,
        currentMode,
        selectedModel.id,
        uploadedImage
      );

      if (response.success) {
        if (!conversationId && response.data.conversationId) {
          setConversationId(response.data.conversationId);
        }
        
        const assistantMessage = {
          id: `assistant_${Date.now()}`,
          role: 'assistant',
          content: response.data.assistantMessage.content,
          timestamp: new Date(),
          model: response.data.assistantMessage.model,
          usage: response.data.assistantMessage.usage
        };
        
        setMessages(prev => [...prev, assistantMessage]);
        loadConversations();
      } else {
        throw new Error(response.error || 'Failed to get response');
      }
    } catch (error) {
      console.error('Chat error:', error);
      const errorMessage = {
        id: `error_${Date.now()}`,
        role: 'assistant',
        content: `I apologize, but I'm experiencing technical difficulties: ${error.message}. Please try again.`,
        timestamp: new Date(),
        error: true
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle keyboard
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Conversation management
  const handleNewConversation = () => {
    setConversationId(null);
    setMessages([]);
    setInputMessage('');
    setUploadedImage(null);
    setSidebarOpen(false);
  };

  const handleConversationSelect = async (selectedConversationId) => {
    try {
      const response = await chatService.getConversation(selectedConversationId);
      if (response.success) {
        setConversationId(selectedConversationId);
        setMessages(response.data.messages || []);
        setSidebarOpen(false); // Close sidebar after selecting
      }
    } catch (error) {
      console.error('Failed to load conversation:', error);
    }
  };

  const handleDeleteConversation = async (convId) => {
    try {
      await chatService.deleteConversation(convId);
      if (convId === conversationId) {
        handleNewConversation();
      }
      loadConversations();
    } catch (error) {
      console.error('Failed to delete conversation:', error);
    }
  };

  const handleRenameConversation = async (convId, newTitle) => {
    try {
      await chatService.updateConversation(convId, { title: newTitle });
      loadConversations();
    } catch (error) {
      console.error('Failed to rename conversation:', error);
    }
  };

  const handleArchiveConversation = async (convId) => {
    try {
      await chatService.updateConversation(convId, { isArchived: true });
      loadConversations();
    } catch (error) {
      console.error('Failed to archive conversation:', error);
    }
  };

  const handleToggleFavorite = async (convId) => {
    const conv = conversations.find(c => c.conversationId === convId);
    if (!conv) return;
    try {
      await chatService.updateConversation(convId, { isFavorite: !conv.isFavorite });
      loadConversations();
    } catch (error) {
      console.error('Failed to toggle favorite:', error);
    }
  };

  // Image upload
  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      // Automatically switch to vision mode when an image is selected
      setCurrentMode('vision');
      
      const reader = new FileReader();
      reader.onload = (e) => {
        setUploadedImage({
          name: file.name,
          data: e.target.result,
          type: file.type
        });
      };
      reader.readAsDataURL(file);
    }
  };

  // Voice input handler
  const handleVoiceInput = () => {
    // Placeholder for voice input functionality
    // This would typically use the Web Speech API
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      alert('Voice input feature would be implemented here using Web Speech API');
    } else {
      alert('Voice input is not supported in your browser');
    }
  };

  return (
    <div className="flex h-screen overflow-hidden" style={{ 
      backgroundColor: isDark ? '#171717' : '#ffffff',
      color: isDark ? '#ececf1' : '#0d0d0d'
    }}>
      {/* Sidebar Overlay (Mobile) */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Chat History Sidebar - Responsive width and improved hiding */}
      <div className={`
        fixed lg:static inset-y-0 left-0 z-50 w-64 sm:w-72 md:w-80
        transform transition-all duration-300 ease-in-out
        ${sidebarOpen 
          ? 'translate-x-0 opacity-100' 
          : '-translate-x-full lg:-translate-x-full opacity-0 lg:opacity-100'
        }
        ${isDark ? 'bg-gray-900 text-gray-100' : 'bg-white text-gray-900'}
        shadow-xl lg:shadow-lg border-r ${isDark ? 'border-gray-700' : 'border-gray-200'}
        flex flex-col
        ${!sidebarOpen ? 'lg:w-0 lg:border-0 lg:shadow-none overflow-hidden' : ''}
      `}>
        <EnhancedChatHistorySidebar
          conversations={conversations}
          currentConversationId={conversationId}
          onConversationSelect={handleConversationSelect}
          onNewConversation={handleNewConversation}
          onRefreshConversations={loadConversations}
          onDeleteConversation={handleDeleteConversation}
          onRenameConversation={handleRenameConversation}
          onArchiveConversation={handleArchiveConversation}
          onToggleFavorite={handleToggleFavorite}
          loading={false}
        />
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className={`border-b px-2 sm:px-4 py-2 sm:py-3 ${
          isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
        }`}>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-0">
            {/* Left Section: Sidebar Toggle, Title, Mode Selector */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 sm:gap-4">
                {/* Mobile Sidebar Toggle */}
                <button
                  onClick={() => setSidebarOpen(!sidebarOpen)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors lg:hidden"
                  aria-label="Toggle sidebar"
                >
                  <Menu className="w-5 h-5" />
                </button>

                {/* Desktop Sidebar Toggle Button */}
                <button
                  onClick={() => setSidebarOpen(!sidebarOpen)}
                  className="hidden lg:flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-lg border transition-all hover:shadow-sm
                    bg-gray-50 hover:bg-gray-100 dark:bg-gray-800 dark:hover:bg-gray-700
                    border-gray-300 dark:border-gray-700
                    text-gray-700 dark:text-gray-300"
                  aria-label="Toggle chat history"
                >
                  <Menu className="w-4 h-4" />
                </button>
                
                <div className="flex items-center gap-3">
                  <h1 className="font-semibold text-lg sm:text-xl md:text-2xl bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    ShankarAI
                  </h1>
                  
                  {/* Enhanced Mode Selector Dropdown */}
                  <div className="relative mode-dropdown-container">
                    <button
                      onClick={() => setShowModeDropdown(!showModeDropdown)}
                      className={`flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-lg border transition-all hover:shadow-sm ${
                        isDark 
                          ? 'bg-gray-700 border-gray-600 text-gray-200 hover:bg-gray-600 hover:border-gray-500'
                          : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400'
                      }`}
                    >
                      <span className="text-lg">
                        {CHAT_MODES.find(mode => mode.id === currentMode)?.icon || '💬'}
                      </span>
                      <span className="hidden sm:inline">
                        {CHAT_MODES.find(mode => mode.id === currentMode)?.name || 'General'}
                      </span>
                      <ChevronDown className={`w-4 h-4 transition-transform ${showModeDropdown ? 'rotate-180' : ''}`} />
                    </button>
                    
                    {/* Mode Dropdown Menu */}
                    {showModeDropdown && (
                      <div className={`absolute top-full left-0 mt-2 w-64 rounded-xl shadow-xl border z-50 transition-all duration-200 ${
                        isDark 
                          ? 'bg-gray-800 border-gray-700'
                          : 'bg-white border-gray-200'
                      }`}>
                        <div className="p-2">
                          <div className={`text-xs font-medium px-3 py-2 mb-2 ${
                            isDark ? 'text-gray-400' : 'text-gray-500'
                          }`}>
                            Chat Modes
                          </div>
                          {CHAT_MODES.map((mode) => (
                            <button
                              key={mode.id}
                              onClick={() => {
                                setCurrentMode(mode.id);
                                setShowModeDropdown(false);
                              }}
                              className={`w-full flex items-start gap-3 px-3 py-3 rounded-lg transition-all text-left ${
                                currentMode === mode.id
                                  ? isDark 
                                    ? 'bg-blue-600/20 text-blue-300 border border-blue-500/30'
                                    : 'bg-blue-50 text-blue-700 border border-blue-200'
                                  : isDark
                                    ? 'hover:bg-gray-700 text-gray-300'
                                    : 'hover:bg-gray-50 text-gray-700'
                              }`}
                            >
                              <span className="text-lg mt-0.5">{mode.icon}</span>
                              <div className="flex-1 min-w-0">
                                <div className="font-medium text-sm">{mode.name}</div>
                                <div className={`text-xs mt-1 ${
                                  currentMode === mode.id
                                    ? isDark ? 'text-blue-400' : 'text-blue-600'
                                    : isDark ? 'text-gray-400' : 'text-gray-500'
                                }`}>
                                  {mode.description}
                                </div>
                              </div>
                              {currentMode === mode.id && (
                                <Check className="w-4 h-4 mt-1" />
                              )}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Mobile Quick Actions */}
              <div className="flex items-center gap-1 sm:hidden">
                <button
                  onClick={toggleTheme}
                  className={`p-2 rounded-lg transition-colors ${
                    isDark ? 'hover:bg-gray-700 text-gray-300' : 'hover:bg-gray-100 text-gray-600'
                  }`}
                  title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                >
                  {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                </button>
                
                <button
                  onClick={onShowProfile}
                  className={`p-2 rounded-lg transition-colors ${
                    isDark ? 'hover:bg-gray-700 text-gray-300' : 'hover:bg-gray-100 text-gray-600'
                  }`}
                  title="Profile"
                >
                  <User className="w-4 h-4" />
                </button>
              </div>
            </div>
            
            {/* Right Section: Model Selector and Actions */}
            <div className="flex items-center justify-between sm:justify-end gap-2">
              {/* Model Selector - Enhanced */}
              <div className="hidden sm:block">
                <ModelSelector
                  selectedModel={selectedModel}
                  onModelSelect={setSelectedModel}
                  filteredModels={getFilteredModels()}
                  isDark={isDark}
                />
              </div>
              
              {/* Desktop Action Menu */}
              <div className="hidden sm:flex items-center gap-1">
                {/* Settings Dropdown */}
                <div className="relative settings-dropdown-container">
                  <button
                    onClick={() => setShowSettingsMenu(!showSettingsMenu)}
                    className={`p-2 rounded-lg transition-colors ${
                      isDark ? 'hover:bg-gray-700 text-gray-300' : 'hover:bg-gray-100 text-gray-600'
                    }`}
                    title="Settings"
                  >
                    <Settings className="w-4 h-4" />
                  </button>
                  
                  {showSettingsMenu && (
                    <div className={`absolute top-full right-0 mt-2 w-48 rounded-xl shadow-xl border z-50 transition-all duration-200 ${
                      isDark 
                        ? 'bg-gray-800 border-gray-700'
                        : 'bg-white border-gray-200'
                    }`}>
                      <div className="p-2">
                        <button
                          onClick={() => {
                            setShowNvidiaSettings(true);
                            setShowSettingsMenu(false);
                          }}
                          className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors text-left ${
                            isDark 
                              ? 'hover:bg-gray-700 text-gray-300'
                              : 'hover:bg-gray-50 text-gray-700'
                          }`}
                        >
                          <Settings className="w-4 h-4" />
                          <span className="text-sm">NVIDIA API Settings</span>
                        </button>
                        <button
                          onClick={() => {
                            toggleTheme();
                            setShowSettingsMenu(false);
                          }}
                          className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors text-left ${
                            isDark 
                              ? 'hover:bg-gray-700 text-gray-300'
                              : 'hover:bg-gray-50 text-gray-700'
                          }`}
                        >
                          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                          <span className="text-sm">
                            {isDark ? 'Light Mode' : 'Dark Mode'}
                          </span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
                
                {/* User Menu Dropdown */}
                <div className="relative user-dropdown-container">
                  <button
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className={`p-2 rounded-lg transition-colors ${
                      isDark ? 'hover:bg-gray-700 text-gray-300' : 'hover:bg-gray-100 text-gray-600'
                    }`}
                    title="User menu"
                  >
                    <User className="w-4 h-4" />
                  </button>
                  
                  {showUserMenu && (
                    <div className={`absolute top-full right-0 mt-2 w-48 rounded-xl shadow-xl border z-50 transition-all duration-200 ${
                      isDark 
                        ? 'bg-gray-800 border-gray-700'
                        : 'bg-white border-gray-200'
                    }`}>
                      <div className="p-2">
                        <div className={`px-3 py-2 mb-2 border-b ${
                          isDark ? 'border-gray-700 text-gray-300' : 'border-gray-200 text-gray-700'
                        }`}>
                          <div className="text-sm font-medium">{user?.email || 'User'}</div>
                        </div>
                        <button
                          onClick={() => {
                            onShowProfile();
                            setShowUserMenu(false);
                          }}
                          className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors text-left ${
                            isDark 
                              ? 'hover:bg-gray-700 text-gray-300'
                              : 'hover:bg-gray-50 text-gray-700'
                          }`}
                        >
                          <User className="w-4 h-4" />
                          <span className="text-sm">Profile</span>
                        </button>
                        <button
                          onClick={() => {
                            logout();
                            setShowUserMenu(false);
                          }}
                          className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors text-left ${
                            isDark 
                              ? 'hover:bg-red-700/20 text-red-400 hover:bg-red-700/30'
                              : 'hover:bg-red-50 text-red-600'
                          }`}
                        >
                          <LogOut className="w-4 h-4" />
                          <span className="text-sm">Logout</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              
              {/* Mobile Settings Button */}
              <button
                onClick={() => setShowNvidiaSettings(true)}
                className={`sm:hidden p-2 rounded-lg transition-colors ${
                  isDark ? 'hover:bg-gray-700 text-gray-300' : 'hover:bg-gray-100 text-gray-600'
                }`}
                title="Settings"
              >
                <Settings className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto">
          {messages.length === 0 ? (
            <div className="h-full flex items-center justify-center">
              <div className="text-center max-w-md">
                <div className="w-16 h-16 bg-black mx-auto mb-6 flex items-center justify-center">
                  <span className="text-white text-2xl font-bold">AI</span>
                </div>
                <h2 className="text-2xl font-medium mb-2 text-gray-800">
                  How can I help you today?
                </h2>
                <p className="text-sm text-gray-500 mb-6">
                  Ask me anything — from coding to creative writing, or upload an image for analysis.
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  {CHAT_MODES.slice(0, 3).map(mode => (
                    <button
                      key={mode.id}
                      onClick={() => setCurrentMode(mode.id)}
                      className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                        isDark
                          ? 'bg-gray-800 border-gray-600 text-gray-300 hover:bg-gray-700'
                          : 'bg-gray-100 border-gray-200 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {mode.icon} {mode.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div>
              {messages.map((message) => (
                <ChatGPTMessage
                  key={message.id}
                  message={message}
                  isUser={message.role === 'user'}
                  isDark={isDark}
                />
              ))}
              
              {/* Loading indicator */}
              {isLoading && (
                <div className={`w-full border-b ${
                  isDark ? 'border-gray-700 bg-gray-50/5' : 'border-gray-100 bg-gray-50'
                }`}>
                  <div className="max-w-3xl mx-auto px-6 py-6">
                    <div className="flex gap-6">
                      <div className="w-8 h-8 bg-green-500 flex items-center justify-center flex-shrink-0">
                        <span className="text-white text-sm font-bold">AI</span>
                      </div>
                      <div className="flex-1">
                        <div className={`text-sm font-medium mb-2 ${
                          isDark ? 'text-white' : 'text-gray-900'
                        }`}>
                          ChatGPT
                        </div>
                        <ChatGPTTyping isDark={isDark} />
                      </div>
                    </div>
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className={`border-t p-4 ${
          isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
        }`}>
          <div className="max-w-3xl mx-auto">
            {/* Image Preview */}
            {uploadedImage && (
              <div className={`mb-4 p-3 border flex items-center justify-between ${
                isDark 
                  ? 'border-gray-600 bg-gray-700'
                  : 'border-gray-300 bg-gray-50'
              }`}>
                <div className="flex items-center gap-3">
                  <span className="text-gray-500">📷</span>
                  <span className={`text-sm ${
                    isDark ? 'text-gray-300' : 'text-gray-700'
                  }`}>
                    {uploadedImage.name}
                  </span>
                </div>
                <button
                  onClick={() => setUploadedImage(null)}
                  className={`p-1 text-red-500 transition-colors ${
                    isDark ? 'hover:bg-red-900/20' : 'hover:bg-red-50'
                  }`}
                >
                  <span className="text-sm">✕</span>
                </button>
              </div>
            )}

            {/* Enhanced Input Field */}
            <div className="relative">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
              <div className={`flex items-center gap-3 p-3 rounded-2xl border transition-all ${
                isDark 
                  ? 'bg-gray-700 border-gray-600 hover:border-gray-500'
                  : 'bg-gray-50 border-gray-300 hover:border-gray-400'
              }`}>
                {/* Paperclip Icon (Left) */}
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className={`p-2 rounded-lg transition-colors flex-shrink-0 ${
                    isDark 
                      ? 'text-gray-400 hover:bg-gray-600 hover:text-gray-300'
                      : 'text-gray-600 hover:bg-gray-200 hover:text-gray-700'
                  }`}
                  title="Attach file"
                >
                  <Paperclip className="w-5 h-5" />
                </button>

                {/* Text Input */}
                <div className="flex-1 min-w-0">
                  <textarea
                    ref={textareaRef}
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="What do you want to know?"
                    className={`w-full px-2 py-2 bg-transparent border-none focus:outline-none resize-none placeholder-gray-500 ${
                      isDark ? 'text-white' : 'text-gray-900'
                    }`}
                    rows={1}
                    style={{ minHeight: '24px', maxHeight: '120px' }}
                  />
                </div>

                {/* Microphone Icon (Right) */}
                <button
                  onClick={handleVoiceInput}
                  className={`p-2 rounded-lg transition-colors flex-shrink-0 ${
                    isDark 
                      ? 'text-gray-400 hover:bg-gray-600 hover:text-gray-300'
                      : 'text-gray-600 hover:bg-gray-200 hover:text-gray-700'
                  }`}
                  title="Voice input"
                >
                  <Mic className="w-5 h-5" />
                </button>

                {/* Send Button */}
                <button
                  onClick={handleSendMessage}
                  disabled={isLoading || (!inputMessage.trim() && !uploadedImage)}
                  className={`p-2 rounded-lg transition-colors flex-shrink-0 ${
                    isLoading || (!inputMessage.trim() && !uploadedImage)
                      ? 'text-gray-400 cursor-not-allowed'
                      : isDark
                        ? 'text-white bg-green-600 hover:bg-green-700'
                        : 'text-white bg-black hover:bg-gray-800'
                  }`}
                  title="Send message"
                >
                  {isLoading ? (
                    <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Quick Suggestions */}
            {messages.length === 0 && (
              <div className="mt-4 flex flex-wrap gap-2 justify-center">
                {[
                  "Explain quantum computing",
                  "Write a poem about AI",
                  "Debug this Python code",
                  "Analyze this image (switch to Vision mode)"
                ].map((suggestion, idx) => (
                  <button
                    key={idx}
                    onClick={() => setInputMessage(suggestion)}
                    className={`text-xs px-3 py-1.5 rounded-full transition-colors ${
                      isDark
                        ? 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* NVIDIA API Settings Modal */}
      <NvidiaApiSettings
        isOpen={showNvidiaSettings}
        onClose={() => setShowNvidiaSettings(false)}
        onApiKeySet={(apiKey) => {
          console.log('NVIDIA API key configured:', !!apiKey);
        }}
      />
    </div>
  );
};

export default PerfectChatGPTInterface;