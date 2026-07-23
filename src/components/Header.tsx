import React from 'react';
import { 
  LayoutDashboard, 
  Sparkles, 
  ReceiptText, 
  PieChart, 
  FileSpreadsheet, 
  Sun, 
  Moon, 
  Plus, 
  Search, 
  ShieldAlert,
  Activity,
  Terminal
} from 'lucide-react';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  onOpenAddModal: () => void;
  totalOutflow: number;
  anomalyCount: number;
  totalRecordsCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  darkMode,
  setDarkMode,
  searchQuery,
  setSearchQuery,
  onOpenAddModal,
  totalOutflow,
  anomalyCount,
  totalRecordsCount
}) => {
  const tabs = [
    { id: 'dashboard', label: 'Executive Overview', icon: LayoutDashboard },
    { id: 'insights', label: 'AI Insights & Anomalies', icon: Sparkles, badge: anomalyCount > 0 ? anomalyCount : undefined },
    { id: 'ledger', label: 'Transaction Ledger', icon: ReceiptText, badge: totalRecordsCount },
    { id: 'budget', label: 'Budget Planner', icon: PieChart },
    { id: 'reports', label: 'Reports & Export', icon: FileSpreadsheet }
  ];

  return (
    <header className={`sticky top-0 z-40 border-b transition-colors duration-200 ${
      darkMode 
        ? 'bg-slate-950/90 border-slate-800 text-slate-100 backdrop-blur-md' 
        : 'bg-white/90 border-slate-200 text-slate-900 backdrop-blur-md'
    }`}>
      {/* Top OS System Ticker Bar */}
      <div className={`px-4 py-1.5 text-xs border-b flex items-center justify-between font-mono ${
        darkMode ? 'bg-slate-900/60 border-slate-800/80 text-slate-400' : 'bg-slate-100/80 border-slate-200 text-slate-600'
      }`}>
        <div className="flex items-center space-x-4 overflow-x-auto no-scrollbar">
          <div className="flex items-center space-x-2 shrink-0">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="font-semibold text-emerald-500 uppercase tracking-wider">SYSTEM LIVE</span>
          </div>
          <span className="hidden sm:inline text-slate-600 dark:text-slate-700">|</span>
          <div className="flex items-center space-x-1.5 shrink-0">
            <Activity className="w-3.5 h-3.5 text-blue-400" />
            <span>OUTFLOW: <strong className={darkMode ? 'text-slate-200' : 'text-slate-900'}>${totalOutflow.toLocaleString(undefined, { minimumFractionDigits: 2 })}</strong></span>
          </div>
          <span className="hidden sm:inline text-slate-600 dark:text-slate-700">|</span>
          <div className="flex items-center space-x-1.5 shrink-0">
            <Terminal className="w-3.5 h-3.5 text-purple-400" />
            <span>RECORDS: <strong className={darkMode ? 'text-slate-200' : 'text-slate-900'}>{totalRecordsCount}</strong></span>
          </div>
          {anomalyCount > 0 && (
            <>
              <span className="hidden sm:inline text-slate-600 dark:text-slate-700">|</span>
              <div className="flex items-center space-x-1.5 shrink-0 text-rose-400 font-semibold animate-pulse">
                <ShieldAlert className="w-3.5 h-3.5 text-rose-500" />
                <span>ANOMALIES FLAGGED: {anomalyCount}</span>
              </div>
            </>
          )}
        </div>

        <div className="hidden md:flex items-center space-x-3 text-[11px] text-slate-400">
          <span>REGION: US-EAST (CLOUD RUN)</span>
          <span>CURRENCY: USD ($)</span>
        </div>
      </div>

      {/* Main Header Container */}
      <div className="max-w-[1700px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Logo & Brand */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-emerald-600 via-teal-500 to-indigo-600 p-0.5 shadow-lg shadow-emerald-500/10">
              <div className={`h-full w-full rounded-[10px] flex items-center justify-center font-bold text-lg ${
                darkMode ? 'bg-slate-950 text-emerald-400' : 'bg-white text-emerald-600'
              }`}>
                F
              </div>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="font-extrabold text-xl tracking-tight font-sans">
                  Finexpen<span className="text-emerald-500">.trm</span>
                </h1>
              </div>
              <p className="text-[11px] text-slate-900 dark:text-slate-300 tracking-tight font-semibold hidden sm:block">
                Financial Operating System & AI Anomaly Intelligence
              </p>
            </div>
          </div>

          {/* Quick Search & Actions */}
          <div className="flex-1 max-w-md hidden md:block">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Quick search merchants, notes, categories..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => {
                  if (activeTab !== 'ledger') setActiveTab('ledger');
                }}
                className={`w-full pl-9 pr-4 py-2 text-xs rounded-xl border font-sans transition-all focus:outline-none focus:ring-2 ${
                  darkMode 
                    ? 'bg-slate-900/80 border-slate-800 text-slate-200 placeholder-slate-500 focus:ring-emerald-500/40 focus:border-emerald-500/50' 
                    : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400 focus:ring-emerald-500/40 focus:border-emerald-500/50'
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
          </div>

          {/* Right Action Controls */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* Dark Mode Switch */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Executive Mode'}
              className={`p-2 rounded-xl border transition-all ${
                darkMode 
                  ? 'bg-slate-900 border-slate-800 text-slate-300 hover:text-amber-400 hover:bg-slate-800' 
                  : 'bg-slate-100 border-slate-200 text-slate-600 hover:text-indigo-600 hover:bg-slate-200'
              }`}
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
            </button>

            {/* Add Expense Button */}
            <button
              onClick={onOpenAddModal}
              className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Add Expense</span>
            </button>
          </div>
        </div>

        {/* Tab Navigation Row */}
        <nav className="flex space-x-1 sm:space-x-2 py-2 overflow-x-auto no-scrollbar border-t border-slate-800/40 dark:border-slate-800/60">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                  isActive
                    ? darkMode
                      ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shadow-sm'
                      : 'bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-sm'
                    : darkMode
                      ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-500' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
                {tab.badge !== undefined && (
                  <span className={`px-1.5 py-0.2 text-[10px] font-bold rounded-full font-mono ${
                    tab.id === 'insights' 
                      ? 'bg-rose-500 text-white' 
                      : darkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-200 text-slate-700'
                  }`}>
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
