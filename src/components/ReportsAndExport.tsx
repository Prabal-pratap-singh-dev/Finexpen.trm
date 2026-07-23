import React, { useState, useMemo } from 'react';
import { 
  FileSpreadsheet, 
  Printer, 
  Download, 
  ShieldCheck, 
  AlertCircle, 
  CheckCircle2, 
  FileCheck, 
  RefreshCw, 
  Clock, 
  DollarSign, 
  PieChart
} from 'lucide-react';
import { Transaction, CategoryBudget, DataHealthReport } from '../types';
import { formatCurrency } from '../utils/formatters';

interface ReportsAndExportProps {
  transactions: Transaction[];
  budgets: CategoryBudget[];
  darkMode: boolean;
  onAutoHealData: () => void;
}

export const ReportsAndExport: React.FC<ReportsAndExportProps> = ({
  transactions,
  budgets,
  darkMode,
  onAutoHealData
}) => {
  const [selectedFields, setSelectedFields] = useState<string[]>([
    'id', 'date', 'merchant', 'category', 'paymentMethod', 'amount', 'status', 'flagStatus'
  ]);

  // Compute Data Health Report
  const healthReport: DataHealthReport = useMemo(() => {
    const totalRecords = transactions.length;
    if (totalRecords === 0) {
      return {
        totalRecords: 0,
        missingReceiptsCount: 0,
        missingReceiptsPercent: 0,
        pendingCount: 0,
        pendingAmount: 0,
        flaggedCount: 0,
        flaggedAmount: 0,
        duplicateCandidatesCount: 0,
        dataQualityScore: 100
      };
    }

    const missingReceipts = transactions.filter(t => !t.receiptAttached);
    const pending = transactions.filter(t => t.status === 'Pending');
    const flagged = transactions.filter(t => t.flagStatus !== 'Normal');
    const duplicates = transactions.filter(t => t.flagStatus === 'Duplicate Suspect');

    const missingPercent = Math.round((missingReceipts.length / totalRecords) * 100);
    const flaggedPercent = Math.round((flagged.length / totalRecords) * 100);

    // Score deduction
    let score = 100 - (missingPercent * 0.3) - (flaggedPercent * 0.5);
    score = Math.max(0, Math.min(100, Math.round(score)));

    return {
      totalRecords,
      missingReceiptsCount: missingReceipts.length,
      missingReceiptsPercent: missingPercent,
      pendingCount: pending.length,
      pendingAmount: pending.reduce((s, t) => s + t.amount, 0),
      flaggedCount: flagged.length,
      flaggedAmount: flagged.reduce((s, t) => s + t.amount, 0),
      duplicateCandidatesCount: duplicates.length,
      dataQualityScore: score
    };
  }, [transactions]);

  // Execute CSV Export
  const triggerCSVDownload = () => {
    const headers = selectedFields.map(f => f.toUpperCase());
    const rows = transactions.map(t => {
      return selectedFields.map(f => {
        const val = (t as any)[f];
        if (typeof val === 'string') return `"${val.replace(/"/g, '""')}"`;
        return val;
      });
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Finexpen_trm_Executive_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Executive Print Action
  const handlePrint = () => {
    window.print();
  };

  const totalSpent = transactions.reduce((s, t) => s + t.amount, 0);

  return (
    <div className="space-y-8 pb-12 font-sans">
      
      {/* Printable Executive Summary Card */}
      <div className={`p-8 rounded-2xl border transition-all ${
        darkMode ? 'bg-slate-900/80 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
      }`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-6 mb-6">
          <div>
            <div className="flex items-center space-x-2">
              <FileSpreadsheet className="w-5 h-5 text-emerald-400" />
              <h2 className="text-xl font-bold tracking-tight">Executive Financial Audit & Print Statement</h2>
            </div>
            <p className="text-xs text-slate-400 mt-1">Official monthly corporate expenditure audit snapshot</p>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={handlePrint}
              className="flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all"
            >
              <Printer className="w-4 h-4 text-emerald-400" />
              <span>Print Executive Summary</span>
            </button>

            <button
              onClick={triggerCSVDownload}
              className="flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm transition-all"
            >
              <Download className="w-4 h-4" />
              <span>Instant CSV Export</span>
            </button>
          </div>
        </div>

        {/* Audit High Level Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8 font-mono text-xs">
          <div className={`p-4 rounded-xl border ${darkMode ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
            <span className="text-slate-400 block text-[10px] uppercase tracking-wider mb-1">TOTAL AUDITED OUTFLOW</span>
            <strong className="text-lg text-slate-100">{formatCurrency(totalSpent)}</strong>
            <span className="text-[10px] text-slate-500 block mt-1">{transactions.length} Verified Records</span>
          </div>

          <div className={`p-4 rounded-xl border ${darkMode ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
            <span className="text-slate-400 block text-[10px] uppercase tracking-wider mb-1">PENDING RECONCILIATION</span>
            <strong className="text-lg text-amber-400">{formatCurrency(healthReport.pendingAmount)}</strong>
            <span className="text-[10px] text-slate-500 block mt-1">{healthReport.pendingCount} Pending Invoices</span>
          </div>

          <div className={`p-4 rounded-xl border ${darkMode ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
            <span className="text-slate-400 block text-[10px] uppercase tracking-wider mb-1">FLAGGED ANOMALIES VALUE</span>
            <strong className="text-lg text-rose-400">{formatCurrency(healthReport.flaggedAmount)}</strong>
            <span className="text-[10px] text-slate-500 block mt-1">{healthReport.flaggedCount} Risk Triggers</span>
          </div>

          <div className={`p-4 rounded-xl border ${darkMode ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
            <span className="text-slate-400 block text-[10px] uppercase tracking-wider mb-1">DATA QUALITY SCORE</span>
            <strong className="text-lg text-emerald-400">{healthReport.dataQualityScore} / 100</strong>
            <span className="text-[10px] text-slate-500 block mt-1">Audit Compliance Level</span>
          </div>
        </div>

        {/* Category Allocation Table */}
        <div className="mb-6">
          <h3 className="font-bold text-sm mb-3">Category Expense Breakdown & Pacing Analysis</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className={`border-b text-[10px] uppercase text-slate-400 ${darkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                <tr>
                  <th className="p-3">Category</th>
                  <th className="p-3 text-right">Actual Spent</th>
                  <th className="p-3 text-right">Monthly Ceiling</th>
                  <th className="p-3 text-right">EOM AI Forecast</th>
                  <th className="p-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {budgets.map((b) => (
                  <tr key={b.category}>
                    <td className="p-3 font-bold text-slate-200">{b.category}</td>
                    <td className="p-3 text-right text-slate-100">{formatCurrency(b.spent)}</td>
                    <td className="p-3 text-right text-slate-400">{formatCurrency(b.monthlyLimit)}</td>
                    <td className="p-3 text-right text-emerald-400">{formatCurrency(b.projectedEndMonth)}</td>
                    <td className="p-3 text-center">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        b.spent > b.monthlyLimit ? 'bg-rose-500/20 text-rose-400' : 'bg-emerald-500/20 text-emerald-400'
                      }`}>
                        {b.spent > b.monthlyLimit ? 'EXCEEDED' : 'WITHIN LIMIT'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Data Health & Quality Audit Panel */}
      <div className={`p-6 rounded-2xl border transition-all ${
        darkMode ? 'bg-slate-900/80 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
      }`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-teal-500/20 text-teal-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-tight">Data Health & Audit Readiness</h2>
              <p className="text-xs text-slate-400">Detect missing receipts, untagged categories, or unverified ACH records</p>
            </div>
          </div>

          <button
            onClick={onAutoHealData}
            className="flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-500 text-white shadow-sm transition-all self-start sm:self-auto"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Auto-Heal Receipts & Tagging</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className={`p-4 rounded-xl border flex items-center space-x-3 ${darkMode ? 'bg-slate-950/40 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
            <FileCheck className="w-8 h-8 text-indigo-400 shrink-0" />
            <div>
              <strong className="text-sm font-bold block">{healthReport.missingReceiptsCount} Records</strong>
              <span className="text-xs text-slate-400">Missing Attached Receipt Documents ({healthReport.missingReceiptsPercent}%)</span>
            </div>
          </div>

          <div className={`p-4 rounded-xl border flex items-center space-x-3 ${darkMode ? 'bg-slate-950/40 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
            <Clock className="w-8 h-8 text-amber-400 shrink-0" />
            <div>
              <strong className="text-sm font-bold block">{healthReport.pendingCount} Pending Invoices</strong>
              <span className="text-xs text-slate-400">Awaiting Bank ACH Clearing</span>
            </div>
          </div>

          <div className={`p-4 rounded-xl border flex items-center space-x-3 ${darkMode ? 'bg-slate-950/40 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
            <AlertCircle className="w-8 h-8 text-rose-400 shrink-0" />
            <div>
              <strong className="text-sm font-bold block">{healthReport.duplicateCandidatesCount} Candidates</strong>
              <span className="text-xs text-slate-400">Duplicate Vendor Charges Flagged</span>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};
