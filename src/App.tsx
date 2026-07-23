import React, { useState, useEffect, useMemo } from 'react';
import { Header } from './components/Header';
import { Dashboard } from './components/Dashboard';
import { AIInsights } from './components/AIInsights';
import { TransactionLedger } from './components/TransactionLedger';
import { BudgetPlanner } from './components/BudgetPlanner';
import { ReportsAndExport } from './components/ReportsAndExport';
import { AddEditTransactionModal } from './components/AddEditTransactionModal';

import { Transaction, CategoryBudget, Category, FlagStatus } from './types';
import { generateInitial500Transactions, INITIAL_CATEGORY_BUDGETS } from './data/mockData';

export default function App() {
  // Executive Theme State: default true (Slate 950 dark mode)
  const [darkMode, setDarkMode] = useState<boolean>(true);

  // Active Tab State
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  // Global Search Query State
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Transactions State (Initialized with 500+ pre-loaded realistic records)
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    return generateInitial500Transactions();
  });

  // Category Budgets State
  const [budgets, setBudgets] = useState<CategoryBudget[]>(INITIAL_CATEGORY_BUDGETS);

  // Add / Edit Transaction Modal State
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingTxn, setEditingTxn] = useState<Transaction | null>(null);

  // Apply dark mode class to html element
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      document.body.style.backgroundColor = '#020617'; // Slate 950
    } else {
      document.documentElement.classList.remove('dark');
      document.body.style.backgroundColor = '#f8fafc'; // Slate 50
    }
  }, [darkMode]);

  // Dynamically calculate spent amount in budgets whenever transactions change
  useEffect(() => {
    const categoryTotals: Record<string, number> = {};
    transactions.forEach(t => {
      categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
    });

    setBudgets(prev => prev.map(b => {
      const spent = categoryTotals[b.category] || 0;
      const projectedEndMonth = Math.round(spent * 1.15);
      return {
        ...b,
        spent: parseFloat(spent.toFixed(2)),
        projectedEndMonth
      };
    }));
  }, [transactions]);

  // CRUD Handlers
  const handleSaveTransaction = (txnData: Partial<Transaction>) => {
    if (editingTxn) {
      setTransactions(prev => prev.map(t => t.id === editingTxn.id ? { ...t, ...txnData } as Transaction : t));
    } else {
      const newTxn: Transaction = {
        id: txnData.id || `TXN-${Math.floor(1000 + Math.random() * 9000)}`,
        date: txnData.date || new Date().toISOString().split('T')[0],
        merchant: txnData.merchant || 'Unknown Vendor',
        category: txnData.category || 'Miscellaneous',
        paymentMethod: txnData.paymentMethod || 'Corporate Amex',
        amount: txnData.amount || 0,
        status: txnData.status || 'Cleared',
        isRecurring: !!txnData.isRecurring,
        flagStatus: txnData.flagStatus || 'Normal',
        notes: txnData.notes || '',
        receiptAttached: txnData.receiptAttached !== undefined ? txnData.receiptAttached : true
      };
      setTransactions(prev => [newTxn, ...prev]);
    }
    setEditingTxn(null);
  };

  const handleDeleteTransaction = (id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
  };

  const handleDeleteBulkTransactions = (ids: string[]) => {
    const idSet = new Set(ids);
    setTransactions(prev => prev.filter(t => !idSet.has(t.id)));
  };

  const handleUpdateBulkStatus = (ids: string[], status: 'Cleared' | 'Pending') => {
    const idSet = new Set(ids);
    setTransactions(prev => prev.map(t => idSet.has(t.id) ? { ...t, status } : t));
  };

  const handleUpdateFlagStatus = (id: string, newFlag: FlagStatus) => {
    setTransactions(prev => prev.map(t => t.id === id ? { ...t, flagStatus: newFlag } : t));
  };

  const handleUpdateBudgetLimit = (category: Category, newLimit: number) => {
    setBudgets(prev => prev.map(b => b.category === category ? { ...b, monthlyLimit: newLimit } : b));
  };

  const handleAutoHealData = () => {
    setTransactions(prev => prev.map(t => ({
      ...t,
      receiptAttached: true,
      flagStatus: t.flagStatus === 'Duplicate Suspect' ? 'Normal' : t.flagStatus
    })));
  };

  // Summary Metrics
  const totalOutflow = useMemo(() => transactions.reduce((s, t) => s + t.amount, 0), [transactions]);
  const anomalyCount = useMemo(() => transactions.filter(t => t.flagStatus !== 'Normal').length, [transactions]);

  return (
    <div className={`min-h-screen font-sans transition-colors duration-200 ${
      darkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'
    }`}>
      
      {/* Top Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onOpenAddModal={() => {
          setEditingTxn(null);
          setIsModalOpen(true);
        }}
        totalOutflow={totalOutflow}
        anomalyCount={anomalyCount}
        totalRecordsCount={transactions.length}
      />

      {/* Main Content Area */}
      <main className="max-w-[1700px] mx-auto px-4 sm:px-6 lg:px-10 pt-6">
        {activeTab === 'dashboard' && (
          <Dashboard
            transactions={transactions}
            budgets={budgets}
            darkMode={darkMode}
            onNavigateToTab={setActiveTab}
            onFilterByCategory={(cat) => {
              setSearchQuery(cat);
              setActiveTab('ledger');
            }}
          />
        )}

        {activeTab === 'insights' && (
          <AIInsights
            transactions={transactions}
            darkMode={darkMode}
            onNavigateToTab={setActiveTab}
            onUpdateTransactionFlag={handleUpdateFlagStatus}
          />
        )}

        {activeTab === 'ledger' && (
          <TransactionLedger
            transactions={transactions}
            darkMode={darkMode}
            onOpenAddModal={() => {
              setEditingTxn(null);
              setIsModalOpen(true);
            }}
            onEditTransaction={(txn) => {
              setEditingTxn(txn);
              setIsModalOpen(true);
            }}
            onDeleteTransaction={handleDeleteTransaction}
            onDeleteBulkTransactions={handleDeleteBulkTransactions}
            onUpdateBulkStatus={handleUpdateBulkStatus}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
          />
        )}

        {activeTab === 'budget' && (
          <BudgetPlanner
            budgets={budgets}
            darkMode={darkMode}
            onUpdateBudgetLimit={handleUpdateBudgetLimit}
          />
        )}

        {activeTab === 'reports' && (
          <ReportsAndExport
            transactions={transactions}
            budgets={budgets}
            darkMode={darkMode}
            onAutoHealData={handleAutoHealData}
          />
        )}
      </main>

      {/* Add / Edit Transaction Modal */}
      <AddEditTransactionModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTxn(null);
        }}
        onSave={handleSaveTransaction}
        initialTxn={editingTxn}
        darkMode={darkMode}
      />

    </div>
  );
}
