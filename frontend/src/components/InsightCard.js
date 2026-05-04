import React from 'react';

const InsightCard = ({ icon, title, description, severity = 'info', action }) => {
  const getSeverityStyles = (severity) => {
    switch (severity) {
      case 'warning':
        return 'border-yellow-500/30 bg-yellow-500/10 text-yellow-400';
      case 'danger':
        return 'border-red-500/30 bg-red-500/10 text-red-400';
      case 'success':
        return 'border-green-500/30 bg-green-500/10 text-green-400';
      default:
        return 'border-blue-500/30 bg-blue-500/10 text-blue-400';
    }
  };

  const getIconColor = (severity) => {
    switch (severity) {
      case 'warning': return 'text-yellow-400';
      case 'danger': return 'text-red-400';
      case 'success': return 'text-green-400';
      default: return 'text-blue-400';
    }
  };

  return (
    <div className={`glass-card p-4 rounded-xl border-2 ${getSeverityStyles(severity)} animate-slideIn`}>
      <div className="flex items-start space-x-3">
        <div className={`text-2xl ${getIconColor(severity)} mt-1`}>
          {icon}
        </div>
        <div className="flex-1">
          <h4 className="text-white font-semibold text-sm mb-1">{title}</h4>
          <p className="text-slate-300 text-sm leading-relaxed">{description}</p>
          {action && (
            <button className="mt-2 text-xs text-blue-400 hover:text-blue-300 transition-colors">
              {action} →
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default InsightCard;