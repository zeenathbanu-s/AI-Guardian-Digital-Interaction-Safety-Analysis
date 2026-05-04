import React from 'react';

const KPICard = ({ title, value, icon, trend, trendValue, color = 'blue', subtitle }) => {
  const getTrendColor = (trend) => {
    if (trend === 'up') return 'text-green-400';
    if (trend === 'down') return 'text-red-400';
    return 'text-gray-400';
  };

  const getTrendIcon = (trend) => {
    if (trend === 'up') return '↗';
    if (trend === 'down') return '↘';
    return '→';
  };

  return (
    <div className="glass-card p-6 rounded-xl hover:scale-105 transition-all duration-200">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <div className="flex items-center space-x-3 mb-2">
            <div className={`w-10 h-10 bg-gradient-to-br from-${color}-500 to-${color}-600 rounded-lg flex items-center justify-center shadow-lg`}>
              <span className="text-xl">{icon}</span>
            </div>
            <div>
              <p className="text-slate-400 text-sm font-medium">{title}</p>
              {subtitle && <p className="text-slate-500 text-xs">{subtitle}</p>}
            </div>
          </div>
          
          <div className="flex items-end justify-between">
            <div>
              <p className="text-2xl font-bold text-white mb-1">{value}</p>
              {trendValue && (
                <div className="flex items-center space-x-1">
                  <span className={`text-sm font-medium ${getTrendColor(trend)}`}>
                    {getTrendIcon(trend)} {trendValue}
                  </span>
                  <span className="text-slate-500 text-xs">vs last period</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default KPICard;