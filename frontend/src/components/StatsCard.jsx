import React from 'react';

const StatsCard = ({ title, value, subText, icon: Icon, color = 'emerald', trend, onClick }) => {
  const colorMap = {
    emerald: 'from-emerald-500/20 to-teal-500/10 text-emerald-400 border-emerald-500/30 hover:border-emerald-500/60',
    blue: 'from-blue-500/20 to-indigo-500/10 text-blue-400 border-blue-500/30 hover:border-blue-500/60',
    amber: 'from-amber-500/20 to-orange-500/10 text-amber-400 border-amber-500/30 hover:border-amber-500/60',
    rose: 'from-rose-500/20 to-pink-500/10 text-rose-400 border-rose-500/30 hover:border-rose-500/60',
    purple: 'from-purple-500/20 to-indigo-500/10 text-purple-400 border-purple-500/30 hover:border-purple-500/60',
  };

  const iconBgMap = {
    emerald: 'bg-emerald-500/10 text-emerald-400',
    blue: 'bg-blue-500/10 text-blue-400',
    amber: 'bg-amber-500/10 text-amber-400',
    rose: 'bg-rose-500/10 text-rose-400',
    purple: 'bg-purple-500/10 text-purple-400',
  };

  return (
    <div
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(); } } : undefined}
      className={`p-5 rounded-2xl glass-panel border ${colorMap[color] || colorMap.emerald} relative overflow-hidden transition-all duration-300 ${
        onClick ? 'cursor-pointer hover:translate-y-[-3px] hover:shadow-xl hover:shadow-emerald-950/20 group' : 'hover:translate-y-[-2px] hover:shadow-lg'
      }`}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0 pr-2">
          <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">{title}</p>
          <h4 className="text-2xl font-bold text-slate-100 mt-2 tracking-tight truncate">{value}</h4>
          {subText && <p className="text-xs text-slate-400 mt-1">{subText}</p>}
        </div>
        {Icon && (
          <div className={`p-3 rounded-xl shrink-0 transition-transform ${onClick ? 'group-hover:scale-110' : ''} ${iconBgMap[color] || iconBgMap.emerald}`}>
            <Icon className="w-6 h-6" />
          </div>
        )}
      </div>
      {trend && (
        <div className="mt-3 pt-3 border-t border-slate-700/40 flex items-center text-xs text-slate-300">
          <span className="font-medium text-emerald-400 mr-1.5">{trend}</span>
          <span>vs last month</span>
        </div>
      )}
      {onClick && (
        <div className="mt-3 pt-2 border-t border-slate-800/60 flex items-center justify-between text-[11px] text-slate-400 group-hover:text-emerald-400 transition-colors">
          <span>View details</span>
          <span>&rarr;</span>
        </div>
      )}
    </div>
  );
};

export default StatsCard;
