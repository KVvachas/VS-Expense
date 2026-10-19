import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { authApi, seedApi, settingsApi, backupApi } from '../api/client';
import ConfirmDialog from '../components/ConfirmDialog';
import { 
  Settings as SettingsIcon, 
  User, 
  KeyRound, 
  Database, 
  Sparkles, 
  Trash2, 
  Download,
  Upload,
  QrCode,
  MessageSquare,
  Sliders,
  ShieldCheck,
  CheckCircle2, 
  ShieldAlert, 
  Server,
  Loader2,
  Save,
  RefreshCw,
  Mail,
  HelpCircle,
  Copy,
  ExternalLink
} from 'lucide-react';

const Settings = ({ onDataReset }) => {
  const { user } = useAuth();
  const { success, error } = useToast();

  // Settings state
  const [settings, setSettings] = useState({
    APP_NAME: 'VS Expense Manager',
    DEFAULT_CURRENCY: 'INR',
    CURRENCY_SYMBOL: '₹',
    TIMEZONE: 'Asia/Kolkata',
    BILL_DUE_DAYS: '7',
    UPI_VPA_ID: 'vsexpense@okhdfcbank',
    UPI_PAYEE_NAME: 'VS Expense Manager',
    ENABLE_WHATSAPP_REMINDERS: 'true',
    AUTO_GENERATE_RECEIPTS: 'true',
    WHATSAPP_MESSAGE_TEMPLATE: 'Hi {memberName}, your share for {billTitle} ({billMonth}) is ₹{amount}. Due date is {dueDate}. Please pay to UPI: {upiId}. Thank you!'
  });
  const [loadingSettings, setLoadingSettings] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);

  // Password state
  const [passwordData, setPasswordData] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [changingPass, setChangingPass] = useState(false);

  // Seed / Reset states
  const [seeding, setSeeding] = useState(false);
  const [isResetOpen, setIsResetOpen] = useState(false);
  const [resetting, setResetting] = useState(false);

  // Backup / Import states
  const [exporting, setExporting] = useState(false);
  const [importing, setImporting] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoadingSettings(true);
      const res = await settingsApi.getAll();
      if (res.data && Array.isArray(res.data)) {
        const map = { ...settings };
        res.data.forEach(item => {
          map[item.settingKey] = item.settingValue;
        });
        setSettings(map);
      }
    } catch (err) {
      console.warn('Could not fetch custom settings, using defaults');
    } finally {
      setLoadingSettings(false);
    }
  };

  const handleSettingChange = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      setSavingSettings(true);
      await settingsApi.updateBatch(settings);
      success('System configuration saved successfully');
    } catch (err) {
      error(err.response?.data?.message || 'Failed to update system settings');
    } finally {
      setSavingSettings(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      error('New password and confirmation do not match');
      return;
    }
    if (passwordData.newPassword.length < 6) {
      error('New password must be at least 6 characters');
      return;
    }

    try {
      setChangingPass(true);
      await authApi.changePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });
      success('Password changed successfully');
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      error(err.response?.data?.message || 'Failed to change password');
    } finally {
      setChangingPass(false);
    }
  };

  const handleExportBackup = async () => {
    try {
      setExporting(true);
      const res = await backupApi.exportData();
      const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(res.data, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', dataStr);
      downloadAnchor.setAttribute('download', `vs_expense_backup_${new Date().toISOString().slice(0, 10)}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      success('Backup archive exported successfully');
    } catch (err) {
      error('Failed to export system backup');
    } finally {
      setExporting(false);
    }
  };

  const handleImportBackup = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setImporting(true);
      const text = await file.text();
      const jsonData = JSON.parse(text);
      const res = await backupApi.importData(jsonData);
      success(res.data?.message || 'Backup archive imported and restored successfully');
      if (onDataReset) onDataReset();
      fetchSettings();
    } catch (err) {
      error('Invalid backup JSON file or import failed');
    } finally {
      setImporting(false);
      e.target.value = '';
    }
  };

  const handleSeedData = async () => {
    try {
      setSeeding(true);
      const res = await seedApi.seedSampleData();
      success(res.data.message || 'Sample demo dataset seeded successfully');
      if (onDataReset) onDataReset();
    } catch (err) {
      error('Failed to seed sample dataset');
    } finally {
      setSeeding(false);
    }
  };

  const handleConfirmReset = async () => {
    try {
      setResetting(true);
      const res = await seedApi.resetData();
      success(res.data.message || 'Database reset successfully');
      setIsResetOpen(false);
      if (onDataReset) onDataReset();
    } catch (err) {
      error('Failed to reset database');
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-extrabold text-slate-100 tracking-tight">System Settings & Operations</h2>
        <p className="text-xs text-slate-400 mt-1">Configure financial preferences, UPI QR parameters, backup recovery, and security credentials</p>
      </div>

      {/* Advanced Application Configuration Form */}
      <form onSubmit={handleSaveSettings} className="glass-card rounded-2xl p-6 border border-slate-800 space-y-5">
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
          <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <Sliders className="w-5 h-5 text-emerald-400" /> Financial & Application Settings
          </h3>
          <button
            type="submit"
            disabled={savingSettings}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold text-xs shadow-md flex items-center gap-2 transition-all"
          >
            {savingSettings ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Settings
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Application Title
            </label>
            <input
              type="text"
              value={settings.APP_NAME}
              onChange={(e) => handleSettingChange('APP_NAME', e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2 px-3 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Default Currency Code
            </label>
            <input
              type="text"
              value={settings.DEFAULT_CURRENCY}
              onChange={(e) => handleSettingChange('DEFAULT_CURRENCY', e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2 px-3 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Currency Symbol
            </label>
            <input
              type="text"
              value={settings.CURRENCY_SYMBOL}
              onChange={(e) => handleSettingChange('CURRENCY_SYMBOL', e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2 px-3 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Timezone
            </label>
            <input
              type="text"
              value={settings.TIMEZONE}
              onChange={(e) => handleSettingChange('TIMEZONE', e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2 px-3 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Default Due Days (Grace Period)
            </label>
            <input
              type="number"
              min="1"
              max="60"
              value={settings.BILL_DUE_DAYS}
              onChange={(e) => handleSettingChange('BILL_DUE_DAYS', e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2 px-3 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              UPI Payee VPA / ID
            </label>
            <input
              type="text"
              placeholder="e.g. vsexpense@okhdfcbank"
              value={settings.UPI_VPA_ID}
              onChange={(e) => handleSettingChange('UPI_VPA_ID', e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2 px-3 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              UPI Payee Name
            </label>
            <input
              type="text"
              value={settings.UPI_PAYEE_NAME}
              onChange={(e) => handleSettingChange('UPI_PAYEE_NAME', e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2 px-3 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              WhatsApp Direct Reminders
            </label>
            <select
              value={settings.ENABLE_WHATSAPP_REMINDERS}
              onChange={(e) => handleSettingChange('ENABLE_WHATSAPP_REMINDERS', e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2 px-3 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
            >
              <option value="true">Enabled (1-Click wa.me deep links)</option>
              <option value="false">Disabled</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Voucher Receipt Generation
            </label>
            <select
              value={settings.AUTO_GENERATE_RECEIPTS}
              onChange={(e) => handleSettingChange('AUTO_GENERATE_RECEIPTS', e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2 px-3 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
            >
              <option value="true">Enabled (Printable vouchers)</option>
              <option value="false">Disabled</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
            WhatsApp Template Message
          </label>
          <textarea
            rows="2"
            value={settings.WHATSAPP_MESSAGE_TEMPLATE}
            onChange={(e) => handleSettingChange('WHATSAPP_MESSAGE_TEMPLATE', e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
          />
          <p className="text-[11px] text-slate-500 mt-1">
            Placeholders: {'{memberName}'}, {'{billTitle}'}, {'{billMonth}'}, {'{amount}'}, {'{dueDate}'}, {'{upiId}'}
          </p>
        </div>
      </form>

      {/* Backup & Disaster Recovery Card */}
      <div className="glass-card rounded-2xl p-6 border border-slate-800 space-y-4">
        <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
          <Database className="w-5 h-5 text-indigo-400" /> Backup, Export & Disaster Recovery
        </h3>
        <p className="text-xs text-slate-400">
          Create encrypted JSON snapshots of all houses, rooms, members, bills, allocations, payments, and system configurations.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Download className="w-5 h-5 text-indigo-400" />
                <h4 className="font-bold text-slate-200 text-sm">Export Full System Snapshot</h4>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Downloads a complete JSON representation of all data entities for safe archival or migration.
              </p>
            </div>
            <button
              onClick={handleExportBackup}
              disabled={exporting}
              className="mt-4 px-4 py-2 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 text-xs font-bold flex items-center justify-center gap-2 transition-all self-start"
            >
              <Download className="w-4 h-4" />
              {exporting ? 'Generating JSON...' : 'Export JSON Backup'}
            </button>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Upload className="w-5 h-5 text-amber-400" />
                <h4 className="font-bold text-slate-200 text-sm">Restore from Backup Archive</h4>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Upload a verified VS Expense JSON backup file to restore records and categories.
              </p>
            </div>
            <label className="mt-4 px-4 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 text-xs font-bold flex items-center justify-center gap-2 transition-all self-start cursor-pointer">
              <Upload className="w-4 h-4" />
              {importing ? 'Restoring Archive...' : 'Select JSON Backup'}
              <input type="file" accept=".json" onChange={handleImportBackup} className="hidden" disabled={importing} />
            </label>
          </div>
        </div>
      </div>

      {/* Admin Profile & Password Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Admin Profile */}
        <div className="glass-card rounded-2xl p-6 border border-slate-800">
          <h3 className="text-base font-bold text-slate-100 flex items-center gap-2 mb-4">
            <User className="w-5 h-5 text-emerald-400" /> Administrator Profile
          </h3>

          <div className="space-y-3 text-xs text-slate-300">
            <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800">
              <span className="text-slate-500 font-medium">Username</span>
              <p className="font-bold text-slate-100 text-sm mt-0.5">{user?.username || 'admin'}</p>
            </div>
            <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800">
              <span className="text-slate-500 font-medium">Full Name</span>
              <p className="font-bold text-slate-100 text-sm mt-0.5">{user?.fullName || 'VS Expense Administrator'}</p>
            </div>
            <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800">
              <span className="text-slate-500 font-medium">Email</span>
              <p className="font-bold text-slate-100 text-sm mt-0.5">{user?.email || 'admin@vsexpense.in'}</p>
            </div>
            <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800">
              <span className="text-slate-500 font-medium">System Role</span>
              <p className="font-bold text-emerald-400 text-sm mt-0.5">ROLE_ADMIN (Superuser)</p>
            </div>
          </div>
        </div>

        {/* Change Password */}
        <div className="glass-card rounded-2xl p-6 border border-slate-800">
          <h3 className="text-base font-bold text-slate-100 flex items-center gap-2 mb-4">
            <KeyRound className="w-5 h-5 text-teal-400" /> Change Password
          </h3>

          <form onSubmit={handlePasswordChange} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                Current Password *
              </label>
              <input
                type="password"
                required
                placeholder="••••••••••••"
                value={passwordData.currentPassword}
                onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2 px-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                New Password *
              </label>
              <input
                type="password"
                required
                minLength={6}
                placeholder="••••••••••••"
                value={passwordData.newPassword}
                onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2 px-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                Confirm New Password *
              </label>
              <input
                type="password"
                required
                minLength={6}
                placeholder="••••••••••••"
                value={passwordData.confirmPassword}
                onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2 px-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <button
              type="submit"
              disabled={changingPass}
              className="mt-2 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold text-xs shadow-md flex items-center gap-2"
            >
              {changingPass && <Loader2 className="w-4 h-4 animate-spin" />}
              Update Password
            </button>
          </form>
        </div>
      </div>

      {/* Database Tools & Sample Data Operations */}
      <div className="glass-card rounded-2xl p-6 border border-slate-800 space-y-4">
        <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
          <Database className="w-5 h-5 text-indigo-400" /> Database Maintenance & Sample Data
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-5 h-5 text-emerald-400" />
                <h4 className="font-bold text-slate-200 text-sm">Load Sample Demo Dataset</h4>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Populates sample properties (Greenfield Heights Villa, Palm Grove Residency), rooms, residents, categories, historical bills, and payments.
              </p>
            </div>
            <button
              onClick={handleSeedData}
              disabled={seeding}
              className="mt-4 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-emerald-500/30 text-xs font-bold flex items-center justify-center gap-2 transition-all self-start"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {seeding ? 'Seeding Data...' : 'Seed Sample Dataset'}
            </button>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Trash2 className="w-5 h-5 text-rose-400" />
                <h4 className="font-bold text-slate-200 text-sm">Reset Database</h4>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Clears all transactional records (bills, payments, expenses, members) and restores a clean admin environment.
              </p>
            </div>
            <button
              onClick={() => setIsResetOpen(true)}
              className="mt-4 px-4 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-bold flex items-center justify-center gap-2 transition-all self-start"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Reset Database
            </button>
          </div>
        </div>

        {/* System Specs */}
        <div className="pt-4 border-t border-slate-800 text-xs text-slate-400 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <span className="text-slate-500">Backend:</span>
            <p className="font-semibold text-slate-300">Java 25 / Spring Boot 3</p>
          </div>
          <div>
            <span className="text-slate-500">Database:</span>
            <p className="font-semibold text-slate-300">PostgreSQL (Flyway V1/V2/V3)</p>
          </div>
          <div>
            <span className="text-slate-500">Currency:</span>
            <p className="font-semibold text-slate-300">{settings.DEFAULT_CURRENCY} ({settings.CURRENCY_SYMBOL})</p>
          </div>
          <div>
            <span className="text-slate-500">Time Zone:</span>
            <p className="font-semibold text-slate-300">{settings.TIMEZONE}</p>
          </div>
        </div>
      </div>

      {/* Official Help & Support Card */}
      <div className="glass-card rounded-2xl p-6 border border-slate-800 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
          <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-emerald-400" /> Help, Technical Support & Licensing
          </h3>
          <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold">
            Universal Platform
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-emerald-400 mb-2">
                <Mail className="w-4 h-4" />
                <span className="font-bold text-slate-200 text-sm">Customer & Developer Support</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                For questions regarding system customization, multi-property rollouts, bill configuration, or bug reports, please email:
              </p>
              <p className="mt-2 text-sm font-bold text-emerald-400 font-mono">
                vsfreedomsolution@gmail.com
              </p>
            </div>
            <div className="mt-4 flex items-center gap-2">
              <a
                href="mailto:vsfreedomsolution@gmail.com?subject=Support%20Request%20-%20VS%20Expense%20Manager"
                className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold text-xs shadow-md flex items-center gap-1.5 transition-all"
              >
                <Mail className="w-3.5 h-3.5" />
                Email Support
              </a>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText('vsfreedomsolution@gmail.com');
                  success('Email vsfreedomsolution@gmail.com copied to clipboard!');
                }}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 flex items-center gap-1.5 transition-all"
              >
                <Copy className="w-3.5 h-3.5" />
                Copy
              </button>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-teal-400 mb-2">
                <ShieldCheck className="w-4 h-4" />
                <span className="font-bold text-slate-200 text-sm">Product & Ownership</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                VS Expense Manager is a product developed and maintained by <strong className="text-slate-200">VSFreedomSolutions</strong>. All intellectual property, trademarks, and copyright rights reserved worldwide.
              </p>
            </div>
            <div className="mt-4 text-[11px] text-slate-500 pt-2 border-t border-slate-800/80">
              License: Commercial Proprietary &bull; Version 1.0.0
            </div>
          </div>
        </div>
      </div>

      {/* Reset Confirmation Dialog */}
      <ConfirmDialog
        isOpen={isResetOpen}
        onClose={() => setIsResetOpen(false)}
        onConfirm={handleConfirmReset}
        title="Reset Entire Database"
        message="Are you sure you want to reset all houses, rooms, members, bills, payments, and expenses? This will delete all sample records and reset the system to the initial clean state."
        confirmText="Confirm Reset"
        loading={resetting}
      />
    </div>
  );
};

export default Settings;
