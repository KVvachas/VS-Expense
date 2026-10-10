import React, { useState, useEffect } from 'react';
import { auditApi } from '../api/client';
import { useToast } from '../context/ToastContext';
import { formatDateTime } from '../utils/formatters';
import { 
  History, 
  Search, 
  Filter, 
  ShieldCheck, 
  User, 
  Loader2 
} from 'lucide-react';

const AuditLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [actionType, setActionType] = useState('');

  const { error } = useToast();

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const res = await auditApi.getAll({
        actionType: actionType || undefined,
        search: search || undefined,
      });
      setLogs(res.data);
    } catch (err) {
      error('Failed to load audit logs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [actionType, search]);

  const getActionBadgeColor = (type) => {
    switch (type) {
      case 'CREATE':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
      case 'UPDATE':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/30';
      case 'DELETE':
      case 'CANCEL':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/30';
      case 'REVERSE':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
      case 'LOGIN':
        return 'bg-purple-500/10 text-purple-400 border-purple-500/30';
      case 'SEED':
        return 'bg-teal-500/10 text-teal-400 border-teal-500/30';
      default:
        return 'bg-slate-700 text-slate-300 border-slate-600';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-extrabold text-slate-100 tracking-tight">Audit Trail & Security Log</h2>
        <p className="text-xs text-slate-400 mt-1">Immutable chronological ledger of all administrative actions and financial corrections</p>
      </div>

      {/* Filter and Search Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="relative sm:col-span-2">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search audit trail by summary, entity, or administrator..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl py-2.5 pl-10 pr-4 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <select
          value={actionType}
          onChange={(e) => setActionType(e.target.value)}
          className="bg-slate-900/90 border border-slate-700/80 rounded-xl py-2.5 px-3 text-sm text-slate-200 focus:outline-none focus:border-emerald-500 cursor-pointer"
        >
          <option value="">All Action Types</option>
          <option value="CREATE">CREATE</option>
          <option value="UPDATE">UPDATE</option>
          <option value="DELETE">DELETE</option>
          <option value="CANCEL">CANCEL</option>
          <option value="REVERSE">REVERSE</option>
          <option value="LOGIN">LOGIN</option>
          <option value="SEED">SEED</option>
        </select>
      </div>

      {/* Audit Log Timeline */}
      <div className="glass-card rounded-2xl border border-slate-800 overflow-hidden">
        {loading ? (
          <div className="flex justify-center p-12">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
          </div>
        ) : logs.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <History className="w-12 h-12 mx-auto text-slate-600 mb-3" />
            <p className="text-base font-semibold text-slate-300">No audit logs found</p>
            <p className="text-xs mt-1">System events, bill creation, reversals, and edits will appear here.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-800/80">
            {logs.map((log) => (
              <div key={log.id} className="p-4 hover:bg-slate-800/30 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="flex items-start gap-3">
                  <span className={`px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider text-[10px] border shrink-0 mt-0.5 ${getActionBadgeColor(log.actionType)}`}>
                    {log.actionType}
                  </span>
                  <div>
                    <p className="font-semibold text-slate-100 text-sm">{log.summary}</p>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-slate-400 text-[11px] mt-1">
                      <span>Entity: <strong className="text-slate-300">{log.entityName}</strong> (#{log.entityId})</span>
                      <span>By: <strong className="text-emerald-400">{log.adminUsername}</strong></span>
                      {log.details && (
                        <span className="text-slate-500 italic">({log.details})</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="text-left sm:text-right text-[11px] text-slate-500 whitespace-nowrap shrink-0">
                  {formatDateTime(log.createdAt)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AuditLogs;
