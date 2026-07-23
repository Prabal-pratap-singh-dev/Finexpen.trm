import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Filter, 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Trash2, 
  Edit3, 
  Paperclip, 
  Download, 
  CheckCircle, 
  Clock, 
  X, 
  ShieldAlert, 
  ArrowUpDown, 
  SlidersHorizontal,
  FileCheck
} from 'lucide-react';
import { Transaction, Category, PaymentMethod, FlagStatus, FilterOptions } from '../types';
import { formatCurrency, getCategoryColor, getFlagStatusBadge } from '../utils/formatters';

interface TransactionLedgerProps {
  transactions: Transaction[];
  darkMode: boolean;
  onOpenAddModal: () => void;
  onEditTransaction: (txn: Transaction) => void;
  onDeleteTransaction: (id: string) => void;
  onDeleteBulkTransactions: (ids: string[]) => void;
  onUpdateBulkStatus: (ids: string[], status: 'Cleared' | 'Pending') => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
}

export const TransactionLedger: React.FC<TransactionLedgerProps> = ({
  transactions,
  darkMode,
  onOpenAddModal,
  onEditTransaction,
  onDeleteTransaction,
  onDeleteBulkTransactions,
  onUpdateBulkStatus,
  searchQuery,
  setSearchQuery
}) => {
  // Pagination State
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(25);

  // Sorting State
  const [sortField, setSortField] = useState<'date' | 'amount' | 'merchant' | 'category'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Selected Row IDs for Bulk Actions
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Receipt Modal State
  const [activeReceiptTxn, setActiveReceiptTxn] = useState<Transaction | null>(null);

  // Advanced Filters State
  const [filterDrawerOpen, setFilterDrawerOpen] = useState<boolean>(false);
  const [filters, setFilters] = useState<FilterOptions>({
    search: searchQuery,
    categories: [],
    paymentMethods: [],
    flagStatuses: [],
    minAmount: '',
    maxAmount: '',
    startDate: '',
    endDate: '',
    status: 'All'
  });

  const ALL_CATEGORIES: Category[] = [
    'Software', 'Dining', 'Travel', 'Utilities', 'Shopping',
    'Marketing', 'Healthcare', 'Payroll', 'Office Setup', 'Miscellaneous'
  ];

  const ALL_PAYMENT_METHODS: PaymentMethod[] = [
    'Corporate Amex', 'Visa Business', 'Bank Transfer (ACH)', 'PayPal Corporate', 'Petty Cash'
  ];

  const ALL_FLAG_STATUSES: FlagStatus[] = [
    'Normal', 'Critical Anomaly', 'Suspicious Price Spike', 'Unusual Frequency', 'Duplicate Suspect'
  ];

  // Filtering Logic
  const filteredTransactions = useMemo(() => {
    return transactions.filter((t) => {
      // Global Search Match
      const q = (searchQuery || filters.search).toLowerCase();
      if (q) {
        const matchMerchant = t.merchant.toLowerCase().includes(q);
        const matchCategory = t.category.toLowerCase().includes(q);
        const matchNotes = t.notes?.toLowerCase().includes(q) || false;
        const matchId = t.id.toLowerCase().includes(q);
        if (!matchMerchant && !matchCategory && !matchNotes && !matchId) return false;
      }

      // Categories
      if (filters.categories.length > 0 && !filters.categories.includes(t.category)) {
        return false;
      }

      // Payment Methods
      if (filters.paymentMethods.length > 0 && !filters.paymentMethods.includes(t.paymentMethod)) {
        return false;
      }

      // Flag Statuses
      if (filters.flagStatuses.length > 0 && !filters.flagStatuses.includes(t.flagStatus)) {
        return false;
      }

      // Status
      if (filters.status !== 'All' && t.status !== filters.status) {
        return false;
      }

      // Min/Max Amount
      if (filters.minAmount !== '' && t.amount < parseFloat(filters.minAmount)) {
        return false;
      }
      if (filters.maxAmount !== '' && t.amount > parseFloat(filters.maxAmount)) {
        return false;
      }

      // Date Range
      if (filters.startDate && new Date(t.date) < new Date(filters.startDate)) {
        return false;
      }
      if (filters.endDate && new Date(t.date) > new Date(filters.endDate)) {
        return false;
      }

      return true;
    });
  }, [transactions, searchQuery, filters]);

  // Sorted Transactions
  const sortedTransactions = useMemo(() => {
    return [...filteredTransactions].sort((a, b) => {
      let valA: any = a[sortField];
      let valB: any = b[sortField];

      if (sortField === 'date') {
        valA = new Date(a.date).getTime();
        valB = new Date(b.date).getTime();
      } else if (typeof valA === 'string') {
        valA = valA.toLowerCase();
        valB = valB.toLowerCase();
      }

      if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
      if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });
  }, [filteredTransactions, sortField, sortOrder]);

  // Paginated Data
  const totalPages = Math.ceil(sortedTransactions.length / itemsPerPage) || 1;
  const paginatedTransactions = useMemo(() => {
    const startIdx = (currentPage - 1) * itemsPerPage;
    return sortedTransactions.slice(startIdx, startIdx + itemsPerPage);
  }, [sortedTransactions, currentPage, itemsPerPage]);

  // Toggle Selection
  const toggleSelectAll = () => {
    if (selectedIds.size === paginatedTransactions.length && paginatedTransactions.length > 0) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(paginatedTransactions.map(t => t.id)));
    }
  };

  const toggleSelectOne = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  // Export Selected or All Filtered to CSV
  const handleExportCSV = (dataset: Transaction[]) => {
    const headers = ['ID', 'Date', 'Merchant', 'Category', 'Payment Method', 'Amount', 'Status', 'Flag Status', 'Notes'];
    const rows = dataset.map(t => [
      t.id,
      t.date,
      `"${t.merchant.replace(/"/g, '""')}"`,
      t.category,
      t.paymentMethod,
      t.amount.toFixed(2),
      t.status,
      t.flagStatus,
      `"${(t.notes || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `FinTerminal_Ledger_Export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Clear Filters
  const resetFilters = () => {
    setSearchQuery('');
    setFilters({
      search: '',
      categories: [],
      paymentMethods: [],
      flagStatuses: [],
      minAmount: '',
      maxAmount: '',
      startDate: '',
      endDate: '',
      status: 'All'
    });
  };

  const activeFilterCount = (filters.categories.length + filters.paymentMethods.length + filters.flagStatuses.length + (filters.minAmount ? 1 : 0) + (filters.maxAmount ? 1 : 0) + (filters.startDate ? 1 : 0) + (filters.endDate ? 1 : 0) + (filters.status !== 'All' ? 1 : 0));

  return (
    <div className="space-y-6 pb-12 font-sans">
      
      {/* Top Filter Bar & Controls */}
      <div className={`p-5 rounded-2xl border transition-all ${
        darkMode ? 'bg-slate-900/80 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
      }`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          {/* Left: Search input & Filter Drawer Toggle */}
          <div className="flex items-center space-x-3 flex-1">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search ledger by merchant, notes, category, or ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full pl-10 pr-4 py-2 text-xs rounded-xl border transition-all focus:outline-none focus:ring-2 ${
                  darkMode 
                    ? 'bg-slate-950 border-slate-800 text-slate-100 placeholder-slate-500 focus:ring-emerald-500/40' 
                    : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400 focus:ring-emerald-500/40'
                }`}
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-200"
                >
                  Clear
                </button>
              )}
            </div>

            <button
              onClick={() => setFilterDrawerOpen(!filterDrawerOpen)}
              className={`flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                activeFilterCount > 0
                  ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                  : darkMode ? 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800' : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span className="hidden sm:inline">Filters</span>
              {activeFilterCount > 0 && (
                <span className="px-1.5 py-0.2 text-[10px] font-bold rounded-full bg-emerald-500 text-slate-950 font-mono">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>

          {/* Right: Actions (Add, Export CSV) */}
          <div className="flex items-center space-x-2 shrink-0">
            <button
              onClick={() => handleExportCSV(sortedTransactions)}
              className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                darkMode ? 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800' : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <Download className="w-4 h-4 text-emerald-400" />
              <span>Export CSV</span>
            </button>

            <button
              onClick={onOpenAddModal}
              className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Add Record</span>
            </button>
          </div>

        </div>

        {/* Expandable Advanced Filter Panel */}
        {filterDrawerOpen && (
          <div className={`mt-4 pt-4 border-t space-y-4 ${darkMode ? 'border-slate-800' : 'border-slate-200'}`}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              
              {/* Category Multi-select */}
              <div>
                <label className="block text-[11px] font-medium text-slate-400 mb-1.5 uppercase tracking-wider">
                  Filter Categories ({filters.categories.length})
                </label>
                <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto p-1.5 rounded-xl border border-slate-800 bg-slate-950/40">
                  {ALL_CATEGORIES.map(cat => {
                    const isSel = filters.categories.includes(cat);
                    return (
                      <button
                        key={cat}
                        onClick={() => {
                          const next = isSel 
                            ? filters.categories.filter(c => c !== cat)
                            : [...filters.categories, cat];
                          setFilters({ ...filters, categories: next });
                        }}
                        className={`px-2 py-0.5 text-[10px] rounded-lg border font-mono transition-all ${
                          isSel 
                            ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40' 
                            : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Status & Flag */}
              <div>
                <label className="block text-[11px] font-medium text-slate-400 mb-1.5 uppercase tracking-wider">
                  Reconciliation & Flag Status
                </label>
                <select
                  value={filters.status}
                  onChange={(e) => setFilters({ ...filters, status: e.target.value as any })}
                  className={`w-full p-2 text-xs rounded-xl border mb-2 ${
                    darkMode ? 'bg-slate-950 border-slate-800 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-900'
                  }`}
                >
                  <option value="All">All Statuses (Cleared & Pending)</option>
                  <option value="Cleared">Cleared Only</option>
                  <option value="Pending">Pending Only</option>
                </select>

                <select
                  value={filters.flagStatuses[0] || ''}
                  onChange={(e) => setFilters({ ...filters, flagStatuses: e.target.value ? [e.target.value as FlagStatus] : [] })}
                  className={`w-full p-2 text-xs rounded-xl border ${
                    darkMode ? 'bg-slate-950 border-slate-800 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-900'
                  }`}
                >
                  <option value="">All Risk Flags (Normal & Anomalies)</option>
                  {ALL_FLAG_STATUSES.map(f => (
                    <option key={f} value={f}>{f}</option>
                  ))}
                </select>
              </div>

              {/* Price Range */}
              <div>
                <label className="block text-[11px] font-medium text-slate-400 mb-1.5 uppercase tracking-wider">
                  Price Range ($)
                </label>
                <div className="flex items-center space-x-2">
                  <input
                    type="number"
                    placeholder="Min $"
                    value={filters.minAmount}
                    onChange={(e) => setFilters({ ...filters, minAmount: e.target.value })}
                    className={`w-1/2 p-2 text-xs rounded-xl border font-mono ${
                      darkMode ? 'bg-slate-950 border-slate-800 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-900'
                    }`}
                  />
                  <span className="text-slate-500">-</span>
                  <input
                    type="number"
                    placeholder="Max $"
                    value={filters.maxAmount}
                    onChange={(e) => setFilters({ ...filters, maxAmount: e.target.value })}
                    className={`w-1/2 p-2 text-xs rounded-xl border font-mono ${
                      darkMode ? 'bg-slate-950 border-slate-800 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-900'
                    }`}
                  />
                </div>
              </div>

              {/* Date Range */}
              <div>
                <label className="block text-[11px] font-medium text-slate-400 mb-1.5 uppercase tracking-wider">
                  Date Range
                </label>
                <div className="flex items-center space-x-2">
                  <input
                    type="date"
                    value={filters.startDate}
                    onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                    className={`w-1/2 p-1.5 text-xs rounded-xl border font-mono ${
                      darkMode ? 'bg-slate-950 border-slate-800 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-900'
                    }`}
                  />
                  <input
                    type="date"
                    value={filters.endDate}
                    onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                    className={`w-1/2 p-1.5 text-xs rounded-xl border font-mono ${
                      darkMode ? 'bg-slate-950 border-slate-800 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-900'
                    }`}
                  />
                </div>
              </div>

            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={resetFilters}
                className="text-xs text-rose-400 hover:underline font-medium"
              >
                Reset All Filters
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bulk Actions Bar */}
      {selectedIds.size > 0 && (
        <div className="p-3.5 rounded-xl bg-indigo-600 text-white flex items-center justify-between shadow-lg shadow-indigo-600/20 font-mono text-xs">
          <div className="flex items-center space-x-3">
            <span className="font-bold">{selectedIds.size} Records Selected</span>
            <span>|</span>
            <span>Total Value: ${paginatedTransactions.filter(t => selectedIds.has(t.id)).reduce((s, t) => s + t.amount, 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
          </div>

          <div className="flex items-center space-x-2 font-sans">
            <button
              onClick={() => onUpdateBulkStatus(Array.from(selectedIds), 'Cleared')}
              className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold transition-all"
            >
              Mark Cleared
            </button>
            <button
              onClick={() => handleExportCSV(transactions.filter(t => selectedIds.has(t.id)))}
              className="px-3 py-1.5 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white font-medium transition-all"
            >
              Export Selected
            </button>
            <button
              onClick={() => {
                onDeleteBulkTransactions(Array.from(selectedIds));
                setSelectedIds(new Set());
              }}
              className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold transition-all"
            >
              Delete Selected
            </button>
          </div>
        </div>
      )}

      {/* High-Density Transaction Table */}
      <div className={`rounded-2xl border overflow-hidden transition-all ${
        darkMode ? 'bg-slate-900/80 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
      }`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-sans">
            
            {/* Table Header */}
            <thead className={`border-b text-[11px] font-semibold uppercase tracking-wider font-mono ${
              darkMode ? 'bg-slate-950/80 border-slate-800 text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-600'
            }`}>
              <tr>
                <th className="p-3 w-10 text-center">
                  <input
                    type="checkbox"
                    checked={selectedIds.size === paginatedTransactions.length && paginatedTransactions.length > 0}
                    onChange={toggleSelectAll}
                    className="rounded text-emerald-500 focus:ring-emerald-500/40"
                  />
                </th>
                <th 
                  className="p-3 cursor-pointer hover:text-slate-200"
                  onClick={() => {
                    setSortField('date');
                    setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                  }}
                >
                  <div className="flex items-center space-x-1">
                    <span>Date</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th 
                  className="p-3 cursor-pointer hover:text-slate-200"
                  onClick={() => {
                    setSortField('merchant');
                    setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                  }}
                >
                  <div className="flex items-center space-x-1">
                    <span>Merchant / Vendor</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th 
                  className="p-3 cursor-pointer hover:text-slate-200"
                  onClick={() => {
                    setSortField('category');
                    setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                  }}
                >
                  <div className="flex items-center space-x-1">
                    <span>Category</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="p-3">Payment Method</th>
                <th 
                  className="p-3 text-right cursor-pointer hover:text-slate-200"
                  onClick={() => {
                    setSortField('amount');
                    setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                  }}
                >
                  <div className="flex items-center justify-end space-x-1">
                    <span>Amount</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="p-3 text-center">Status</th>
                <th className="p-3 text-center">Flag Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>

            {/* Table Body */}
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {paginatedTransactions.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-slate-400">
                    No transactions match your current search and filter parameters.
                  </td>
                </tr>
              ) : (
                paginatedTransactions.map((txn) => {
                  const flagBadge = getFlagStatusBadge(txn.flagStatus);
                  const isSelected = selectedIds.has(txn.id);
                  const isAnomaly = txn.flagStatus !== 'Normal';

                  return (
                    <tr
                      key={txn.id}
                      className={`transition-all hover:bg-slate-800/30 ${
                        isSelected 
                          ? darkMode ? 'bg-indigo-950/30' : 'bg-indigo-50/50'
                          : isAnomaly 
                            ? darkMode ? 'bg-rose-950/20' : 'bg-rose-50/40' 
                            : ''
                      }`}
                    >
                      {/* Checkbox */}
                      <td className="p-3 text-center">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelectOne(txn.id)}
                          className="rounded text-emerald-500 focus:ring-emerald-500/40"
                        />
                      </td>

                      {/* Date */}
                      <td className="p-3 font-mono text-slate-300 font-medium whitespace-nowrap">
                        {txn.date}
                      </td>

                      {/* Merchant */}
                      <td className="p-3">
                        <div className="font-bold text-slate-950 dark:text-slate-100 flex items-center space-x-2">
                          <span>{txn.merchant}</span>
                          {txn.receiptAttached && (
                            <button
                              onClick={() => setActiveReceiptTxn(txn)}
                              title="Receipt attached - click to view"
                              className="text-slate-500 dark:text-slate-400 hover:text-emerald-500 dark:hover:text-emerald-400"
                            >
                              <Paperclip className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {txn.isRecurring && (
                            <span className="px-1.5 py-0.2 text-[9px] font-mono rounded bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 font-bold">
                              REC
                            </span>
                          )}
                        </div>
                        {txn.notes && (
                          <p className="text-[11px] text-slate-700 dark:text-slate-400 truncate max-w-xs">{txn.notes}</p>
                        )}
                      </td>

                      {/* Category */}
                      <td className="p-3">
                        <span className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold border ${getCategoryColor(txn.category, darkMode)}`}>
                          {txn.category}
                        </span>
                      </td>

                      {/* Payment Method */}
                      <td className="p-3 text-slate-800 dark:text-slate-300 font-mono text-[11px] font-medium">
                        {txn.paymentMethod}
                      </td>

                      {/* Amount */}
                      <td className="p-3 text-right font-mono font-bold text-slate-950 dark:text-slate-100 text-sm">
                        {formatCurrency(txn.amount)}
                      </td>

                      {/* Status */}
                      <td className="p-3 text-center">
                        <span className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                          txn.status === 'Cleared'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                            : 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                        }`}>
                          {txn.status === 'Cleared' ? <CheckCircle className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                          <span>{txn.status}</span>
                        </span>
                      </td>

                      {/* Flag Status */}
                      <td className="p-3 text-center">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${flagBadge.color}`}>
                          {flagBadge.label}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end space-x-1.5">
                          <button
                            onClick={() => onEditTransaction(txn)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-400 hover:bg-slate-800 transition-all"
                            title="Edit Transaction"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => onDeleteTransaction(txn.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-all"
                            title="Delete Transaction"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className={`p-4 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-mono text-xs ${
          darkMode ? 'bg-slate-950/80 border-slate-800 text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-600'
        }`}>
          <div>
            Showing <strong>{(currentPage - 1) * itemsPerPage + 1}</strong> - <strong>{Math.min(currentPage * itemsPerPage, sortedTransactions.length)}</strong> of <strong>{sortedTransactions.length}</strong> records
          </div>

          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <span>Per page:</span>
              <select
                value={itemsPerPage}
                onChange={(e) => {
                  setItemsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className={`p-1 rounded-lg border text-xs ${
                  darkMode ? 'bg-slate-900 border-slate-800 text-slate-200' : 'bg-white border-slate-200 text-slate-900'
                }`}
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>

            <div className="flex items-center space-x-1">
              <button
                onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
                disabled={currentPage === 1}
                className="p-1.5 rounded-lg border disabled:opacity-30 hover:bg-slate-800"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <span className="px-2">Page {currentPage} of {totalPages}</span>

              <button
                onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="p-1.5 rounded-lg border disabled:opacity-30 hover:bg-slate-800"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Receipt Preview Modal */}
      {activeReceiptTxn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className={`max-w-md w-full p-6 rounded-2xl border shadow-2xl relative ${
            darkMode ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
          }`}>
            <button
              onClick={() => setActiveReceiptTxn(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-200"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-2 text-emerald-400 mb-4">
              <FileCheck className="w-5 h-5" />
              <h3 className="font-bold text-base">Receipt Audit Document</h3>
            </div>

            <div className="p-4 rounded-xl border border-dashed border-slate-700 bg-slate-950/40 text-xs font-mono space-y-2 mb-6">
              <div className="flex justify-between border-b border-slate-800 pb-2">
                <span>Vendor:</span>
                <strong className="text-slate-100">{activeReceiptTxn.merchant}</strong>
              </div>
              <div className="flex justify-between border-b border-slate-800 pb-2">
                <span>Transaction ID:</span>
                <span>{activeReceiptTxn.id}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800 pb-2">
                <span>Date Processed:</span>
                <span>{activeReceiptTxn.date}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800 pb-2">
                <span>Category:</span>
                <span>{activeReceiptTxn.category}</span>
              </div>
              <div className="flex justify-between text-emerald-400 font-bold pt-1 text-sm">
                <span>Total Paid:</span>
                <span>{formatCurrency(activeReceiptTxn.amount)}</span>
              </div>
            </div>

            <div className="text-center text-xs text-slate-400">
              <p>Receipt digitally signed & verified via corporate OCR scanner.</p>
            </div>

            <button
              onClick={() => setActiveReceiptTxn(null)}
              className="w-full mt-4 py-2.5 rounded-xl font-bold text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 transition-all"
            >
              Close Receipt Inspector
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
