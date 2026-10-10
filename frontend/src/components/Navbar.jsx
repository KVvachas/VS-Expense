import React from 'react';
import { Menu, Calendar, Sparkles, RefreshCw, HelpCircle } from 'lucide-react';
import { getCurrentMonthString, getMonthName } from '../utils/formatters';

const Navbar = ({ toggleSidebar, currentMonth, setCurrentMonth, onRefresh, isRefreshing, onOpenHelp }) => {
  return (
    <header className="sticky top-0 z-30 h-16 bg-slate-900/80 backdrop-blur-md border-b border-slate-800/80 px-4 sm:px-6 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <button
          onClick={toggleSidebar}
          className="lg:hidden p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div>
          <span className="text-xs text-slate-400 font-medium hidden sm:inline">Current Period: </span>
          <span className="text-sm font-semibold text-emerald-400">{getMonthName(currentMonth)}</span>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        {/* Month Selector Filter */}
        <div className="flex items-center bg-slate-800/90 border border-slate-700/80 rounded-xl px-3 py-1.5 shadow-sm">
          <Calendar className="w-4 h-4 text-emerald-400 mr-2 shrink-0" />
          <input
            type="month"
            value={currentMonth}
            onChange={(e) => setCurrentMonth(e.target.value || getCurrentMonthString())}
            className="bg-transparent text-xs sm:text-sm text-slate-200 outline-none cursor-pointer"
          />
        </div>

        {/* Refresh Button */}
        {onRefresh && (
          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            title="Refresh data"
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all border border-slate-700/80"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-emerald-400' : ''}`} />
          </button>
        )}

        {/* Help & Support Button */}
        {onOpenHelp && (
          <button
            onClick={onOpenHelp}
            title="Help & Support (vsfreedomsolution@gmail.com)"
            className="px-2.5 py-1.5 sm:px-3 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 hover:text-emerald-300 transition-all border border-emerald-500/30 flex items-center gap-1.5 text-xs font-semibold"
          >
            <HelpCircle className="w-4 h-4" />
            <span className="hidden sm:inline">Help</span>
          </button>
        )}
      </div>
    </header>
  );
};

export default Navbar;
