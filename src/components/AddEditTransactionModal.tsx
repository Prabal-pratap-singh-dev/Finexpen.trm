import React, { useState, useEffect } from 'react';
import { X, Sparkles, Plus, Save, Loader2, Check } from 'lucide-react';
import { Transaction, Category, PaymentMethod, FlagStatus, Status } from '../types';

interface AddEditTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (txn: Partial<Transaction>) => void;
  initialTxn?: Transaction | null;
  darkMode: boolean;
}

export const AddEditTransactionModal: React.FC<AddEditTransactionModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialTxn,
  darkMode
}) => {
  const [merchant, setMerchant] = useState<string>('');
  const [amount, setAmount] = useState<string>('');
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [category, setCategory] = useState<Category>('Software');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Corporate Amex');
  const [status, setStatus] = useState<Status>('Cleared');
  const [isRecurring, setIsRecurring] = useState<boolean>(false);
  const [flagStatus, setFlagStatus] = useState<FlagStatus>('Normal');
  const [notes, setNotes] = useState<string>('');
  const [receiptAttached, setReceiptAttached] = useState<boolean>(true);

  // Auto-tag state
  const [autoTagging, setAutoTagging] = useState<boolean>(false);
  const [autoTagResult, setAutoTagResult] = useState<string | null>(null);

  useEffect(() => {
    if (initialTxn) {
      setMerchant(initialTxn.merchant);
      setAmount(initialTxn.amount.toString());
      setDate(initialTxn.date);
      setCategory(initialTxn.category);
      setPaymentMethod(initialTxn.paymentMethod);
      setStatus(initialTxn.status);
      setIsRecurring(initialTxn.isRecurring);
      setFlagStatus(initialTxn.flagStatus);
      setNotes(initialTxn.notes || '');
      setReceiptAttached(initialTxn.receiptAttached);
    } else {
      setMerchant('');
      setAmount('');
      setDate(new Date().toISOString().split('T')[0]);
      setCategory('Software');
      setPaymentMethod('Corporate Amex');
      setStatus('Cleared');
      setIsRecurring(false);
      setFlagStatus('Normal');
      setNotes('');
      setReceiptAttached(true);
    }
    setAutoTagResult(null);
  }, [initialTxn, isOpen]);

  if (!isOpen) return null;

  const handleAutoTag = async () => {
    if (!merchant) return;
    setAutoTagging(true);
    setAutoTagResult(null);

    try {
      const res = await fetch('/api/ai/autotag', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          merchant,
          amount: parseFloat(amount) || 0,
          notes
        })
      });

      const data = await res.json();
      if (data.category) setCategory(data.category);
      if (data.paymentMethod) setPaymentMethod(data.paymentMethod);
      if (typeof data.isRecurring === 'boolean') setIsRecurring(data.isRecurring);
      if (data.flagStatus) setFlagStatus(data.flagStatus);

      setAutoTagResult(`Auto-tagged as ${data.category} (${data.paymentMethod})`);
    } catch (err) {
      console.error('Auto-tag error:', err);
    } finally {
      setAutoTagging(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) return;

    onSave({
      id: initialTxn ? initialTxn.id : `TXN-${Math.floor(1000 + Math.random() * 9000)}`,
      merchant,
      amount: numAmount,
      date,
      category,
      paymentMethod,
      status,
      isRecurring,
      flagStatus,
      notes,
      receiptAttached
    });

    onClose();
  };

  const CATEGORIES: Category[] = [
    'Software', 'Dining', 'Travel', 'Utilities', 'Shopping',
    'Marketing', 'Healthcare', 'Payroll', 'Office Setup', 'Miscellaneous'
  ];

  const PAYMENT_METHODS: PaymentMethod[] = [
    'Corporate Amex', 'Visa Business', 'Bank Transfer (ACH)', 'PayPal Corporate', 'Petty Cash'
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <div className={`max-w-lg w-full p-6 rounded-2xl border shadow-2xl relative max-h-[90vh] overflow-y-auto ${
        darkMode ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
      }`}>
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-200"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-2 text-emerald-400 mb-6">
          <Plus className="w-5 h-5" />
          <h2 className="text-lg font-bold">
            {initialTxn ? 'Edit Expense Record' : 'Record New Expense'}
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs font-sans">
          
          {/* Merchant Name & AI Auto-tag Button */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="font-semibold text-slate-400 uppercase tracking-wider text-[10px]">
                Vendor / Merchant Name
              </label>

              <button
                type="button"
                onClick={handleAutoTag}
                disabled={autoTagging || !merchant}
                className="flex items-center space-x-1 text-[11px] text-emerald-400 hover:underline font-bold disabled:opacity-40"
              >
                {autoTagging ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                <span>Auto-Tag with AI</span>
              </button>
            </div>

            <input
              type="text"
              required
              placeholder="e.g. AWS Cloud, Sweetgreen, Delta Air Lines..."
              value={merchant}
              onChange={(e) => setMerchant(e.target.value)}
              className={`w-full p-2.5 rounded-xl border ${
                darkMode ? 'bg-slate-950 border-slate-800 text-slate-100' : 'bg-slate-50 border-slate-200 text-slate-900'
              }`}
            />

            {autoTagResult && (
              <p className="text-[11px] text-emerald-400 mt-1 flex items-center space-x-1 font-mono">
                <Check className="w-3 h-3" />
                <span>{autoTagResult}</span>
              </p>
            )}
          </div>

          {/* Amount & Date */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-400 uppercase tracking-wider text-[10px] mb-1">
                Amount ($)
              </label>
              <input
                type="number"
                step="0.01"
                required
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className={`w-full p-2.5 rounded-xl border font-mono font-bold ${
                  darkMode ? 'bg-slate-950 border-slate-800 text-slate-100' : 'bg-slate-50 border-slate-200 text-slate-900'
                }`}
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-400 uppercase tracking-wider text-[10px] mb-1">
                Transaction Date
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className={`w-full p-2.5 rounded-xl border font-mono ${
                  darkMode ? 'bg-slate-950 border-slate-800 text-slate-100' : 'bg-slate-50 border-slate-200 text-slate-900'
                }`}
              />
            </div>
          </div>

          {/* Category & Payment Method */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-400 uppercase tracking-wider text-[10px] mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
                className={`w-full p-2.5 rounded-xl border font-mono ${
                  darkMode ? 'bg-slate-950 border-slate-800 text-slate-100' : 'bg-slate-50 border-slate-200 text-slate-900'
                }`}
              >
                {CATEGORIES.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-400 uppercase tracking-wider text-[10px] mb-1">
                Payment Method
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                className={`w-full p-2.5 rounded-xl border font-mono ${
                  darkMode ? 'bg-slate-950 border-slate-800 text-slate-100' : 'bg-slate-50 border-slate-200 text-slate-900'
                }`}
              >
                {PAYMENT_METHODS.map(pm => (
                  <option key={pm} value={pm}>{pm}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Status & Flag Status */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-400 uppercase tracking-wider text-[10px] mb-1">
                Reconciliation Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as Status)}
                className={`w-full p-2.5 rounded-xl border font-mono ${
                  darkMode ? 'bg-slate-950 border-slate-800 text-slate-100' : 'bg-slate-50 border-slate-200 text-slate-900'
                }`}
              >
                <option value="Cleared">Cleared</option>
                <option value="Pending">Pending</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-400 uppercase tracking-wider text-[10px] mb-1">
                Risk Flag Status
              </label>
              <select
                value={flagStatus}
                onChange={(e) => setFlagStatus(e.target.value as FlagStatus)}
                className={`w-full p-2.5 rounded-xl border font-mono ${
                  darkMode ? 'bg-slate-950 border-slate-800 text-slate-100' : 'bg-slate-50 border-slate-200 text-slate-900'
                }`}
              >
                <option value="Normal">Normal</option>
                <option value="Critical Anomaly">Critical Anomaly</option>
                <option value="Suspicious Price Spike">Suspicious Price Spike</option>
                <option value="Unusual Frequency">Unusual Frequency</option>
                <option value="Duplicate Suspect">Duplicate Suspect</option>
              </select>
            </div>
          </div>

          {/* Checkboxes */}
          <div className="flex items-center space-x-6 pt-2 font-mono text-xs">
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isRecurring}
                onChange={(e) => setIsRecurring(e.target.checked)}
                className="rounded text-emerald-500 focus:ring-emerald-500/40"
              />
              <span>Recurring Vendor Subscription</span>
            </label>

            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="checkbox"
                checked={receiptAttached}
                onChange={(e) => setReceiptAttached(e.target.checked)}
                className="rounded text-emerald-500 focus:ring-emerald-500/40"
              />
              <span>Receipt Document Attached</span>
            </label>
          </div>

          {/* Notes */}
          <div>
            <label className="block font-semibold text-slate-400 uppercase tracking-wider text-[10px] mb-1">
              Audit Notes & Justification
            </label>
            <textarea
              rows={2}
              placeholder="Add PO number, cost center justification, or audit notes..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className={`w-full p-2.5 rounded-xl border ${
                darkMode ? 'bg-slate-950 border-slate-800 text-slate-100' : 'bg-slate-50 border-slate-200 text-slate-900'
              }`}
            />
          </div>

          <div className="pt-4 flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl font-semibold border border-slate-700 hover:bg-slate-800 text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm"
            >
              {initialTxn ? 'Save Changes' : 'Record Expense'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
