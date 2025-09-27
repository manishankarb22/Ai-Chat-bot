import axios from 'axios';

// Token estimation for different model types
const TOKEN_ESTIMATES = {
  // OpenAI models (tokens per 1k characters)
  'gpt-4': { input: 250, output: 250, costPer1K: { input: 0.03, output: 0.06 } },
  'gpt-4-turbo': { input: 250, output: 250, costPer1K: { input: 0.01, output: 0.03 } },
  'gpt-3.5-turbo': { input: 250, output: 250, costPer1K: { input: 0.001, output: 0.002 } },
  
  // NVIDIA models (estimated)
  'llama2-70b': { input: 200, output: 200, costPer1K: { input: 0.0008, output: 0.0016 } },
  'mistral-7b': { input: 180, output: 180, costPer1K: { input: 0.0002, output: 0.0004 } },
  'mixtral-8x7b': { input: 200, output: 200, costPer1K: { input: 0.0007, output: 0.0014 } },
  
  // Default fallback
  'default': { input: 200, output: 200, costPer1K: { input: 0.001, output: 0.002 } }
};

// Real-time analytics service
class AnalyticsService {
  constructor() {
    this.metrics = {
      totalTokens: 0,
      totalCost: 0,
      messageCount: 0,
      sessionStartTime: Date.now(),
      modelUsage: {},
      hourlyUsage: Array(24).fill(0),
      responseTimesMs: [],
      errorCount: 0,
      averageResponseTime: 0
    };
    
    this.listeners = new Set();
    this.realTimeData = [];
    this.maxRealTimePoints = 100;
    
    // Initialize hourly usage tracking
    this.initializeHourlyTracking();
  }

  initializeHourlyTracking() {
    // Track current hour usage
    this.currentHour = new Date().getHours();
    setInterval(() => {
      const newHour = new Date().getHours();
      if (newHour !== this.currentHour) {
        this.currentHour = newHour;
      }
    }, 60000); // Check every minute
  }

  // Estimate tokens based on text length
  estimateTokens(text, modelName = 'default') {
    const model = TOKEN_ESTIMATES[modelName] || TOKEN_ESTIMATES['default'];
    const charCount = text.length;
    return Math.ceil((charCount / 1000) * model.input);
  }

  // Calculate cost based on tokens and model
  calculateCost(inputTokens, outputTokens, modelName = 'default') {
    const model = TOKEN_ESTIMATES[modelName] || TOKEN_ESTIMATES['default'];
    const inputCost = (inputTokens / 1000) * model.costPer1K.input;
    const outputCost = (outputTokens / 1000) * model.costPer1K.output;
    return inputCost + outputCost;
  }

  // Track a message interaction
  trackMessage(messageData) {
    const {
      inputText = '',
      outputText = '',
      modelName = 'default',
      responseTimeMs = 0,
      error = false,
      timestamp = Date.now()
    } = messageData;

    // Estimate tokens
    const inputTokens = this.estimateTokens(inputText, modelName);
    const outputTokens = this.estimateTokens(outputText, modelName);
    const totalTokens = inputTokens + outputTokens;

    // Calculate cost
    const cost = this.calculateCost(inputTokens, outputTokens, modelName);

    // Update metrics
    this.metrics.totalTokens += totalTokens;
    this.metrics.totalCost += cost;
    this.metrics.messageCount++;
    
    if (error) {
      this.metrics.errorCount++;
    } else {
      this.metrics.responseTimesMs.push(responseTimeMs);
      this.metrics.averageResponseTime = this.metrics.responseTimesMs.reduce((a, b) => a + b, 0) / this.metrics.responseTimesMs.length;
    }

    // Update model usage
    if (!this.metrics.modelUsage[modelName]) {
      this.metrics.modelUsage[modelName] = {
        count: 0,
        tokens: 0,
        cost: 0,
        averageResponseTime: 0,
        errors: 0
      };
    }
    
    this.metrics.modelUsage[modelName].count++;
    this.metrics.modelUsage[modelName].tokens += totalTokens;
    this.metrics.modelUsage[modelName].cost += cost;
    if (!error) {
      this.metrics.modelUsage[modelName].averageResponseTime = 
        ((this.metrics.modelUsage[modelName].averageResponseTime * (this.metrics.modelUsage[modelName].count - 1)) + responseTimeMs) / 
        this.metrics.modelUsage[modelName].count;
    } else {
      this.metrics.modelUsage[modelName].errors++;
    }

    // Update hourly usage
    const hour = new Date(timestamp).getHours();
    this.metrics.hourlyUsage[hour]++;

    // Add to real-time data
    this.addRealTimePoint({
      timestamp,
      tokens: totalTokens,
      cost,
      responseTime: responseTimeMs,
      model: modelName,
      error
    });

    // Notify listeners
    this.notifyListeners();

    // Persist to backend (optional)
    this.persistMetrics({
      inputTokens,
      outputTokens,
      cost,
      modelName,
      responseTimeMs,
      error,
      timestamp
    });
  }

  // Add point to real-time data
  addRealTimePoint(dataPoint) {
    this.realTimeData.push(dataPoint);
    if (this.realTimeData.length > this.maxRealTimePoints) {
      this.realTimeData.shift();
    }
  }

  // Get real-time chart data
  getRealTimeChartData() {
    const now = Date.now();
    const timeWindow = 5 * 60 * 1000; // Last 5 minutes
    
    const recentData = this.realTimeData.filter(point => 
      now - point.timestamp < timeWindow
    );

    const labels = [];
    const tokenData = [];
    const costData = [];
    const responseTimeData = [];

    // Group by 30-second intervals
    const intervalMs = 30 * 1000;
    const intervals = Math.ceil(timeWindow / intervalMs);

    for (let i = intervals - 1; i >= 0; i--) {
      const intervalStart = now - (i + 1) * intervalMs;
      const intervalEnd = now - i * intervalMs;
      
      const intervalData = recentData.filter(point => 
        point.timestamp >= intervalStart && point.timestamp < intervalEnd
      );

      const time = new Date(intervalEnd);
      labels.push(time.toLocaleTimeString([], { 
        hour12: false, 
        minute: '2-digit', 
        second: '2-digit' 
      }));

      tokenData.push(intervalData.reduce((sum, point) => sum + point.tokens, 0));
      costData.push(intervalData.reduce((sum, point) => sum + point.cost, 0));
      responseTimeData.push(
        intervalData.length > 0 
          ? intervalData.reduce((sum, point) => sum + point.responseTime, 0) / intervalData.length 
          : 0
      );
    }

    return {
      labels,
      datasets: [
        {
          label: 'Tokens/30s',
          data: tokenData,
          borderColor: '#3B82F6',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          yAxisID: 'y'
        },
        {
          label: 'Cost ($)',
          data: costData,
          borderColor: '#EF4444',
          backgroundColor: 'rgba(239, 68, 68, 0.1)',
          yAxisID: 'y1'
        },
        {
          label: 'Response Time (ms)',
          data: responseTimeData,
          borderColor: '#10B981',
          backgroundColor: 'rgba(16, 185, 129, 0.1)',
          yAxisID: 'y2'
        }
      ]
    };
  }

  // Get usage statistics
  getUsageStats() {
    const sessionDurationMs = Date.now() - this.metrics.sessionStartTime;
    const sessionDurationHours = sessionDurationMs / (1000 * 60 * 60);

    return {
      ...this.metrics,
      sessionDuration: sessionDurationMs,
      tokensPerHour: sessionDurationHours > 0 ? this.metrics.totalTokens / sessionDurationHours : 0,
      costPerHour: sessionDurationHours > 0 ? this.metrics.totalCost / sessionDurationHours : 0,
      messagesPerHour: sessionDurationHours > 0 ? this.metrics.messageCount / sessionDurationHours : 0,
      errorRate: this.metrics.messageCount > 0 ? (this.metrics.errorCount / this.metrics.messageCount) * 100 : 0,
      topModels: Object.entries(this.metrics.modelUsage)
        .sort(([,a], [,b]) => b.count - a.count)
        .slice(0, 5)
        .map(([model, stats]) => ({ model, ...stats }))
    };
  }

  // Get token usage breakdown by model
  getTokenUsageByModel() {
    return {
      labels: Object.keys(this.metrics.modelUsage),
      datasets: [{
        label: 'Token Usage',
        data: Object.values(this.metrics.modelUsage).map(usage => usage.tokens),
        backgroundColor: [
          '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD',
          '#FF8A80', '#80CBC4', '#81C784', '#FFD54F', '#FFAB91', '#CE93D8'
        ]
      }]
    };
  }

  // Get cost analysis
  getCostAnalysis() {
    const totalCost = this.metrics.totalCost;
    const modelCosts = Object.entries(this.metrics.modelUsage).map(([model, stats]) => ({
      model,
      cost: stats.cost,
      percentage: totalCost > 0 ? (stats.cost / totalCost) * 100 : 0
    }));

    return {
      totalCost,
      modelCosts: modelCosts.sort((a, b) => b.cost - a.cost),
      projectedMonthlyCost: this.getProjectedMonthlyCost()
    };
  }

  // Project monthly cost based on current usage
  getProjectedMonthlyCost() {
    const sessionDurationMs = Date.now() - this.metrics.sessionStartTime;
    if (sessionDurationMs < 60000) return 0; // Need at least 1 minute of data

    const costPerMs = this.metrics.totalCost / sessionDurationMs;
    const msInMonth = 30 * 24 * 60 * 60 * 1000;
    return costPerMs * msInMonth;
  }

  // Get performance insights
  getPerformanceInsights() {
    const stats = this.getUsageStats();
    const insights = [];

    if (stats.errorRate > 5) {
      insights.push({
        type: 'warning',
        title: 'High Error Rate',
        message: `Error rate is ${stats.errorRate.toFixed(1)}%. Consider checking your API configuration.`,
        icon: '⚠️'
      });
    }

    if (stats.averageResponseTime > 5000) {
      insights.push({
        type: 'info',
        title: 'Slow Response Times',
        message: `Average response time is ${(stats.averageResponseTime / 1000).toFixed(1)}s. Consider using a faster model for better experience.`,
        icon: '🐌'
      });
    }

    if (stats.totalCost > 10) {
      insights.push({
        type: 'warning',
        title: 'High Usage Cost',
        message: `Session cost is $${stats.totalCost.toFixed(2)}. Monitor usage to stay within budget.`,
        icon: '💰'
      });
    }

    if (stats.topModels.length > 3) {
      insights.push({
        type: 'tip',
        title: 'Model Diversity',
        message: `You're using ${stats.topModels.length} different models. Consider focusing on 2-3 models for consistency.`,
        icon: '🎯'
      });
    }

    return insights;
  }

  // Subscribe to real-time updates
  subscribe(callback) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  // Notify all listeners
  notifyListeners() {
    const data = {
      stats: this.getUsageStats(),
      realTimeData: this.getRealTimeChartData(),
      tokensByModel: this.getTokenUsageByModel(),
      costAnalysis: this.getCostAnalysis(),
      insights: this.getPerformanceInsights()
    };

    this.listeners.forEach(callback => {
      try {
        callback(data);
      } catch (error) {
        console.error('Error in analytics listener:', error);
      }
    });
  }

  // Persist metrics to backend
  async persistMetrics(data) {
    try {
      // Only persist if backend is available
      await axios.post('/api/analytics/track', data);
    } catch (error) {
      // Silently fail if backend is not available
      console.debug('Analytics persistence failed:', error.message);
    }
  }

  // Reset metrics
  reset() {
    this.metrics = {
      totalTokens: 0,
      totalCost: 0,
      messageCount: 0,
      sessionStartTime: Date.now(),
      modelUsage: {},
      hourlyUsage: Array(24).fill(0),
      responseTimesMs: [],
      errorCount: 0,
      averageResponseTime: 0
    };
    this.realTimeData = [];
    this.notifyListeners();
  }

  // Export data for analysis
  exportData() {
    return {
      metrics: this.metrics,
      realTimeData: this.realTimeData,
      exportTime: new Date().toISOString()
    };
  }
}

// Create singleton instance
const analyticsService = new AnalyticsService();

export default analyticsService;
