import React, { useState, useRef } from 'react';
import {
  User,
  Camera,
  Settings,
  Bell,
  Shield,
  Palette,
  MessageSquare,
  Bot,
  Save,
  Edit3,
  ArrowLeft,
  Upload,
  X,
  Check,
  Mail,
  Calendar,
  Activity,
  BarChart3,
  Trash2
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const ProfilePage = ({ onBack }) => {
  const { user, updateProfile } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [isEditing, setIsEditing] = useState(false);
  const [profileData, setProfileData] = useState({
    username: user?.username || '',
    email: user?.email || '',
    bio: user?.bio || '',
    avatar: user?.avatar || null
  });
  const [preferences, setPreferences] = useState({
    defaultMode: 'general',
    defaultModel: 'meta/llama-3.1-8b-instruct',
    theme: 'dark',
    notifications: true,
    autoSave: true,
    streamingResponse: true
  });
  const [stats] = useState({
    totalChats: 47,
    messagesExchanged: 1204,
    favoriteMode: 'General Chat',
    joinedDate: '2024-01-15',
    lastActive: 'Today'
  });

  const fileInputRef = useRef(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const handleAvatarUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      setUploadingAvatar(true);
      const reader = new FileReader();
      reader.onload = (e) => {
        setProfileData(prev => ({
          ...prev,
          avatar: e.target.result
        }));
        setUploadingAvatar(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProfile = async () => {
    try {
      await updateProfile(profileData);
      setIsEditing(false);
      // Could add toast notification here
    } catch (error) {
      console.error('Failed to update profile:', error);
    }
  };

  const tabs = [
    { id: 'profile', name: 'Profile', icon: User },
    { id: 'preferences', name: 'Preferences', icon: Settings },
    { id: 'stats', name: 'Statistics', icon: BarChart3 },
    { id: 'notifications', name: 'Notifications', icon: Bell }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-nvidia-dark via-gray-900 to-black">
      {/* Header */}
      <div className="bg-gray-800/50 backdrop-blur-sm border-b border-gray-700">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={onBack}
                className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-white">Profile Settings</h1>
                <p className="text-gray-400">Manage your account and preferences</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-nvidia-green rounded-lg">
                <Bot className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar Navigation */}
          <div className="lg:col-span-1">
            <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700 p-4">
              <nav className="space-y-2">
                {tabs.map(tab => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full flex items-center space-x-3 p-3 rounded-lg text-left transition-colors ${
                        activeTab === tab.id
                          ? 'bg-nvidia-green text-white'
                          : 'text-gray-300 hover:bg-gray-700'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span>{tab.name}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700 p-6">
              {activeTab === 'profile' && (
                <ProfileTab
                  profileData={profileData}
                  setProfileData={setProfileData}
                  isEditing={isEditing}
                  setIsEditing={setIsEditing}
                  handleSaveProfile={handleSaveProfile}
                  handleAvatarUpload={handleAvatarUpload}
                  fileInputRef={fileInputRef}
                  uploadingAvatar={uploadingAvatar}
                />
              )}

              {activeTab === 'preferences' && (
                <PreferencesTab
                  preferences={preferences}
                  setPreferences={setPreferences}
                />
              )}

              {activeTab === 'stats' && (
                <StatsTab stats={stats} />
              )}

              {activeTab === 'notifications' && (
                <NotificationsTab />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Profile Tab Component
const ProfileTab = ({ 
  profileData, 
  setProfileData, 
  isEditing, 
  setIsEditing, 
  handleSaveProfile,
  handleAvatarUpload,
  fileInputRef,
  uploadingAvatar
}) => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-white">Profile Information</h2>
        {!isEditing ? (
          <button
            onClick={() => setIsEditing(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-nvidia-green hover:bg-green-600 text-white rounded-lg transition-colors"
          >
            <Edit3 className="w-4 h-4" />
            <span>Edit Profile</span>
          </button>
        ) : (
          <div className="flex space-x-2">
            <button
              onClick={() => setIsEditing(false)}
              className="px-4 py-2 border border-gray-600 text-gray-300 hover:text-white hover:border-gray-500 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveProfile}
              className="flex items-center space-x-2 px-4 py-2 bg-nvidia-green hover:bg-green-600 text-white rounded-lg transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>Save Changes</span>
            </button>
          </div>
        )}
      </div>

      {/* Avatar Section */}
      <div className="flex items-center space-x-6">
        <div className="relative">
          <div className="w-24 h-24 bg-gray-700 rounded-full flex items-center justify-center overflow-hidden">
            {profileData.avatar ? (
              <img 
                src={profileData.avatar} 
                alt="Avatar" 
                className="w-full h-full object-cover"
              />
            ) : (
              <User className="w-12 h-12 text-gray-400" />
            )}
          </div>
          {isEditing && (
            <>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingAvatar}
                className="absolute -bottom-2 -right-2 p-2 bg-nvidia-green hover:bg-green-600 text-white rounded-full transition-colors disabled:opacity-50"
              >
                {uploadingAvatar ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Camera className="w-4 h-4" />
                )}
              </button>
            </>
          )}
        </div>
        <div>
          <h3 className="text-lg font-medium text-white">{profileData.username}</h3>
          <p className="text-gray-400">{profileData.email}</p>
          <p className="text-sm text-nvidia-green">Active User</p>
        </div>
      </div>

      {/* Form Fields */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Username
          </label>
          <input
            type="text"
            value={profileData.username}
            onChange={(e) => setProfileData(prev => ({ ...prev, username: e.target.value }))}
            disabled={!isEditing}
            className={`w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-nvidia-green focus:border-transparent ${
              !isEditing ? 'opacity-60 cursor-not-allowed' : ''
            }`}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Email
          </label>
          <input
            type="email"
            value={profileData.email}
            onChange={(e) => setProfileData(prev => ({ ...prev, email: e.target.value }))}
            disabled={!isEditing}
            className={`w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-nvidia-green focus:border-transparent ${
              !isEditing ? 'opacity-60 cursor-not-allowed' : ''
            }`}
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Bio
          </label>
          <textarea
            value={profileData.bio}
            onChange={(e) => setProfileData(prev => ({ ...prev, bio: e.target.value }))}
            disabled={!isEditing}
            rows={3}
            placeholder="Tell us about yourself..."
            className={`w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-nvidia-green focus:border-transparent ${
              !isEditing ? 'opacity-60 cursor-not-allowed' : ''
            }`}
          />
        </div>
      </div>
    </div>
  );
};

// Preferences Tab Component
const PreferencesTab = ({ preferences, setPreferences }) => {
  const modeOptions = [
    { value: 'general', label: 'General Chat' },
    { value: 'reasoning', label: 'Reasoning' },
    { value: 'code', label: 'Code Generation' },
    { value: 'visualization', label: 'Data Visualization' },
    { value: 'vision', label: 'Vision Analysis' }
  ];

  const modelOptions = [
    { value: 'meta/llama-3.1-8b-instruct', label: 'Llama-3.1-8B-Instruct' },
    { value: 'meta/llama-3.1-70b-instruct', label: 'Llama-3.1-70B-Instruct' },
    { value: 'deepseek-ai/deepseek-r1-0528', label: 'DeepSeek R1' },
    { value: 'nvidia/llama-3.1-nemotron-70b-instruct', label: 'Nemotron 70B Instruct' }
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-white">Chat Preferences</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Default Chat Mode
          </label>
          <select
            value={preferences.defaultMode}
            onChange={(e) => setPreferences(prev => ({ ...prev, defaultMode: e.target.value }))}
            className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-nvidia-green focus:border-transparent"
          >
            {modeOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Default AI Model
          </label>
          <select
            value={preferences.defaultModel}
            onChange={(e) => setPreferences(prev => ({ ...prev, defaultModel: e.target.value }))}
            className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-nvidia-green focus:border-transparent"
          >
            {modelOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-medium text-white">Interface Settings</h3>
        
        <div className="space-y-3">
          <label className="flex items-center space-x-3">
            <input
              type="checkbox"
              checked={preferences.notifications}
              onChange={(e) => setPreferences(prev => ({ ...prev, notifications: e.target.checked }))}
              className="w-4 h-4 text-nvidia-green bg-gray-700 border-gray-600 rounded focus:ring-nvidia-green focus:ring-2"
            />
            <span className="text-gray-300">Enable notifications</span>
          </label>

          <label className="flex items-center space-x-3">
            <input
              type="checkbox"
              checked={preferences.autoSave}
              onChange={(e) => setPreferences(prev => ({ ...prev, autoSave: e.target.checked }))}
              className="w-4 h-4 text-nvidia-green bg-gray-700 border-gray-600 rounded focus:ring-nvidia-green focus:ring-2"
            />
            <span className="text-gray-300">Auto-save conversations</span>
          </label>

          <label className="flex items-center space-x-3">
            <input
              type="checkbox"
              checked={preferences.streamingResponse}
              onChange={(e) => setPreferences(prev => ({ ...prev, streamingResponse: e.target.checked }))}
              className="w-4 h-4 text-nvidia-green bg-gray-700 border-gray-600 rounded focus:ring-nvidia-green focus:ring-2"
            />
            <span className="text-gray-300">Streaming responses (real-time)</span>
          </label>
        </div>
      </div>

      <div className="pt-4 border-t border-gray-700">
        <button className="px-4 py-2 bg-nvidia-green hover:bg-green-600 text-white rounded-lg transition-colors">
          Save Preferences
        </button>
      </div>
    </div>
  );
};

// Statistics Tab Component
const StatsTab = ({ stats }) => {
  const statCards = [
    { label: 'Total Conversations', value: stats.totalChats, icon: MessageSquare, color: 'text-blue-400' },
    { label: 'Messages Exchanged', value: stats.messagesExchanged, icon: Activity, color: 'text-green-400' },
    { label: 'Favorite Mode', value: stats.favoriteMode, icon: Bot, color: 'text-purple-400' },
    { label: 'Member Since', value: new Date(stats.joinedDate).toLocaleDateString(), icon: Calendar, color: 'text-orange-400' }
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-white">Usage Statistics</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="bg-gray-700/50 rounded-lg p-4 border border-gray-600">
              <div className="flex items-center space-x-3">
                <div className={`p-2 rounded-lg bg-gray-600`}>
                  <Icon className={`w-5 h-5 ${stat.color}`} />
                </div>
                <div>
                  <p className="text-sm text-gray-400">{stat.label}</p>
                  <p className="text-lg font-semibold text-white">{stat.value}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-gray-700/50 rounded-lg p-4 border border-gray-600">
        <h3 className="text-lg font-medium text-white mb-4">Activity Overview</h3>
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-gray-300">General Chat Usage</span>
            <div className="flex items-center space-x-2">
              <div className="w-32 bg-gray-600 rounded-full h-2">
                <div className="bg-nvidia-green h-2 rounded-full" style={{width: '75%'}}></div>
              </div>
              <span className="text-sm text-gray-400">75%</span>
            </div>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-300">Code Generation</span>
            <div className="flex items-center space-x-2">
              <div className="w-32 bg-gray-600 rounded-full h-2">
                <div className="bg-nvidia-green h-2 rounded-full" style={{width: '45%'}}></div>
              </div>
              <span className="text-sm text-gray-400">45%</span>
            </div>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-300">Reasoning Mode</span>
            <div className="flex items-center space-x-2">
              <div className="w-32 bg-gray-600 rounded-full h-2">
                <div className="bg-nvidia-green h-2 rounded-full" style={{width: '30%'}}></div>
              </div>
              <span className="text-sm text-gray-400">30%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Notifications Tab Component
const NotificationsTab = () => {
  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-white">Notification Settings</h2>
      
      <div className="space-y-4">
        <div className="bg-gray-700/50 rounded-lg p-4 border border-gray-600">
          <h3 className="font-medium text-white mb-3">Email Notifications</h3>
          <div className="space-y-2">
            <label className="flex items-center space-x-3">
              <input type="checkbox" defaultChecked className="w-4 h-4 text-nvidia-green bg-gray-700 border-gray-600 rounded focus:ring-nvidia-green focus:ring-2" />
              <span className="text-gray-300">New feature announcements</span>
            </label>
            <label className="flex items-center space-x-3">
              <input type="checkbox" className="w-4 h-4 text-nvidia-green bg-gray-700 border-gray-600 rounded focus:ring-nvidia-green focus:ring-2" />
              <span className="text-gray-300">Weekly usage summary</span>
            </label>
          </div>
        </div>

        <div className="bg-gray-700/50 rounded-lg p-4 border border-gray-600">
          <h3 className="font-medium text-white mb-3">In-App Notifications</h3>
          <div className="space-y-2">
            <label className="flex items-center space-x-3">
              <input type="checkbox" defaultChecked className="w-4 h-4 text-nvidia-green bg-gray-700 border-gray-600 rounded focus:ring-nvidia-green focus:ring-2" />
              <span className="text-gray-300">New model availability</span>
            </label>
            <label className="flex items-center space-x-3">
              <input type="checkbox" defaultChecked className="w-4 h-4 text-nvidia-green bg-gray-700 border-gray-600 rounded focus:ring-nvidia-green focus:ring-2" />
              <span className="text-gray-300">System maintenance alerts</span>
            </label>
          </div>
        </div>
      </div>

      <button className="px-4 py-2 bg-nvidia-green hover:bg-green-600 text-white rounded-lg transition-colors">
        Save Notification Settings
      </button>
    </div>
  );
};

export default ProfilePage;
