import React from 'react';
import { 
  LayoutDashboard, 
  Home, 
  DoorOpen, 
  Users, 
  Receipt, 
  CreditCard, 
  Wallet, 
  Tags, 
  FileSpreadsheet, 
  History, 
  Settings, 
  LogOut,
  X,
  Smartphone,
  HelpCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ activeTab, setActiveTab, isOpen, setIsOpen, onOpenHelp }) => {
  const { user, logout } = useAuth();

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'resident-preview', label: 'Resident View', icon: Smartphone },
    { id: 'houses', label: 'Houses', icon: Home },
    { id: 'rooms', label: 'Rooms', icon: DoorOpen },
    { id: 'members', label: 'Members', icon: Users },
    { id: 'bills', label: 'Bills & Splits', icon: Receipt },
    { id: 'payments', label: 'Payments', icon: CreditCard },
    { id: 'expenses', label: 'Expenses', icon: Wallet },
    { id: 'categories', label: 'Categories', icon: Tags },
    { id: 'reports', label: 'Monthly Reports', icon: FileSpreadsheet },
    { id: 'audit', label: 'Audit Trail', icon: History },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleNav = (id) => {
    setActiveTab(id);
    if (window.innerWidth < 1024) {
      setIsOpen(false);
    }
  };

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside className={`fixed top-0 left-0 bottom-0 z-40 w-64 bg-slate-950/95 border-r border-slate-800/80 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        {/* Logo Branding */}
        <div className="p-6 border-b border-slate-800/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <Receipt className="w-5 h-5 text-slate-950 font-bold" />
            </div>
            <div>
              <h1 className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
                VS Expense
              </h1>
              <p className="text-[10px] text-slate-400 font-medium tracking-wider uppercase">VSFreedomSolutions</p>
            </div>
          </div>
          <button 
            onClick={() => setIsOpen(false)}
            className="lg:hidden text-slate-400 hover:text-white p-1 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-emerald-600/90 to-teal-600/80 text-white shadow-lg shadow-emerald-950/50'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/80'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-emerald-200' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Help & Support Shortcut */}
        {onOpenHelp && (
          <div className="px-3 py-2 border-t border-slate-800/80">
            <button
              onClick={() => {
                onOpenHelp();
                if (window.innerWidth < 1024) setIsOpen(false);
              }}
              className="w-full flex items-center justify-between p-2.5 rounded-xl bg-slate-900/60 hover:bg-slate-850 border border-slate-800 text-xs text-slate-300 hover:text-emerald-400 transition-all group"
            >
              <div className="flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-emerald-400" />
                <span className="font-semibold">Help & Support</span>
              </div>
              <span className="text-[10px] text-slate-500 group-hover:text-emerald-400">vsfreedomsolution &rarr;</span>
            </button>
          </div>
        )}

        {/* Admin Footer */}
        <div className="p-4 border-t border-slate-800/80 bg-slate-950/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-xs text-emerald-400 shrink-0">
                {user?.username ? user.username.substring(0, 2).toUpperCase() : 'AD'}
              </div>
              <div className="truncate">
                <p className="text-xs font-semibold text-slate-200 truncate">{user?.fullName || 'Administrator'}</p>
                <p className="text-[11px] text-slate-500 truncate">@{user?.username || 'admin'}</p>
              </div>
            </div>
            <button
              onClick={logout}
              title="Logout"
              className="text-slate-400 hover:text-rose-400 p-2 rounded-lg hover:bg-slate-900 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
          <p className="text-[9px] text-slate-500 mt-2 text-center">
            A product of VSFreedomSolutions<br />All rights reserved.
          </p>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
