import React, { useState } from 'react';
import { X, Settings, Bot, Brain, Zap, Heart, Briefcase } from 'lucide-react';

const BotSettings = ({ isOpen, onClose, onSave, currentSettings = {} }) => {
  const [settings, setSettings] = useState({
    personality: currentSettings.personality || 'balanced',
    responseStyle: currentSettings.responseStyle || 'detailed',
    temperature: currentSettings.temperature || 0.7,
    systemPrompt: currentSettings.systemPrompt || '',
    ...currentSettings
  });

  const personalities = [
    {
      id: 'balanced',
      name: 'Balanced',
      icon: Bot,
      description: 'Helpful and professional with a friendly approach',
      color: 'text-blue-400'
    },
    {
      id: 'creative',
      name: 'Creative',
      icon: Heart,
      description: 'Imaginative and expressive, great for brainstorming',
      color: 'text-purple-400'
    },
    {
      id: 'analytical',
      name: 'Analytical',
      icon: Brain,
      description: 'Logical and methodical, focused on facts and data',
      color: 'text-green-400'
    },
    {
      id: 'energetic',
      name: 'Energetic',
      icon: Zap,
      description: 'Enthusiastic and motivating, full of energy',
      color: 'text-yellow-400'
    },
    {
      id: 'professional',
      name: 'Professional',
      icon: Briefcase,
      description: 'Formal and business-oriented communication style',
      color: 'text-gray-400'
    }
  ];

  const responseStyles = [
    {
      id: 'concise',
      name: 'Concise',
      description: 'Brief and to-the-point responses'
    },
    {
      id: 'detailed',
      name: 'Detailed',
      description: 'Comprehensive explanations and examples'
    },
    {
      id: 'conversational',
      name: 'Conversational',
      description: 'Natural, flowing dialogue style'
    }
  ];

  const handleSave = () => {
    onSave(settings);
    onClose();
  };

  const handleReset = () => {
    setSettings({
      personality: 'balanced',
      responseStyle: 'detailed',
      temperature: 0.7,
      systemPrompt: ''
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700">
          <div className="flex items-center space-x-3">
            <Settings className="w-6 h-6 text-nvidia-green" />
            <h2 className="text-xl font-bold text-white">Bot Customization</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Personality Selection */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-4">Personality</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {personalities.map((personality) => {
                const Icon = personality.icon;
                return (
                  <button
                    key={personality.id}
                    onClick={() => setSettings(prev => ({ ...prev, personality: personality.id }))}
                    className={`p-4 rounded-lg border-2 transition-all text-left ${
                      settings.personality === personality.id
                        ? 'border-nvidia-green bg-nvidia-green/10'
                        : 'border-gray-600 hover:border-gray-500'
                    }`}
                  >
                    <div className="flex items-center space-x-3 mb-2">
                      <Icon className={`w-5 h-5 ${personality.color}`} />
                      <span className="font-medium text-white">{personality.name}</span>
                    </div>
                    <p className="text-sm text-gray-400">{personality.description}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Response Style */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-4">Response Style</h3>
            <div className="space-y-2">
              {responseStyles.map((style) => (
                <label
                  key={style.id}
                  className={`flex items-center p-3 rounded-lg cursor-pointer transition-colors ${
                    settings.responseStyle === style.id
                      ? 'bg-nvidia-green/10 border border-nvidia-green'
                      : 'bg-gray-700/50 hover:bg-gray-700'
                  }`}
                >
                  <input
                    type="radio"
                    name="responseStyle"
                    value={style.id}
                    checked={settings.responseStyle === style.id}
                    onChange={(e) => setSettings(prev => ({ ...prev, responseStyle: e.target.value }))}
                    className="sr-only"
                  />
                  <div className="flex-1">
                    <div className="font-medium text-white">{style.name}</div>
                    <div className="text-sm text-gray-400">{style.description}</div>
                  </div>
                  <div className={`w-4 h-4 rounded-full border-2 ${
                    settings.responseStyle === style.id
                      ? 'border-nvidia-green bg-nvidia-green'
                      : 'border-gray-400'
                  }`}>
                    {settings.responseStyle === style.id && (
                      <div className="w-2 h-2 bg-white rounded-full mx-auto mt-0.5"></div>
                    )}
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Temperature Slider */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-4">Creativity Level</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm text-gray-400">
                <span>Conservative</span>
                <span>Balanced</span>
                <span>Creative</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={settings.temperature}
                onChange={(e) => setSettings(prev => ({ ...prev, temperature: parseFloat(e.target.value) }))}
                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
              />
              <div className="text-center text-white">
                Temperature: {settings.temperature}
              </div>
            </div>
          </div>

          {/* Custom System Prompt */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-4">Custom Instructions (Optional)</h3>
            <textarea
              value={settings.systemPrompt}
              onChange={(e) => setSettings(prev => ({ ...prev, systemPrompt: e.target.value }))}
              placeholder="Add specific instructions for how the AI should behave or respond..."
              className="w-full h-32 bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-nvidia-green focus:border-transparent resize-none"
            />
            <p className="text-xs text-gray-400 mt-2">
              These instructions will be applied to all conversations. Keep it concise and specific.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-gray-700">
          <button
            onClick={handleReset}
            className="px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors"
          >
            Reset to Defaults
          </button>
          <div className="flex space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm text-gray-300 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-6 py-2 bg-nvidia-green hover:bg-green-600 text-white rounded-lg transition-colors font-medium"
            >
              Save Settings
            </button>
          </div>
        </div>
      </div>

      <style jsx>{`
        .slider::-webkit-slider-thumb {
          appearance: none;
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: #76b900;
          cursor: pointer;
        }
        .slider::-moz-range-thumb {
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: #76b900;
          cursor: pointer;
          border: none;
        }
      `}</style>
    </div>
  );
};

export default BotSettings;
