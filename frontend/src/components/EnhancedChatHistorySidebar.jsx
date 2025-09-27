import React, { useState, useContext } from 'react';
import { motion } from 'framer-motion';
import ThemeContext from '../contexts/ThemeContext';
import {
  Plus,
  MessageSquare,
  Trash2,
  X,
  MoreHorizontal,
  Search,
  Archive
} from 'lucide-react';

const EnhancedChatHistorySidebar = ({
  conversations = [],
  currentConversationId,
  onConversationSelect,
  onNewConversation,
  onDeleteConversation,
  onArchiveConversation,
  loading = false
}) => {
  const { isDarkMode } = useContext(ThemeContext);
  const [searchQuery, setSearchQuery] = useState('');
  const [hoveredId, setHoveredId] = useState(null);
  const [showActionButtons, setShowActionButtons] = useState(null);

  // Get conversation ID safely
  const getConversationId = (conv) => {
    return conv?.id || conv?.conversationId || conv?._id;
  };

  // Filter conversations based on search
  const filteredConversations = conversations.filter(conv => {
    if (!searchQuery.trim()) return true;
    const title = conv?.title || '';
    const lastMessage = conv?.lastMessage || '';
    return title.toLowerCase().includes(searchQuery.toLowerCase()) ||
           lastMessage.toLowerCase().includes(searchQuery.toLowerCase());
  });

  // Handle delete conversation
  const handleDelete = async (convId) => {
    try {
      if (onDeleteConversation) {
        await onDeleteConversation(convId);
      }
    } catch (error) {
      console.error('Failed to delete conversation:', error);
    }
    setShowActionButtons(null);
  };

  // Format date like ChatGPT
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const conversationDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    
    const diffTime = today.getTime() - conversationDate.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays <= 7) return `${diffDays} days ago`;
    
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
    });
  };

  // Group conversations by date
  const groupedConversations = () => {
    const groups = {};
    filteredConversations.forEach(conv => {
      const dateKey = formatDate(conv?.lastMessageAt || conv?.createdAt);
      if (!groups[dateKey]) groups[dateKey] = [];
      groups[dateKey].push(conv);
    });
    return groups;
  };

  const ConversationItem = ({ conv }) => {
    const convId = getConversationId(conv);
    const isActive = convId === currentConversationId;

    return (
      <motion.div
        layout
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className={`group relative flex items-center rounded-lg transition-all duration-200 ${
          isActive 
            ? (isDarkMode ? 'bg-gray-800 text-white' : 'bg-blue-100 text-blue-900') 
            : (isDarkMode ? 'text-gray-300 hover:bg-gray-800/50' : 'text-gray-700 hover:bg-gray-100')
        }`}
      >
        <div
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (onConversationSelect) {
              onConversationSelect(conv._id || conv.id);
            }
          }}
          className="flex-1 flex items-center min-w-0 cursor-pointer p-3"
        >
          <MessageSquare className={`w-4 h-4 flex-shrink-0 mr-3 ${
            isDarkMode ? 'text-gray-400' : 'text-gray-500'
          }`} />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">
              {conv?.title || 'New conversation'}
            </p>
            {conv?.lastMessage && (
              <p className={`text-xs truncate mt-1 ${
                isDarkMode ? 'text-gray-500' : 'text-gray-600'
              }`}>
                {conv.lastMessage}
              </p>
            )}
          </div>
        </div>

        {/* Simple Delete Button */}
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (window.confirm('Are you sure you want to delete this conversation?')) {
              handleDelete(convId);
            }
          }}
          className={`p-1.5 rounded transition-colors ml-2 opacity-0 group-hover:opacity-100 ${
            isDarkMode 
              ? 'text-gray-400 hover:text-red-400 hover:bg-gray-700' 
              : 'text-gray-500 hover:text-red-500 hover:bg-gray-200'
          }`}
          title="Delete"
        >
          <Trash2 className="w-3 h-3" />
        </button>
      </motion.div>
    );
  };

  return (
    <div className={`h-full flex flex-col border-r ${
      isDarkMode 
        ? 'bg-gray-900 text-white border-gray-800' 
        : 'bg-white text-gray-900 border-gray-200'
    }`}>
      {/* Header */}
      <div className={`p-4 border-b ${
        isDarkMode ? 'border-gray-800' : 'border-gray-200'
      }`}>
        {/* New Chat Button */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onNewConversation}
          className={`w-full flex items-center justify-center space-x-2 p-3 border rounded-lg transition-colors text-sm font-medium ${
            isDarkMode 
              ? 'bg-transparent border-gray-700 hover:bg-gray-800' 
              : 'bg-gray-50 border-gray-300 hover:bg-gray-100'
          }`}
        >
          <Plus className="w-4 h-4" />
          <span>New Chat</span>
        </motion.button>

        {/* Search */}
        <div className="relative mt-4">
          <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 ${
            isDarkMode ? 'text-gray-500' : 'text-gray-400'
          }`} />
          <input
            type="text"
            placeholder="Search conversations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`w-full pl-10 pr-4 py-2 rounded-lg border focus:outline-none text-sm ${
              isDarkMode 
                ? 'bg-gray-800 text-white border-gray-700 focus:border-gray-600' 
                : 'bg-white text-gray-900 border-gray-300 focus:border-gray-400'
            }`}
          />
        </div>
      </div>

      {/* Conversation List */}
      <div className="flex-1 overflow-hidden">
        <div className={`h-full overflow-y-auto scrollbar-thin ${
          isDarkMode 
            ? 'scrollbar-track-gray-900 scrollbar-thumb-gray-700' 
            : 'scrollbar-track-gray-100 scrollbar-thumb-gray-300'
        }`}>
          {loading ? (
            <div className="flex items-center justify-center h-32">
              <div className={`animate-spin rounded-full h-6 w-6 border-2 ${
                isDarkMode 
                  ? 'border-gray-600 border-t-white' 
                  : 'border-gray-300 border-t-gray-600'
              }`}></div>
            </div>
          ) : filteredConversations.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-32 text-gray-500">
              <MessageSquare className="w-8 h-8 mb-3 opacity-50" />
              <p className="text-sm text-center">
                {searchQuery ? 'No conversations found' : 'Your conversations will appear here'}
              </p>
            </div>
          ) : (
            <div className="p-2">
              {Object.entries(groupedConversations()).map(([dateGroup, convs]) => (
                <div key={dateGroup} className="mb-4">
                  {dateGroup !== 'Invalid Date' && (
                    <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide px-3 py-2">
                      {dateGroup}
                    </h3>
                  )}
                  <div className="space-y-1">
                    {convs.map((conv) => (
                      <ConversationItem
                        key={getConversationId(conv)}
                        conv={conv}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className={`p-4 border-t ${
        isDarkMode ? 'border-gray-800' : 'border-gray-200'
      }`}>
        <div className={`text-center text-sm ${
          isDarkMode ? 'text-gray-500' : 'text-gray-400'
        }`}>
          {filteredConversations.length} conversation{filteredConversations.length !== 1 ? 's' : ''}
        </div>
      </div>
    </div>
  );
};

export default EnhancedChatHistorySidebar;
