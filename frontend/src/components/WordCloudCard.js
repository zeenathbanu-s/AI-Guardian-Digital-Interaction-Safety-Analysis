import React from 'react';

const WordCloudCard = ({ keywords = [] }) => {
  const getWordSize = (count, maxCount) => {
    const ratio = count / maxCount;
    if (ratio > 0.8) return 'text-2xl';
    if (ratio > 0.6) return 'text-xl';
    if (ratio > 0.4) return 'text-lg';
    if (ratio > 0.2) return 'text-base';
    return 'text-sm';
  };

  const getWordColor = (count, maxCount) => {
    const ratio = count / maxCount;
    if (ratio > 0.8) return 'text-red-400';
    if (ratio > 0.6) return 'text-orange-400';
    if (ratio > 0.4) return 'text-yellow-400';
    if (ratio > 0.2) return 'text-blue-400';
    return 'text-slate-400';
  };

  const maxCount = Math.max(...keywords.map(k => k.count), 1);

  return (
    <div className="glass-card p-6 rounded-xl">
      <h3 className="text-xl font-semibold text-white mb-6 flex items-center">
        <span className="text-2xl mr-2">☁️</span>
        Toxic Keywords Analysis
      </h3>
      
      {keywords.length === 0 ? (
        <div className="text-center py-8">
          <div className="text-4xl mb-4">🎉</div>
          <p className="text-slate-400">No toxic keywords detected!</p>
          <p className="text-slate-500 text-sm">Your community is maintaining healthy discourse.</p>
        </div>
      ) : (
        <>
          {/* Word Cloud Visualization */}
          <div className="bg-slate-800/30 rounded-lg p-6 mb-6 min-h-32 flex flex-wrap items-center justify-center gap-3">
            {keywords.slice(0, 15).map((keyword, index) => (
              <span
                key={index}
                className={`font-bold transition-all duration-200 hover:scale-110 cursor-pointer ${getWordSize(keyword.count, maxCount)} ${getWordColor(keyword.count, maxCount)}`}
                title={`"${keyword.word}" appeared ${keyword.count} times`}
                style={{
                  transform: `rotate(${Math.random() * 20 - 10}deg)`,
                  display: 'inline-block'
                }}
              >
                {keyword.word}
              </span>
            ))}
          </div>

          {/* Top Keywords List */}
          <div className="space-y-2">
            <h4 className="text-white font-medium mb-3">Most Frequent Toxic Terms</h4>
            {keywords.slice(0, 8).map((keyword, index) => (
              <div key={index} className="flex items-center justify-between p-2 bg-slate-800/30 rounded-lg">
                <div className="flex items-center space-x-3">
                  <span className="text-slate-400 text-sm w-6">#{index + 1}</span>
                  <span className="text-white font-medium">{keyword.word}</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-20 bg-slate-700 rounded-full h-2">
                    <div 
                      className="bg-red-400 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${(keyword.count / maxCount) * 100}%` }}
                    ></div>
                  </div>
                  <span className="text-slate-300 text-sm w-8 text-right">{keyword.count}</span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default WordCloudCard;