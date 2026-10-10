import React, { useState } from 'react';
import Modal from './Modal';
import { 
  HelpCircle, 
  Mail, 
  Copy, 
  Check, 
  ExternalLink, 
  ShieldCheck, 
  BookOpen, 
  MessageSquare,
  FileText
} from 'lucide-react';
import { useToast } from '../context/ToastContext';

const HelpModal = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);
  const { success } = useToast();
  const supportEmail = 'vsfreedomsolution@gmail.com';

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(supportEmail);
    setCopied(true);
    success('Support email copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="VS Expense Manager - Help & Support"
      maxWidth="max-w-lg"
    >
      <div className="space-y-5">
        {/* Header Support Card */}
        <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-950/40 via-teal-950/30 to-slate-900 border border-emerald-500/30 flex items-start gap-4">
          <div className="p-3 rounded-xl bg-emerald-500/20 text-emerald-400 shrink-0">
            <Mail className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-100">Official Customer & Technical Support</h4>
            <p className="text-xs text-slate-400 mt-1">
              Have questions, issues, or need help configuring houses, bills, or resident accounts? Reach out to our dedicated support team directly.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <a
                href={`mailto:${supportEmail}?subject=Support%20Request%20-%20VS%20Expense%20Manager`}
                className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center gap-1.5 transition-all shadow-md"
              >
                <Mail className="w-3.5 h-3.5" />
                {supportEmail}
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-medium border border-slate-700 flex items-center gap-1 transition-all"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>
        </div>

        {/* Quick Help Guide */}
        <div className="space-y-3">
          <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-emerald-400" /> Quick Reference Guide
          </h5>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
              <p className="font-bold text-slate-200">1. Managing Properties</p>
              <p className="text-slate-400 text-[11px] mt-0.5">
                Go to <strong className="text-emerald-400">Houses</strong> to view properties, configure rooms, and assign residents.
              </p>
            </div>
            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
              <p className="font-bold text-slate-200">2. Generating Monthly Bills</p>
              <p className="text-slate-400 text-[11px] mt-0.5">
                Go to <strong className="text-emerald-400">Bills & Splits</strong> to generate rent, utilities, food, or custom expense splits.
              </p>
            </div>
            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
              <p className="font-bold text-slate-200">3. Recording Member Payments</p>
              <p className="text-slate-400 text-[11px] mt-0.5">
                Use <strong className="text-emerald-400">Payments</strong> or click "+ Collect Payment" on dashboard to issue paid receipts.
              </p>
            </div>
            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
              <p className="font-bold text-slate-200">4. Resident Direct Access</p>
              <p className="text-slate-400 text-[11px] mt-0.5">
                Residents log in directly using their 10-digit mobile number to view outstanding dues, scan UPI QR, and download receipts.
              </p>
            </div>
          </div>
        </div>

        {/* Company & Licensing Info */}
        <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <div>
              <p className="font-semibold text-slate-300">A product of VSFreedomSolutions</p>
              <p className="text-[10px] text-slate-500">Universal Shared Living Platform &bull; All Rights Reserved</p>
            </div>
          </div>
          <a
            href="mailto:vsfreedomsolution@gmail.com"
            className="text-[11px] font-bold text-emerald-400 hover:underline flex items-center gap-1"
          >
            Email Support <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        {/* Footer */}
        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-all"
          >
            Got it, thanks
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default HelpModal;
