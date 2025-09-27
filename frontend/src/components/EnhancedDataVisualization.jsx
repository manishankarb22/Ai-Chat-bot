import React, { useState, useEffect, useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  ArcElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  RadialLinearScale,
  Filler
} from 'chart.js';
import {
  Bar,
  Line,
  Pie,
  Doughnut,
  Radar,
  PolarArea,
  Scatter,
  Bubble
} from 'react-chartjs-2';
// Removed Heroicons imports to fix icons issue

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  ArcElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  RadialLinearScale,
  Filler
);

const CHART_TYPES = {
  'bar': { component: Bar, icon: '📊', name: 'Bar Chart' },
  'line': { component: Line, icon: '📈', name: 'Line Chart' },
  'pie': { component: Pie, icon: '🥧', name: 'Pie Chart' },
  'doughnut': { component: Doughnut, icon: '🍩', name: 'Doughnut Chart' },
  'radar': { component: Radar, icon: '🎯', name: 'Radar Chart' },
  'polarArea': { component: PolarArea, icon: '🌸', name: 'Polar Area' },
  'scatter': { component: Scatter, icon: '💫', name: 'Scatter Plot' },
  'bubble': { component: Bubble, icon: '🫧', name: 'Bubble Chart' }
};

const COLOR_PALETTES = {
  'vibrant': ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD'],
  'professional': ['#2C3E50', '#34495E', '#7F8C8D', '#95A5A6', '#BDC3C7', '#ECF0F1'],
  'pastel': ['#FFB3BA', '#FFDFBA', '#FFFFBA', '#BAFFC9', '#BAE1FF', '#FFBAFF'],
  'neon': ['#FF073A', '#39FF14', '#00BFFF', '#FF1493', '#FFD700', '#FF4500'],
  'ocean': ['#006994', '#13315C', '#0E4B99', '#2E8B57', '#5F9EA0', '#4682B4'],
  'sunset': ['#FF4E50', '#FC913A', '#F9D71C', '#DFA612', '#3FC1C9', '#364F6B']
};

const ANIMATION_PRESETS = {
  'bounce': {
    tension: 0.4,
    animation: {
      duration: 2000,
      easing: 'easeInOutBounce'
    }
  },
  'smooth': {
    tension: 0.2,
    animation: {
      duration: 1500,
      easing: 'easeInOutQuart'
    }
  },
  'fast': {
    tension: 0.1,
    animation: {
      duration: 800,
      easing: 'easeOutQuart'
    }
  },
  'elastic': {
    tension: 0.6,
    animation: {
      duration: 2500,
      easing: 'easeInOutElastic'
    }
  }
};

// Helper function to detect data-related content
const detectDataVisualizationContent = (content) => {
  const dataKeywords = [
    'chart', 'graph', 'plot', 'data', 'statistics', 'analysis', 'visualization',
    'dataset', 'table', 'numbers', 'metrics', 'trend', 'comparison', 'bar',
    'line', 'pie', 'scatter', 'dashboard', 'report', 'analytics', 'sales',
    'revenue', 'performance', 'growth', 'distribution', 'correlation'
  ];
  
  const lowerContent = content.toLowerCase();
  return dataKeywords.some(keyword => lowerContent.includes(keyword));
};

const EnhancedDataVisualization = ({ data, isDark, className = "", autoDetect = false, content = "" }) => {
  const [chartType, setChartType] = useState('bar');
  const [colorPalette, setColorPalette] = useState('vibrant');
  const [animationPreset, setAnimationPreset] = useState('smooth');
  const [showLegend, setShowLegend] = useState(true);
  const [showTooltip, setShowTooltip] = useState(true);
  const [is3D, setIs3D] = useState(false);

  // Parse data from AI response
  const parsedData = useMemo(() => {
    try {
      if (typeof data === 'string') {
        // Try to extract JSON from markdown code blocks
        const jsonMatch = data.match(/```(?:json)?\s*(\{[\s\S]*?\})\s*```/);
        if (jsonMatch) {
          return JSON.parse(jsonMatch[1]);
        }
        
        // Try to parse as direct JSON
        return JSON.parse(data);
      }
      return data;
    } catch (error) {
      console.warn('Failed to parse chart data:', error);
      // Return sample data for demonstration
      return {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        datasets: [{
          label: 'Sample Data',
          data: [12, 19, 3, 5, 2, 3]
        }]
      };
    }
  }, [data]);

  // Generate colors based on selected palette
  const colors = useMemo(() => {
    const palette = COLOR_PALETTES[colorPalette];
    const dataLength = parsedData.datasets?.[0]?.data?.length || 6;
    const generatedColors = [];
    
    for (let i = 0; i < dataLength; i++) {
      generatedColors.push(palette[i % palette.length]);
    }
    
    return generatedColors;
  }, [parsedData, colorPalette]);

  // Enhanced chart options
  const chartOptions = useMemo(() => {
    const baseOptions = {
      responsive: true,
      maintainAspectRatio: false,
      ...ANIMATION_PRESETS[animationPreset],
      plugins: {
        legend: {
          display: showLegend,
          position: 'top',
          labels: {
            color: isDark ? '#E5E7EB' : '#374151',
            font: {
              size: 12,
              weight: 500
            }
          }
        },
        tooltip: {
          enabled: showTooltip,
          backgroundColor: isDark ? '#1F2937' : '#FFFFFF',
          titleColor: isDark ? '#F3F4F6' : '#1F2937',
          bodyColor: isDark ? '#E5E7EB' : '#4B5563',
          borderColor: isDark ? '#374151' : '#D1D5DB',
          borderWidth: 1,
          cornerRadius: 8,
          padding: 12
        }
      },
      scales: {}
    };

    // Add scales for charts that need them
    if (['bar', 'line', 'scatter', 'bubble'].includes(chartType)) {
      baseOptions.scales = {
        x: {
          ticks: {
            color: isDark ? '#9CA3AF' : '#6B7280'
          },
          grid: {
            color: isDark ? '#374151' : '#E5E7EB'
          }
        },
        y: {
          ticks: {
            color: isDark ? '#9CA3AF' : '#6B7280'
          },
          grid: {
            color: isDark ? '#374151' : '#E5E7EB'
          }
        }
      };
    }

    // Special options for radar charts
    if (chartType === 'radar') {
      baseOptions.scales = {
        r: {
          ticks: {
            color: isDark ? '#9CA3AF' : '#6B7280',
            backdropColor: 'transparent'
          },
          grid: {
            color: isDark ? '#374151' : '#E5E7EB'
          },
          angleLines: {
            color: isDark ? '#374151' : '#E5E7EB'
          }
        }
      };
    }

    return baseOptions;
  }, [chartType, animationPreset, showLegend, showTooltip, isDark]);

  // Enhanced chart data with colors and effects
  const chartData = useMemo(() => {
    const enhancedData = { ...parsedData };
    
    if (enhancedData.datasets) {
      enhancedData.datasets = enhancedData.datasets.map((dataset, index) => {
        const enhanced = { ...dataset };
        
        if (['pie', 'doughnut', 'polarArea'].includes(chartType)) {
          enhanced.backgroundColor = colors;
          enhanced.borderColor = colors.map(color => color);
          enhanced.borderWidth = 2;
        } else {
          enhanced.backgroundColor = colors[index % colors.length] + (chartType === 'bar' ? '80' : '20');
          enhanced.borderColor = colors[index % colors.length];
          enhanced.borderWidth = 2;
          enhanced.pointBackgroundColor = colors[index % colors.length];
          enhanced.pointBorderColor = '#FFFFFF';
          enhanced.pointBorderWidth = 2;
          enhanced.pointRadius = 6;
          enhanced.pointHoverRadius = 8;
        }
        
        if (chartType === 'line') {
          enhanced.fill = true;
          enhanced.tension = ANIMATION_PRESETS[animationPreset].tension;
        }
        
        return enhanced;
      });
    }
    
    return enhancedData;
  }, [parsedData, chartType, colors, animationPreset]);

  const ChartComponent = CHART_TYPES[chartType].component;

  const downloadChart = () => {
    // This would implement chart download functionality
    console.log('Download chart');
  };

  const refreshData = () => {
    // This would refresh the chart data
    console.log('Refresh chart data');
  };

  return (
    <div className={`my-3 sm:my-4 md:my-6 border overflow-hidden rounded-lg ${
      isDark 
        ? 'bg-gray-900 border-gray-700' 
        : 'bg-white border-gray-200'
    } ${className}`}>
      {/* Chart Header - Responsive */}
      <div className={`flex flex-col sm:flex-row sm:items-center sm:justify-between px-3 sm:px-4 md:px-6 py-3 sm:py-4 border-b gap-3 sm:gap-0 ${
        isDark 
          ? 'bg-gray-800 border-gray-700' 
          : 'bg-gray-50 border-gray-200'
      }`}>
        {/* Title and Description */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
          <div className="flex items-center gap-2">
            <span className="text-lg sm:text-xl">{CHART_TYPES[chartType].icon}</span>
            <h3 className={`font-semibold text-sm sm:text-base ${isDark ? 'text-gray-100' : 'text-gray-800'}`}>
              {parsedData.title || CHART_TYPES[chartType].name}
            </h3>
          </div>
          
          {parsedData.description && (
            <p className={`text-xs sm:text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'} line-clamp-2`}>
              {parsedData.description}
            </p>
          )}
        </div>
        
        {/* Controls - Responsive Layout */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3">
          {/* Mobile: Stacked selectors */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3">
            {/* Chart Type Selector */}
            <select
              value={chartType}
              onChange={(e) => setChartType(e.target.value)}
              className={`px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border rounded-lg transition-colors min-w-0 ${
                isDark 
                  ? 'bg-gray-700 border-gray-600 text-white' 
                  : 'bg-white border-gray-300 text-gray-900'
              } focus:outline-none focus:ring-2 focus:ring-blue-500`}
            >
              {Object.entries(CHART_TYPES).map(([key, type]) => (
                <option key={key} value={key}>
                  {type.icon} {type.name}
                </option>
              ))}
            </select>
            
            {/* Color Palette Selector */}
            <select
              value={colorPalette}
              onChange={(e) => setColorPalette(e.target.value)}
              className={`px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border rounded-lg transition-colors min-w-0 ${
                isDark 
                  ? 'bg-gray-700 border-gray-600 text-white' 
                  : 'bg-white border-gray-300 text-gray-900'
              } focus:outline-none focus:ring-2 focus:ring-blue-500`}
            >
              {Object.keys(COLOR_PALETTES).map((palette) => (
                <option key={palette} value={palette}>
                  🎨 {palette.charAt(0).toUpperCase() + palette.slice(1)}
                </option>
              ))}
            </select>
            
            {/* Animation Preset - Hidden on mobile */}
            <select
              value={animationPreset}
              onChange={(e) => setAnimationPreset(e.target.value)}
              className={`hidden sm:block px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border rounded-lg transition-colors min-w-0 ${
                isDark 
                  ? 'bg-gray-700 border-gray-600 text-white' 
                  : 'bg-white border-gray-300 text-gray-900'
              } focus:outline-none focus:ring-2 focus:ring-blue-500`}
            >
              {Object.keys(ANIMATION_PRESETS).map((preset) => (
                <option key={preset} value={preset}>
                  ✨ {preset.charAt(0).toUpperCase() + preset.slice(1)}
                </option>
              ))}
            </select>
          </div>
          
          {/* Action Buttons */}
          <div className="flex gap-1 sm:gap-2 justify-end sm:justify-start">
            <button
              onClick={refreshData}
              className={`p-1.5 sm:p-2 rounded-lg transition-colors ${
                isDark 
                  ? 'bg-gray-700 hover:bg-gray-600 text-gray-300' 
                  : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
              }`}
              title="Refresh Data"
            >
              <span className="text-sm">🔄</span>
            </button>
            
            <button
              onClick={downloadChart}
              className={`p-1.5 sm:p-2 rounded-lg transition-colors ${
                isDark 
                  ? 'bg-gray-700 hover:bg-gray-600 text-gray-300' 
                  : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
              }`}
              title="Download Chart"
            >
              <span className="text-sm">⬇️</span>
            </button>
          </div>
        </div>
      </div>
      
      {/* Chart Display - Responsive height */}
      <div className="p-3 sm:p-4 md:p-6">
        <div style={{ 
          position: 'relative', 
          height: window.innerWidth < 640 ? '250px' : window.innerWidth < 1024 ? '300px' : '400px',
          width: '100%' 
        }}>
          <ChartComponent
            data={chartData}
            options={{
              ...chartOptions,
              plugins: {
                ...chartOptions.plugins,
                legend: {
                  ...chartOptions.plugins.legend,
                  labels: {
                    ...chartOptions.plugins.legend.labels,
                    font: {
                      ...chartOptions.plugins.legend.labels.font,
                      size: window.innerWidth < 640 ? 10 : 12
                    }
                  }
                }
              }
            }}
          />
        </div>
      </div>
      
      {/* Chart Footer with Stats - Responsive */}
      <div className={`px-3 sm:px-4 md:px-6 py-3 sm:py-4 border-t ${
        isDark 
          ? 'bg-gray-800 border-gray-700' 
          : 'bg-gray-50 border-gray-200'
      }`}>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
          <div className="flex flex-wrap items-center gap-3 sm:gap-6">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={showLegend}
                onChange={(e) => setShowLegend(e.target.checked)}
                className="rounded focus:ring-2 focus:ring-blue-500 w-3 h-3 sm:w-4 sm:h-4"
              />
              <span className={`text-xs sm:text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                Show Legend
              </span>
            </div>
            
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={showTooltip}
                onChange={(e) => setShowTooltip(e.target.checked)}
                className="rounded focus:ring-2 focus:ring-blue-500 w-3 h-3 sm:w-4 sm:h-4"
              />
              <span className={`text-xs sm:text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                Show Tooltips
              </span>
            </div>
            
            {/* Mobile Animation Preset */}
            <select
              value={animationPreset}
              onChange={(e) => setAnimationPreset(e.target.value)}
              className={`sm:hidden px-2 py-1 text-xs border rounded transition-colors ${
                isDark 
                  ? 'bg-gray-700 border-gray-600 text-white' 
                  : 'bg-white border-gray-300 text-gray-900'
              } focus:outline-none`}
            >
              {Object.keys(ANIMATION_PRESETS).map((preset) => (
                <option key={preset} value={preset}>
                  ✨ {preset.charAt(0).toUpperCase() + preset.slice(1)}
                </option>
              ))}
            </select>
          </div>
          
          <div className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'} text-center sm:text-right`}>
            {parsedData.datasets?.length || 1} dataset(s) • {parsedData.labels?.length || 0} data points
          </div>
        </div>
      </div>
    </div>
  );
};

export default EnhancedDataVisualization;
