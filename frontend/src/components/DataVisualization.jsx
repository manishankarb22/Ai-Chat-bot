import React from 'react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ScatterChart,
  Scatter
} from 'recharts';
import { ChartBarIcon, CircleStackIcon } from '@heroicons/react/24/outline';

const DataVisualization = ({ type, data, config = {} }) => {
  const {
    title = 'Data Visualization',
    width = '100%',
    height = 400,
    colors = ['#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#ef4444', '#06b6d4'],
    showGrid = true,
    showTooltip = true,
    showLegend = true
  } = config;

  const RADIAN = Math.PI / 180;
  
  // Custom label for pie chart
  const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
      <text 
        x={x} 
        y={y} 
        fill="white" 
        textAnchor={x > cx ? 'start' : 'end'} 
        dominantBaseline="central"
        fontSize="12"
        fontWeight="500"
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  const renderChart = () => {
    const commonProps = {
      data,
      width: '100%',
      height: height
    };

    switch (type) {
      case 'line':
        return (
          <ResponsiveContainer {...commonProps}>
            <LineChart data={data}>
              {showGrid && <CartesianGrid strokeDasharray="3 3" stroke="#374151" />}
              <XAxis 
                dataKey="x" 
                stroke="#9ca3af"
                fontSize="12"
                tickLine={false}
              />
              <YAxis 
                stroke="#9ca3af"
                fontSize="12"
                tickLine={false}
                axisLine={false}
              />
              {showTooltip && (
                <Tooltip 
                  contentStyle={{
                    backgroundColor: '#1f2937',
                    border: '1px solid #374151',
                    borderRadius: '8px',
                    color: '#f9fafb'
                  }}
                />
              )}
              {showLegend && <Legend />}
              {Object.keys(data[0] || {}).filter(key => key !== 'x').map((key, index) => (
                <Line
                  key={key}
                  type="monotone"
                  dataKey={key}
                  stroke={colors[index % colors.length]}
                  strokeWidth={2}
                  dot={{ fill: colors[index % colors.length], strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6 }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        );

      case 'area':
        return (
          <ResponsiveContainer {...commonProps}>
            <AreaChart data={data}>
              {showGrid && <CartesianGrid strokeDasharray="3 3" stroke="#374151" />}
              <XAxis dataKey="x" stroke="#9ca3af" fontSize="12" tickLine={false} />
              <YAxis stroke="#9ca3af" fontSize="12" tickLine={false} axisLine={false} />
              {showTooltip && (
                <Tooltip 
                  contentStyle={{
                    backgroundColor: '#1f2937',
                    border: '1px solid #374151',
                    borderRadius: '8px',
                    color: '#f9fafb'
                  }}
                />
              )}
              {showLegend && <Legend />}
              {Object.keys(data[0] || {}).filter(key => key !== 'x').map((key, index) => (
                <Area
                  key={key}
                  type="monotone"
                  dataKey={key}
                  stackId="1"
                  stroke={colors[index % colors.length]}
                  fill={colors[index % colors.length]}
                  fillOpacity={0.3}
                />
              ))}
            </AreaChart>
          </ResponsiveContainer>
        );

      case 'bar':
        return (
          <ResponsiveContainer {...commonProps}>
            <BarChart data={data}>
              {showGrid && <CartesianGrid strokeDasharray="3 3" stroke="#374151" />}
              <XAxis dataKey="x" stroke="#9ca3af" fontSize="12" tickLine={false} />
              <YAxis stroke="#9ca3af" fontSize="12" tickLine={false} axisLine={false} />
              {showTooltip && (
                <Tooltip 
                  contentStyle={{
                    backgroundColor: '#1f2937',
                    border: '1px solid #374151',
                    borderRadius: '8px',
                    color: '#f9fafb'
                  }}
                />
              )}
              {showLegend && <Legend />}
              {Object.keys(data[0] || {}).filter(key => key !== 'x').map((key, index) => (
                <Bar
                  key={key}
                  dataKey={key}
                  fill={colors[index % colors.length]}
                  radius={[4, 4, 0, 0]}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        );

      case 'pie':
        return (
          <ResponsiveContainer {...commonProps}>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={renderCustomizedLabel}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                ))}
              </Pie>
              {showTooltip && (
                <Tooltip 
                  contentStyle={{
                    backgroundColor: '#1f2937',
                    border: '1px solid #374151',
                    borderRadius: '8px',
                    color: '#f9fafb'
                  }}
                />
              )}
              {showLegend && <Legend />}
            </PieChart>
          </ResponsiveContainer>
        );

      case 'scatter':
        return (
          <ResponsiveContainer {...commonProps}>
            <ScatterChart data={data}>
              {showGrid && <CartesianGrid strokeDasharray="3 3" stroke="#374151" />}
              <XAxis dataKey="x" stroke="#9ca3af" fontSize="12" tickLine={false} />
              <YAxis dataKey="y" stroke="#9ca3af" fontSize="12" tickLine={false} axisLine={false} />
              {showTooltip && (
                <Tooltip 
                  contentStyle={{
                    backgroundColor: '#1f2937',
                    border: '1px solid #374151',
                    borderRadius: '8px',
                    color: '#f9fafb'
                  }}
                />
              )}
              <Scatter
                dataKey="y"
                fill={colors[0]}
                stroke={colors[0]}
                strokeWidth={2}
              />
            </ScatterChart>
          </ResponsiveContainer>
        );

      default:
        return (
          <div className="flex items-center justify-center h-40 text-gray-400">
            <div className="text-center">
              <ChartBarIcon className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>Unsupported chart type: {type}</p>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-gray-750 border-b border-gray-700">
        <div className="flex items-center space-x-2">
          <CircleStackIcon className="w-5 h-5 text-blue-400" />
          <h3 className="text-sm font-medium text-gray-200">{title}</h3>
        </div>
        <div className="text-xs text-gray-400 capitalize">
          {type} chart
        </div>
      </div>

      {/* Chart Content */}
      <div className="p-4">
        {data && data.length > 0 ? (
          renderChart()
        ) : (
          <div className="flex items-center justify-center h-40 text-gray-400">
            <div className="text-center">
              <ChartBarIcon className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>No data available for visualization</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DataVisualization;
