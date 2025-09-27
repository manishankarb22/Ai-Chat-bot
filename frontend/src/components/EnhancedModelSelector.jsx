import React, { useState, useEffect, useMemo } from 'react';
import { ChevronDown, Search, Eye, Code, Brain, Zap, Filter, X } from 'lucide-react';
import { COMPREHENSIVE_MODELS, getModelsByCategory, getModelsByProvider, getMultimodalModels } from '../data/comprehensiveModels';

const EnhancedModelSelector = ({ 
  selectedModel, 
  onModelSelect, 
  disabled = false,
  showVisionOnly = false,
  className = ""
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedProvider, setSelectedProvider] = useState('all');
  const [showMultimodalOnly, setShowMultimodalOnly] = useState(showVisionOnly);

  // Get unique categories and providers
  const categories = useMemo(() => {
    const cats = [...new Set(COMPREHENSIVE_MODELS.map(model => model.category))];
    return cats.sort();
  }, []);

  const providers = useMemo(() => {
    const provs = [...new Set(COMPREHENSIVE_MODELS.map(model => model.provider))];
    return provs.sort();
  }, []);

  // Filter models based on current filters
  const filteredModels = useMemo(() => {
    let models = COMPREHENSIVE_MODELS;

    // Filter by search term
    if (searchTerm) {
      models = models.filter(model => 
        model.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        model.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        model.provider.toLowerCase().includes(searchTerm.toLowerCase()) ||
        model.features.some(feature => feature.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Filter by category
    if (selectedCategory !== 'all') {
      models = models.filter(model => model.category === selectedCategory);
    }

    // Filter by provider
    if (selectedProvider !== 'all') {
      models = models.filter(model => model.provider === selectedProvider);
    }

    // Filter by multimodal capability
    if (showMultimodalOnly) {
      models = models.filter(model => model.isMultimodal);
    }

    return models;
  }, [searchTerm, selectedCategory, selectedProvider, showMultimodalOnly]);

  // Get selected model info
  const selectedModelInfo = useMemo(() => {
    return COMPREHENSIVE_MODELS.find(model => model.id === selectedModel) || null;
  }, [selectedModel]);

  // Clear all filters
  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('all');
    setSelectedProvider('all');
    setShowMultimodalOnly(showVisionOnly);
  };

  // Get category icon
  const getCategoryIcon = (category) => {
    switch (category) {
      case 'Vision':
        return <Eye className="w-4 h-4" />;
      case 'Code':
        return <Code className="w-4 h-4" />;
      case 'Reasoning':
        return <Brain className="w-4 h-4" />;
      default:
        return <Zap className="w-4 h-4" />;
    }
  };

  // Get size badge color
  const getSizeBadgeColor = (size) => {
    if (['2B', '7B', '8B', '9B', 'Mini', 'Small'].includes(size)) {
      return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
    }
    if (['14B', '17B', '27B', '32B', 'Medium'].includes(size)) {
      return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
    }
    return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
  };

  const hasActiveFilters = searchTerm || selectedCategory !== 'all' || selectedProvider !== 'all' || (showMultimodalOnly && !showVisionOnly);

  return (
    <div className={`relative ${className}`}>
      {/* Model Selector Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        disabled={disabled}
        className={`
          w-full flex items-center justify-between p-3 border border-gray-300 dark:border-gray-600 
          rounded-lg bg-white dark:bg-gray-700 text-left transition-all duration-200
          ${disabled 
            ? 'opacity-50 cursor-not-allowed' 
            : 'hover:border-gray-400 dark:hover:border-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent'
          }
        `}
      >
        <div className="flex items-center space-x-3 flex-1 min-w-0">
          {selectedModelInfo && (
            <div className="flex items-center space-x-2 flex-shrink-0">
              {getCategoryIcon(selectedModelInfo.category)}
              {selectedModelInfo.isMultimodal && (
                <div className="w-2 h-2 bg-blue-500 rounded-full" title="Multimodal" />
              )}
            </div>
          )}
          <div className="flex-1 min-w-0">
            <div className="font-medium text-gray-900 dark:text-white truncate">
              {selectedModelInfo?.name || 'Select Model'}
            </div>
            {selectedModelInfo && (
              <div className="flex items-center space-x-2 mt-1">
                <span className={`px-2 py-0.5 text-xs font-medium rounded ${getSizeBadgeColor(selectedModelInfo.size)}`}>
                  {selectedModelInfo.size}
                </span>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {selectedModelInfo.provider}
                </span>
              </div>
            )}
          </div>
        </div>
        <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-xl z-50 max-h-96 flex flex-col">
          {/* Search and Filters */}
          <div className="p-4 border-b border-gray-200 dark:border-gray-700 space-y-3">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search models..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Filter Controls */}
            <div className="flex flex-wrap gap-2">
              {/* Category Filter */}
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="text-xs px-2 py-1 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                <option value="all">All Categories</option>
                {categories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>

              {/* Provider Filter */}
              <select
                value={selectedProvider}
                onChange={(e) => setSelectedProvider(e.target.value)}
                className="text-xs px-2 py-1 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                <option value="all">All Providers</option>
                {providers.map(provider => (
                  <option key={provider} value={provider}>{provider}</option>
                ))}
              </select>

              {/* Multimodal Filter */}
              {!showVisionOnly && (
                <button
                  onClick={() => setShowMultimodalOnly(!showMultimodalOnly)}
                  className={`
                    text-xs px-2 py-1 border rounded transition-colors flex items-center space-x-1
                    ${showMultimodalOnly
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                      : 'border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                    }
                  `}
                >
                  <Eye className="w-3 h-3" />
                  <span>Vision</span>
                </button>
              )}

              {/* Clear Filters */}
              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="text-xs px-2 py-1 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded flex items-center space-x-1"
                >
                  <X className="w-3 h-3" />
                  <span>Clear</span>
                </button>
              )}
            </div>

            {/* Results Count */}
            <div className="text-xs text-gray-500 dark:text-gray-400">
              {filteredModels.length} model{filteredModels.length !== 1 ? 's' : ''} found
            </div>
          </div>

          {/* Model List */}
          <div className="flex-1 overflow-y-auto">
            {filteredModels.length > 0 ? (
              filteredModels.map((model) => (
                <button
                  key={model.id}
                  onClick={() => {
                    onModelSelect(model.id);
                    setIsOpen(false);
                  }}
                  className={`
                    w-full p-3 text-left hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors
                    ${selectedModel === model.id ? 'bg-blue-50 dark:bg-blue-900/30' : ''}
                  `}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3 flex-1 min-w-0">
                      <div className="flex items-center space-x-1 flex-shrink-0 mt-0.5">
                        {getCategoryIcon(model.category)}
                        {model.isMultimodal && (
                          <div className="w-2 h-2 bg-blue-500 rounded-full" title="Multimodal" />
                        )}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-gray-900 dark:text-white truncate">
                          {model.name}
                        </div>
                        <div className="text-sm text-gray-600 dark:text-gray-300 line-clamp-2 mt-1">
                          {model.description}
                        </div>
                        
                        {/* Features */}
                        <div className="flex flex-wrap gap-1 mt-2">
                          {model.features.slice(0, 3).map((feature, index) => (
                            <span
                              key={index}
                              className="px-1.5 py-0.5 text-xs bg-gray-100 dark:bg-gray-600 text-gray-700 dark:text-gray-300 rounded"
                            >
                              {feature}
                            </span>
                          ))}
                          {model.features.length > 3 && (
                            <span className="px-1.5 py-0.5 text-xs text-gray-500 dark:text-gray-400">
                              +{model.features.length - 3} more
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    {/* Size and Provider */}
                    <div className="flex flex-col items-end space-y-1 flex-shrink-0 ml-3">
                      <span className={`px-2 py-0.5 text-xs font-medium rounded ${getSizeBadgeColor(model.size)}`}>
                        {model.size}
                      </span>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {model.provider}
                      </span>
                    </div>
                  </div>
                </button>
              ))
            ) : (
              <div className="p-6 text-center text-gray-500 dark:text-gray-400">
                <Filter className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p>No models found matching your criteria</p>
                <button
                  onClick={clearFilters}
                  className="text-blue-600 dark:text-blue-400 hover:underline text-sm mt-2"
                >
                  Clear filters
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default EnhancedModelSelector;
