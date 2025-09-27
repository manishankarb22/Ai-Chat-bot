import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  MessageSquare, 
  Search, 
  MoreVertical, 
  Edit3, 
  Trash2, 
  Archive, 
  Star,
  Clock,
  Filter,
  Download,
  Upload,
  X,
  Check
} from 'lucide-react';
import { chatService } from '../services/chatService';
import { useAuth } from '../contexts/AuthContext';

const ChatHistorySidebar = ({ 
  conversations, 
  currentConversationId, 
  onConversationSelect, 
  onNewConversation,
  onRefreshConversations 
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredConversations, setFilteredConversations] = useState(conversations || []);
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [selectedConversations, setSelectedConversations] = useState([]);
  const [showBulkActions, setShowBulkActions] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const { user } = useAuth();

  // Filter conversations based on search query
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredConversations(conversations || []);
    } else {
      const filtered = (conversations || []).filter(conv => 
        conv.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        conv.messages?.some(msg => 
          msg.content?.toLowerCase().includes(searchQuery.toLowerCase())
        )
      );
      setFilteredConversations(filtered);
    }
  }, [conversations, searchQuery]);

  const handleEditTitle = async (conversationId, newTitle) => {
    try {
      await chatService.updateConversationSettings(conversationId, { title: newTitle });
      setEditingId(null);
      setEditTitle('');
      onRefreshConversations?.();
    } catch (error) {
      console.error('Failed to update conversation title:', error);
    }
  };

  const handleDeleteConversation = async (conversationId) => {
    if (!confirm('Are you sure you want to delete this conversation?')) return;
    
    try {
      await chatService.deleteConversation(conversationId);
      onRefreshConversations?.();
    } catch (error) {
      console.error('Failed to delete conversation:', error);
    }
  };

  const handleArchiveConversation = async (conversationId) => {
    try {
      await chatService.archiveConversation(conversationId);
      onRefreshConversations?.();
    } catch (error) {
      console.error('Failed to archive conversation:', error);
    }
  };

  const handleBulkDelete = async () => {
    if (!confirm(`Are you sure you want to delete ${selectedConversations.length} conversations?`)) return;
    
    setIsLoading(true);
    try {
      await Promise.all(
        selectedConversations.map(id => chatService.deleteConversation(id))
      );
      setSelectedConversations([]);
      setShowBulkActions(false);
      onRefreshConversations?.();
    } catch (error) {
      console.error('Failed to delete conversations:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleExportConversations = async () => {
    try {
      const conversationsToExport = selectedConversations.length > 0 
        ? selectedConversations.map(id => conversations.find(c => c.conversationId === id))
        : conversations;
      
      const exportData = {
        exportedAt: new Date().toISOString(),
        user: user.username,
        conversations: conversationsToExport
      };

      const blob = new Blob([JSON.stringify(exportData, null, 2)], { 
        type: 'application/json' 
      });
      
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `chat-history-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to export conversations:', error);
    }
  };

  const toggleConversationSelection = (conversationId) => {
    setSelectedConversations(prev => 
      prev.includes(conversationId) 
        ? prev.filter(id => id !== conversationId)
        : [...prev, conversationId]
    );
  };

  const formatDate = (date) => {
    const now = new Date();
    const messageDate = new Date(date);
    const diffTime = Math.abs(now - messageDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return 'Today';
    if (diffDays === 2) return 'Yesterday';
    if (diffDays <= 7) return `${diffDays - 1} days ago`;
    return messageDate.toLocaleDateString();
  };

  const getConversationPreview = (conversation) => {
    const lastMessage = conversation.messages?.[conversation.messages.length - 1];
    if (!lastMessage) return 'No messages yet';
    
    const preview = lastMessage.content?.substring(0, 60) || 'No content';
    return preview.length > 60 ? preview + '...' : preview;
  };

  useEffect(() => {
    setShowBulkActions(selectedConversations.length > 0);
  }, [selectedConversations]);

  return (
    <div className="flex flex-col h-full bg-gray-800/50 backdrop-blur-sm">
      {/* Header */}
      <div className="p-4 border-b border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-white">Chat History</h2>
          <button
            onClick={onNewConversation}
            className="p-2 bg-nvidia-green hover:bg-green-600 rounded-lg transition-colors"
            title="New Conversation"
          >
            <Plus className="w-4 h-4 text-white" />
          </button>
        </div>
        
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search conversations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-nvidia-green focus:border-transparent"
          />
        </div>

        {/* Bulk Actions */}
        {showBulkActions && (
          <div className="mt-3 flex items-center justify-between bg-gray-700/50 rounded-lg p-2">
            <span className="text-sm text-gray-300">
              {selectedConversations.length} selected
            </span>
            <div className="flex items-center space-x-1">
              <button
                onClick={handleExportConversations}
                className="p-1.5 text-gray-400 hover:text-white rounded"
                title="Export Selected"
              >
                <Download className="w-4 h-4" />
              </button>
              <button
                onClick={handleBulkDelete}
                disabled={isLoading}
                className="p-1.5 text-red-400 hover:text-red-300 rounded disabled:opacity-50"
                title="Delete Selected"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  setSelectedConversations([]);
                  setShowBulkActions(false);
                }}
                className="p-1.5 text-gray-400 hover:text-white rounded"
                title="Clear Selection"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto">
        {filteredConversations.length === 0 ? (
          <div className="p-4 text-center">
            <MessageSquare className="w-12 h-12 text-gray-500 mx-auto mb-3" />
            <p className="text-gray-400 text-sm">
              {searchQuery ? 'No conversations match your search' : 'No conversations yet'}
            </p>
            {!searchQuery && (
              <button
                onClick={onNewConversation}
                className="mt-3 px-4 py-2 bg-nvidia-green hover:bg-green-600 text-white rounded-lg text-sm transition-colors"
              >
                Start First Conversation
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-1 p-2">
            {filteredConversations.map((conversation) => (
              <div
                key={conversation.conversationId}
                className={`group relative rounded-lg border transition-all cursor-pointer ${
                  currentConversationId === conversation.conversationId
                    ? 'bg-nvidia-green/20 border-nvidia-green'
                    : 'bg-gray-700/30 border-gray-600 hover:bg-gray-700/50 hover:border-gray-500'
                }`}
              >
                <div className="flex items-center p-3">
                  {/* Selection Checkbox */}
                  <div 
                    className="mr-3 flex-shrink-0"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleConversationSelection(conversation.conversationId);
                    }}
                  >
                    <div className={`w-4 h-4 rounded border-2 flex items-center justify-center ${
                      selectedConversations.includes(conversation.conversationId)
                        ? 'bg-nvidia-green border-nvidia-green'
                        : 'border-gray-500 hover:border-gray-400'
                    }`}>
                      {selectedConversations.includes(conversation.conversationId) && (
                        <Check className="w-2.5 h-2.5 text-white" />
                      )}
                    </div>
                  </div>

                  {/* Conversation Content */}
                  <div 
                    className="flex-1 min-w-0"
                    onClick={() => onConversationSelect(conversation.conversationId)}
                  >
                    {editingId === conversation.conversationId ? (
                      <div className="flex items-center space-x-2">
                        <input
                          type="text"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          onKeyPress={(e) => {
                            if (e.key === 'Enter') {
                              handleEditTitle(conversation.conversationId, editTitle);
                            }
                          }}
                          onBlur={() => handleEditTitle(conversation.conversationId, editTitle)}
                          className="flex-1 bg-gray-600 text-white text-sm px-2 py-1 rounded border border-gray-500 focus:outline-none focus:ring-1 focus:ring-nvidia-green"
                          autoFocus
                        />
                      </div>
                    ) : (
                      <div>
                        <h3 className="font-medium text-white text-sm truncate">
                          {conversation.title || 'New Conversation'}
                        </h3>
                        <p className="text-xs text-gray-400 truncate mt-0.5">
                          {getConversationPreview(conversation)}
                        </p>
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-xs text-gray-500 flex items-center">
                            <Clock className="w-3 h-3 mr-1" />
                            {formatDate(conversation.lastMessageAt)}
                          </span>
                          <span className="text-xs text-gray-500">
                            {conversation.messages?.length || 0} messages
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Actions Menu */}
                  <div className="flex-shrink-0 ml-2">
                    <div className="relative">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setDropdownOpen(dropdownOpen === conversation.conversationId ? null : conversation.conversationId);
                        }}
                        className="p-1.5 text-gray-400 hover:text-white rounded opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>

                      {dropdownOpen === conversation.conversationId && (
                        <div className="absolute right-0 top-full mt-1 w-48 bg-gray-700 rounded-lg border border-gray-600 shadow-xl z-10">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingId(conversation.conversationId);
                              setEditTitle(conversation.title || '');
                              setDropdownOpen(null);
                            }}
                            className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-gray-300 hover:bg-gray-600 hover:text-white transition-colors"
                          >
                            <Edit3 className="w-4 h-4" />
                            <span>Rename</span>
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleArchiveConversation(conversation.conversationId);
                              setDropdownOpen(null);
                            }}
                            className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-gray-300 hover:bg-gray-600 hover:text-white transition-colors"
                          >
                            <Archive className="w-4 h-4" />
                            <span>Archive</span>
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteConversation(conversation.conversationId);
                              setDropdownOpen(null);
                            }}
                            className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-red-400 hover:bg-red-900/20 hover:text-red-300 transition-colors rounded-b-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                            <span>Delete</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-gray-700">
        <div className="flex items-center justify-between text-xs text-gray-400">
          <span>{filteredConversations.length} conversations</span>
          <button
            onClick={handleExportConversations}
            className="flex items-center space-x-1 hover:text-white transition-colors"
          >
            <Download className="w-3 h-3" />
            <span>Export All</span>
          </button>
        </div>
      </div>

      {/* Click outside to close dropdown */}
      {dropdownOpen && (
        <div 
          className="fixed inset-0 z-5" 
          onClick={() => setDropdownOpen(null)}
        />
      )}
    </div>
  );
};

export default ChatHistorySidebar;
