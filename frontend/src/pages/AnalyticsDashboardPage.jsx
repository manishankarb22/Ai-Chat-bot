import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import RealTimeDataVisualization from '../components/RealTimeDataVisualization';
import analyticsService from '../services/analyticsService';

// Dashboard widgets
const MetricCard = ({ title, value, subtitle, icon, color = 'blue', trend, loading = false }) => {
  const { isDark } = useTheme();
  
  const colorClasses = {
    blue: 'text-blue-600 bg-blue-50 dark:bg-blue-900/20',
    green: 'text-green-600 bg-green-50 dark:bg-green-900/20',
    purple: 'text-purple-600 bg-purple-50 dark:bg-purple-900/20',
    orange: 'text-orange-600 bg-orange-50 dark:bg-orange-900/20',
    red: 'text-red-600 bg-red-50 dark:bg-red-900/20',
    indigo: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-900/20'
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`p-6 rounded-xl border transition-all duration-300 hover:shadow-lg ${
        isDark 
          ? 'bg-gray-800 border-gray-700 hover:border-gray-600' 
          : 'bg-white border-gray-200 hover:border-gray-300'
      }`}
    >
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <div className={`p-2 rounded-lg ${colorClasses[color]}`}>
              <span className="text-lg">{icon}</span>
            </div>
            <div>
              <p className={`text-sm font-medium ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                {title}
              </p>
              {loading ? (
                <div className={`h-8 w-20 rounded animate-pulse ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`} />
              ) : (
                <p className={`text-2xl font-bold ${
                  color === 'blue' ? 'text-blue-600' :
                  color === 'green' ? 'text-green-600' :
                  color === 'purple' ? 'text-purple-600' :
                  color === 'orange' ? 'text-orange-600' :
                  color === 'red' ? 'text-red-600' :
                  color === 'indigo' ? 'text-indigo-600' :
                  isDark ? 'text-gray-100' : 'text-gray-900'
                }`}>
                  {value}
                </p>
              )}
            </div>
          </div>
          
          {subtitle && (
            <p className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
              {subtitle}
            </p>
          )}
          
          {trend && (
            <div className={`flex items-center gap-1 mt-2 text-xs ${
              trend.direction === 'up' ? 'text-green-600' :
              trend.direction === 'down' ? 'text-red-600' :
              'text-gray-500'
            }`}>
              <span>{trend.direction === 'up' ? '↗' : trend.direction === 'down' ? '↘' : '→'}</span>
              <span>{trend.value}</span>
              <span className={isDark ? 'text-gray-400' : 'text-gray-500'}>
                vs {trend.period}
              </span>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

const InsightCard = ({ insight, onDismiss }) => {
  const { isDark } = useTheme();
  
  const typeColors = {
    warning: 'border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-900/20',
    info: 'border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-900/20',
    tip: 'border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-900/20',
    error: 'border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20'
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className={`p-4 rounded-lg border ${typeColors[insight.type] || typeColors.info}`}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-3">
          <span className="text-xl">{insight.icon}</span>
          <div>
            <h4 className={`font-medium text-sm mb-1 ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
              {insight.title}
            </h4>
            <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
              {insight.message}
            </p>
          </div>
        </div>
        {onDismiss && (
          <button
            onClick={() => onDismiss(insight)}
            className={`text-sm hover:bg-gray-200 dark:hover:bg-gray-700 rounded p-1 transition-colors ${
              isDark ? 'text-gray-400 hover:text-gray-200' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            ×
          </button>
        )}
      </div>
    </motion.div>
  );
};

const BudgetMonitor = ({ analytics, onSetBudget }) => {
  const { isDark } = useTheme();
  const [budget, setBudget] = useState(() => {
    return parseFloat(localStorage.getItem('monthlyBudget') || '50');
  });
  const [showBudgetInput, setShowBudgetInput] = useState(false);
  const [tempBudget, setTempBudget] = useState(budget);

  const projectedCost = analytics?.costAnalysis?.projectedMonthlyCost || 0;
  const currentCost = analytics?.stats?.totalCost || 0;
  const budgetUsed = (projectedCost / budget) * 100;

  const saveBudget = () => {
    setBudget(tempBudget);
    localStorage.setItem('monthlyBudget', tempBudget.toString());
    setShowBudgetInput(false);
    if (onSetBudget) onSetBudget(tempBudget);
  };

  const getBudgetStatus = () => {
    if (budgetUsed > 100) return { color: 'red', status: 'Over Budget', icon: '🚨' };
    if (budgetUsed > 80) return { color: 'orange', status: 'High Usage', icon: '⚠️' };
    if (budgetUsed > 60) return { color: 'yellow', status: 'Moderate', icon: '⚡' };
    return { color: 'green', status: 'On Track', icon: '✅' };
  };

  const status = getBudgetStatus();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`p-6 rounded-xl border ${
        isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
      }`}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
          💰 Budget Monitor
        </h3>
        <button
          onClick={() => setShowBudgetInput(true)}
          className={`text-xs px-3 py-1 rounded-full border transition-colors ${
            isDark 
              ? 'border-gray-600 text-gray-400 hover:text-gray-200 hover:border-gray-500' 
              : 'border-gray-300 text-gray-600 hover:text-gray-800 hover:border-gray-400'
          }`}
        >
          Set Budget
        </button>
      </div>

      {showBudgetInput ? (
        <div className="mb-4">
          <div className="flex items-center gap-2">
            <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>$</span>
            <input
              type="number"
              value={tempBudget}
              onChange={(e) => setTempBudget(parseFloat(e.target.value) || 0)}
              className={`flex-1 px-3 py-2 text-sm border rounded focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                isDark 
                  ? 'bg-gray-700 border-gray-600 text-white' 
                  : 'bg-white border-gray-300 text-gray-900'
              }`}
              placeholder="Monthly budget"
            />
            <button
              onClick={saveBudget}
              className="px-3 py-2 text-xs bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
            >
              Save
            </button>
            <button
              onClick={() => setShowBudgetInput(false)}
              className={`px-3 py-2 text-xs border rounded transition-colors ${
                isDark 
                  ? 'border-gray-600 text-gray-400 hover:bg-gray-700' 
                  : 'border-gray-300 text-gray-600 hover:bg-gray-50'
              }`}
            >
              Cancel
            </button>
          </div>
        </div>
      ) : null}

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span>{status.icon}</span>
            <span className={`text-sm font-medium ${
              status.color === 'red' ? 'text-red-600' :
              status.color === 'orange' ? 'text-orange-600' :
              status.color === 'yellow' ? 'text-yellow-600' :
              'text-green-600'
            }`}>
              {status.status}
            </span>
          </div>
          <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
            ${projectedCost.toFixed(2)} / ${budget.toFixed(2)}
          </span>
        </div>

        {/* Progress bar */}
        <div className={`w-full h-2 rounded-full overflow-hidden ${
          isDark ? 'bg-gray-700' : 'bg-gray-200'
        }`}>
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(budgetUsed, 100)}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className={`h-full transition-colors ${
              status.color === 'red' ? 'bg-red-500' :
              status.color === 'orange' ? 'bg-orange-500' :
              status.color === 'yellow' ? 'bg-yellow-500' :
              'bg-green-500'
            }`}
          />
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className={`${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Session Cost</p>
            <p className={`font-medium ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>
              ${currentCost.toFixed(4)}
            </p>
          </div>
          <div>
            <p className={`${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Projected Monthly</p>
            <p className={`font-medium ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>
              ${projectedCost.toFixed(2)}
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const AnalyticsDashboardPage = () => {
  const { isDark } = useTheme();
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedTimeRange, setSelectedTimeRange] = useState('session');
  const [dismissedInsights, setDismissedInsights] = useState(new Set());
  const [refreshInterval, setRefreshInterval] = useState(2000);

  // Subscribe to analytics updates
  useEffect(() => {
    const unsubscribe = analyticsService.subscribe((data) => {
      setAnalytics(data);
      setLoading(false);
    });

    // Initial load
    setLoading(false);

    return unsubscribe;
  }, []);

  const dismissInsight = useCallback((insight) => {
    setDismissedInsights(prev => new Set([...prev, insight.title]));
  }, []);

  const resetAnalytics = () => {
    analyticsService.reset();
  };

  const exportAnalytics = () => {
    const data = analyticsService.exportData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `analytics-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const filteredInsights = analytics?.insights?.filter(
    insight => !dismissedInsights.has(insight.title)
  ) || [];

  return (
    <div className={`min-h-screen transition-colors ${
      isDark ? 'bg-gray-900' : 'bg-gray-50'
    }`}>
      {/* Header */}
      <div className={`border-b ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
        <div className="max-w-7xl mx-auto px-6 py-6">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
          >
            <div>
              <h1 className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                📊 Analytics Dashboard
              </h1>
              <p className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                Real-time insights into your AI usage, costs, and performance
              </p>
            </div>
            
            <div className="flex items-center gap-3">
              <select
                value={refreshInterval}
                onChange={(e) => setRefreshInterval(parseInt(e.target.value))}
                className={`px-4 py-2 rounded-lg border text-sm transition-colors ${
                  isDark 
                    ? 'bg-gray-800 border-gray-600 text-white' 
                    : 'bg-white border-gray-300 text-gray-900'
                } focus:outline-none focus:ring-2 focus:ring-blue-500`}
              >
                <option value={1000}>1s refresh</option>
                <option value={2000}>2s refresh</option>
                <option value={5000}>5s refresh</option>
                <option value={10000}>10s refresh</option>
              </select>

              <button
                onClick={exportAnalytics}
                className={`px-4 py-2 rounded-lg border text-sm transition-colors ${
                  isDark 
                    ? 'border-gray-600 text-gray-300 hover:bg-gray-700' 
                    : 'border-gray-300 text-gray-600 hover:bg-gray-50'
                }`}
              >
                📥 Export
              </button>

              <button
                onClick={resetAnalytics}
                className="px-4 py-2 rounded-lg bg-red-600 text-white text-sm hover:bg-red-700 transition-colors"
              >
                🗑️ Reset
              </button>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <MetricCard
            title="Total Tokens"
            value={analytics?.stats?.totalTokens?.toLocaleString() || '0'}
            subtitle="This session"
            icon="🎯"
            color="blue"
            loading={loading}
            trend={{
              direction: 'up',
              value: '+12%',
              period: 'last hour'
            }}
          />
          <MetricCard
            title="Session Cost"
            value={analytics?.stats?.totalCost ? `$${analytics.stats.totalCost.toFixed(4)}` : '$0.00'}
            subtitle="Total spent"
            icon="💰"
            color="green"
            loading={loading}
            trend={{
              direction: 'up',
              value: `$${(analytics?.stats?.costPerHour || 0).toFixed(3)}/hr`,
              period: 'rate'
            }}
          />
          <MetricCard
            title="Messages"
            value={analytics?.stats?.messageCount?.toLocaleString() || '0'}
            subtitle="Sent this session"
            icon="💬"
            color="purple"
            loading={loading}
            trend={{
              direction: 'up',
              value: `${(analytics?.stats?.messagesPerHour || 0).toFixed(1)}/hr`,
              period: 'rate'
            }}
          />
          <MetricCard
            title="Avg Response"
            value={analytics?.stats?.averageResponseTime ? `${(analytics.stats.averageResponseTime / 1000).toFixed(1)}s` : '0s'}
            subtitle="Response time"
            icon="⚡"
            color="indigo"
            loading={loading}
            trend={{
              direction: analytics?.stats?.averageResponseTime > 3000 ? 'up' : 'down',
              value: analytics?.stats?.errorRate ? `${analytics.stats.errorRate.toFixed(1)}% errors` : '0% errors',
              period: 'session'
            }}
          />
        </div>

        {/* Budget Monitor */}
        <div className="mb-8">
          <BudgetMonitor analytics={analytics} />
        </div>

        {/* Insights */}
        {filteredInsights.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h2 className={`text-xl font-semibold mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>
              💡 Insights & Recommendations
            </h2>
            <div className="space-y-4">
              <AnimatePresence>
                {filteredInsights.map((insight, index) => (
                  <InsightCard
                    key={`${insight.title}-${index}`}
                    insight={insight}
                    onDismiss={dismissInsight}
                  />
                ))}
              </AnimatePresence>
            </div>
          </motion.div>
        )}

        {/* Visualizations */}
        <div className="space-y-8">
          {/* Real-time Usage */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h2 className={`text-xl font-semibold mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>
              📈 Real-time Usage
            </h2>
            <RealTimeDataVisualization
              mode="live"
              isDark={isDark}
              title="Live Usage Metrics"
              enableRealTime={true}
              refreshInterval={refreshInterval}
              className="rounded-xl"
            />
          </motion.div>

          {/* Token Usage by Model */}
          {analytics?.tokensByModel && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <h2 className={`text-xl font-semibold mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                🤖 Model Usage Distribution
              </h2>
              <RealTimeDataVisualization
                data={analytics.tokensByModel}
                mode="static"
                isDark={isDark}
                title="Token Usage by Model"
                className="rounded-xl"
              />
            </motion.div>
          )}

          {/* Cost Analysis */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-8"
          >
            {/* Cost Breakdown */}
            <div>
              <h3 className={`text-lg font-semibold mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                💸 Cost Breakdown
              </h3>
              {analytics?.costAnalysis?.modelCosts && (
                <RealTimeDataVisualization
                  data={{
                    labels: analytics.costAnalysis.modelCosts.map(m => m.model),
                    datasets: [{
                      label: 'Cost ($)',
                      data: analytics.costAnalysis.modelCosts.map(m => m.cost),
                      backgroundColor: [
                        '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD'
                      ]
                    }]
                  }}
                  mode="static"
                  isDark={isDark}
                  title="Cost by Model"
                  className="rounded-xl"
                />
              )}
            </div>

            {/* Performance Metrics */}
            <div>
              <h3 className={`text-lg font-semibold mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                ⚡ Performance Metrics
              </h3>
              {analytics?.stats?.topModels && (
                <RealTimeDataVisualization
                  data={{
                    labels: analytics.stats.topModels.map(m => m.model),
                    datasets: [{
                      label: 'Avg Response Time (ms)',
                      data: analytics.stats.topModels.map(m => m.averageResponseTime),
                      backgroundColor: '#3B82F6',
                      borderColor: '#3B82F6'
                    }]
                  }}
                  mode="static"
                  isDark={isDark}
                  title="Response Times by Model"
                  className="rounded-xl"
                />
              )}
            </div>
          </motion.div>

          {/* Session Overview */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className={`p-6 rounded-xl border ${
              isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
            }`}
          >
            <h3 className={`text-lg font-semibold mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>
              📋 Session Overview
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Session Duration</p>
                <p className={`text-xl font-semibold ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>
                  {analytics?.stats?.sessionDuration ? 
                    `${Math.floor(analytics.stats.sessionDuration / (1000 * 60))}m ${Math.floor((analytics.stats.sessionDuration % (1000 * 60)) / 1000)}s` : 
                    '0s'
                  }
                </p>
              </div>
              <div>
                <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Most Used Model</p>
                <p className={`text-xl font-semibold ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>
                  {analytics?.stats?.topModels?.[0]?.model || 'None'}
                </p>
              </div>
              <div>
                <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Error Rate</p>
                <p className={`text-xl font-semibold ${
                  (analytics?.stats?.errorRate || 0) > 5 ? 'text-red-500' : 
                  isDark ? 'text-gray-200' : 'text-gray-800'
                }`}>
                  {analytics?.stats?.errorRate?.toFixed(1) || '0'}%
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboardPage;
