import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { 
  Receipt, 
  Lock, 
  User, 
  Phone, 
  Loader2, 
  ShieldCheck, 
  KeyRound, 
  Smartphone,
  Home,
  CheckCircle2,
  ArrowRight,
  Mail,
  HelpCircle
} from 'lucide-react';

const Login = ({ onOpenHelp }) => {
  const [activeTab, setActiveTab] = useState('resident'); // 'resident' | 'admin'

  // Resident state
  const [phoneNumber, setPhoneNumber] = useState('');
  const [residentLoading, setResidentLoading] = useState(false);

  // Admin state
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [adminLoading, setAdminLoading] = useState(false);

  const { login, memberLogin } = useAuth();
  const { success, error } = useToast();

  const handleResidentSubmit = async (e) => {
    e.preventDefault();
    const clean = phoneNumber.replace(/[^0-9]/g, '');
    if (clean.length < 10) {
      error('Please enter a valid 10-digit mobile number');
      return;
    }

    try {
      setResidentLoading(true);
      const res = await memberLogin(clean);
      success(`Welcome to your resident portal, ${res.member?.fullName || 'Resident'}!`);
    } catch (err) {
      error(err.response?.data?.message || 'Resident not found with this mobile number. Please check or contact property admin.');
    } finally {
      setResidentLoading(false);
    }
  };

  const handleAdminSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      error('Please enter both username and password');
      return;
    }

    try {
      setAdminLoading(true);
      await login(username.trim(), password);
      success('Welcome back, Administrator!');
    } catch (err) {
      error(err.response?.data?.message || 'Invalid username or password');
    } finally {
      setAdminLoading(false);
    }
  };


  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center p-4 relative overflow-hidden">
      {/* Ambient background glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        {/* Brand Header */}
        <div className="text-center mb-6">
          <div className="inline-flex p-3.5 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 shadow-xl shadow-emerald-500/20 mb-3">
            <Receipt className="w-9 h-9 text-slate-950 font-bold" />
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
            VS Expense Manager
          </h2>
          <p className="text-xs text-slate-400 mt-1">Universal Shared Living & Room Expense Platform</p>
          <p className="text-[11px] text-emerald-400/90 font-medium tracking-wide">A Product of VSFreedomSolutions</p>
        </div>

        {/* Login Card */}
        <div className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-2xl">
          {/* Tabs */}
          <div className="grid grid-cols-2 p-1 bg-slate-900/90 rounded-2xl border border-slate-800 mb-6">
            <button
              type="button"
              onClick={() => setActiveTab('resident')}
              className={`py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'resident'
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              Resident Portal
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('admin')}
              className={`py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'admin'
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Administrator
            </button>
          </div>

          {/* TAB 1: RESIDENT PORTAL LOGIN (10-digit phone only) */}
          {activeTab === 'resident' && (
            <div className="space-y-5">
              <div>
                <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                  Resident Direct Login
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  No password or OTP verification needed. Just enter your 10-digit mobile number to view personal dues and payments.
                </p>
              </div>

              <form onSubmit={handleResidentSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    10-Digit Mobile Number
                  </label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3.5 text-xs font-bold text-emerald-400 select-none">
                      +91
                    </span>
                    <input
                      type="tel"
                      maxLength={14}
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="94471 23456"
                      className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl py-3 pl-14 pr-4 text-sm font-semibold text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all font-mono"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={residentLoading}
                  className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white font-bold text-sm shadow-xl shadow-emerald-950/50 flex items-center justify-center gap-2 transition-all transform hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50"
                >
                  {residentLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      Enter Resident Portal <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>

              {/* Contact admin note */}
              <div className="pt-4 border-t border-slate-800/80">
                <p className="text-[11px] text-slate-500 leading-relaxed text-center">
                  Your mobile number is the one registered by your property admin.
                  <br />
                  Need help? Contact{' '}
                  <a href="mailto:vsfreedomsolution@gmail.com" className="text-emerald-400 hover:underline">
                    vsfreedomsolution@gmail.com
                  </a>
                </p>
              </div>
            </div>
          )}

          {/* TAB 2: ADMINISTRATOR LOGIN */}
          {activeTab === 'admin' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-400" /> Administrator Sign In
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Superuser access for managing houses, rooms, bills, and payments
                </p>
              </div>

              <form onSubmit={handleAdminSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    Admin Username
                  </label>
                  <div className="relative">
                    <User className="w-5 h-5 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Enter admin username"
                      className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl py-3 pl-11 pr-4 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-all"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    Admin Password
                  </label>
                  <div className="relative">
                    <Lock className="w-5 h-5 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl py-3 pl-11 pr-4 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-all"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={adminLoading}
                  className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white font-bold text-sm shadow-xl shadow-emerald-950/50 flex items-center justify-center gap-2 transition-all transform hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50"
                >
                  {adminLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Secure Admin Sign In'}
                </button>
              </form>

              {/* Admin help note */}
              <div className="mt-4 pt-3 border-t border-slate-800/80 text-xs text-slate-400 text-center">
                <span className="flex items-center justify-center gap-1">
                  <KeyRound className="w-3.5 h-3.5 text-emerald-400" />
                  Credentials set by your system administrator.
                </span>
                <p className="mt-1 text-[11px] text-slate-500">
                  Forgot credentials? Contact{' '}
                  <a href="mailto:vsfreedomsolution@gmail.com" className="text-emerald-400 hover:underline">
                    vsfreedomsolution@gmail.com
                  </a>
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="text-center text-xs text-slate-500 mt-6 space-y-2">
          <div className="flex items-center justify-center gap-2">
            <span className="text-slate-400">Need help? Contact:</span>
            <a 
              href="mailto:vsfreedomsolution@gmail.com?subject=Login%20Support%20-%20VS%20Expense%20Manager"
              className="text-emerald-400 hover:text-emerald-300 font-semibold underline flex items-center gap-1"
            >
              <Mail className="w-3 h-3" />
              vsfreedomsolution@gmail.com
            </a>
          </div>
          <p className="font-medium text-slate-400">VS Expense Manager &bull; Universal Shared Living Platform</p>
          <p className="text-[11px] text-slate-500">&copy; 2026 VSFreedomSolutions. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
