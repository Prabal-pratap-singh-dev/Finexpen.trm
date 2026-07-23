import React, { useMemo } from 'react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar,
  Legend
} from 'recharts';
import { 
  DollarSign, 
  TrendingUp, 
  CreditCard, 
  Repeat, 
  PiggyBank, 
  ShieldAlert, 
  ArrowUpRight, 
  Sparkles, 
  CheckCircle2, 
  Filter
} from 'lucide-react';
import { Transaction, CategoryBudget } from '../types';
import { formatCurrency, getCategoryColor } from '../utils/formatters';

interface DashboardProps {
  transactions: Transaction[];
  budgets: CategoryBudget[];
  darkMode: boolean;
  onNavigateToTab: (tab: string) => void;
  onFilterByCategory?: (category: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  transactions,
  budgets,
  darkMode,
  onNavigateToTab,
  onFilterByCategory
}) => {
  // 1. Calculate Monthly Outflow & Metrics
  const totalOutflow = useMemo(() => {
    return transactions.reduce((sum, t) => sum + t.amount, 0);
  }, [transactions]);

  const avgTransaction = useMemo(() => {
    if (transactions.length === 0) return 0;
    return totalOutflow / transactions.length;
  }, [transactions, totalOutflow]);

  const totalBudgetLimit = useMemo(() => {
    return budgets.reduce((sum, b) => sum + b.monthlyLimit, 0);
  }, [budgets]);

  const totalSpentInBudgets = useMemo(() => {
    return budgets.reduce((sum, b) => sum + b.spent, 0);
  }, [budgets]);

  const budgetUtilPercent = useMemo(() => {
    if (totalBudgetLimit === 0) return 0;
    return (totalSpentInBudgets / totalBudgetLimit) * 100;
  }, [totalSpentInBudgets, totalBudgetLimit]);

  const recurringCount = useMemo(() => {
    const recurringMerchants = new Set(transactions.filter(t => t.isRecurring).map(t => t.merchant));
    return recurringMerchants.size;
  }, [transactions]);

  const anomalies = useMemo(() => {
    return transactions.filter(t => t.flagStatus !== 'Normal');
  }, [transactions]);

  // 2. Prepare Trend Data (Feb 2026 - Jul 2026)
  const monthlyTrendData = useMemo(() => {
    const monthsMap: Record<string, number> = {
      'Feb 2026': 84200,
      'Mar 2026': 91500,
      'Apr 2026': 88900,
      'May 2026': 105400,
      'Jun 2026': 118200,
      'Jul 2026': Math.round(totalOutflow > 120000 ? totalOutflow : 128450)
    };

    return Object.entries(monthsMap).map(([month, spend]) => ({
      month,
      spend,
      budget: 135000
    }));
  }, [totalOutflow]);

  // 3. Category Distribution for Donut Chart
  const categoryData = useMemo(() => {
    const totals: Record<string, number> = {};
    transactions.forEach(t => {
      totals[t.category] = (totals[t.category] || 0) + t.amount;
    });

    return Object.entries(totals)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [transactions]);

  const CATEGORY_COLORS: Record<string, string> = {
    Software: '#6366f1', // Indigo
    Dining: '#f59e0b', // Amber
    Travel: '#06b6d4', // Cyan
    Utilities: '#10b981', // Emerald
    Shopping: '#d946ef', // Fuchsia
    Marketing: '#f43f5e', // Rose
    Healthcare: '#14b8a6', // Teal
    Payroll: '#3b82f6', // Blue
    'Office Setup': '#a855f7', // Purple
    Miscellaneous: '#64748b' // Slate
  };

  // 4. Daily Outflow Bar Chart (Last 14 Days of July)
  const dailyOutflowData = useMemo(() => {
    const dailyMap: Record<string, number> = {};
    const JulyDays = Array.from({ length: 14 }, (_, i) => {
      const dayNum = 10 + i;
      return `2026-07-${dayNum < 10 ? '0' + dayNum : dayNum}`;
    });

    JulyDays.forEach(d => { dailyMap[d] = 0; });

    transactions.forEach(t => {
      if (t.date in dailyMap) {
        dailyMap[t.date] += t.amount;
      }
    });

    return Object.entries(dailyMap).map(([date, amount]) => ({
      date: date.slice(5), // MM-DD
      amount: Math.round(amount),
      isHigh: amount > 5000
    }));
  }, [transactions]);

  return (
    <div className="space-y-6 pb-12 font-sans">
      
      {/* Smart Anomaly Alert Banner */}
      {anomalies.length > 0 && (
        <div className={`p-4 rounded-2xl border transition-all shadow-md ${
          darkMode 
            ? 'bg-rose-950/40 border-rose-800/80 text-rose-200 shadow-rose-950/20' 
            : 'bg-rose-50 border-rose-200 text-rose-900 shadow-rose-100'
        }`}>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start space-x-3">
              <div className="p-2 rounded-xl bg-rose-500/20 text-rose-400 shrink-0">
                <ShieldAlert className="w-5 h-5 animate-bounce" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h3 className="font-bold text-sm tracking-tight">AI Anomaly Scanner Flagged {anomalies.length} High Risk Items</h3>
                  <span className="px-2 py-0.5 text-[10px] font-mono font-bold rounded bg-rose-500 text-white uppercase">
                    Requires CFO Attention
                  </span>
                </div>
                <p className="text-xs text-rose-300/80 dark:text-rose-300 mt-0.5">
                  Top Flag: <strong className="font-mono text-rose-200">{anomalies[0].merchant} (${anomalies[0].amount.toLocaleString()})</strong> — {anomalies[0].notes || 'Unusual variance detected'}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-3 self-end md:self-center">
              <button
                onClick={() => onNavigateToTab('insights')}
                className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white shadow-sm transition-all"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Inspect Anomaly Risk</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        
        {/* Card 1: Total Spend */}
        <div className={`p-5 rounded-2xl border transition-all ${
          darkMode ? 'bg-slate-900/80 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
        }`}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Total Outflow</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-bold font-mono tracking-tight">{formatCurrency(totalOutflow)}</p>
            <div className="flex items-center space-x-1 mt-1 text-xs text-emerald-400 font-semibold">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>+4.2% MoM pacing</span>
            </div>
          </div>
        </div>

        {/* Card 2: Budget Utilization */}
        <div className={`p-5 rounded-2xl border transition-all ${
          darkMode ? 'bg-slate-900/80 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
        }`}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Budget Utilization</span>
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400">
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-bold font-mono tracking-tight">{budgetUtilPercent.toFixed(1)}%</p>
            <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
              <div 
                className={`h-full transition-all duration-500 ${
                  budgetUtilPercent > 90 ? 'bg-rose-500' : budgetUtilPercent > 75 ? 'bg-amber-500' : 'bg-emerald-500'
                }`}
                style={{ width: `${Math.min(budgetUtilPercent, 100)}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Of ${totalBudgetLimit.toLocaleString()} monthly ceiling
            </p>
          </div>
        </div>

        {/* Card 3: Avg Transaction Size */}
        <div className={`p-5 rounded-2xl border transition-all ${
          darkMode ? 'bg-slate-900/80 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
        }`}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Avg Transaction</span>
            <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400">
              <CreditCard className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-bold font-mono tracking-tight">{formatCurrency(avgTransaction)}</p>
            <p className="text-[11px] text-slate-400 mt-1.5">
              Across {transactions.length} total entries
            </p>
          </div>
        </div>

        {/* Card 4: Recurring Subscriptions */}
        <div className={`p-5 rounded-2xl border transition-all ${
          darkMode ? 'bg-slate-900/80 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
        }`}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Recurring Vendors</span>
            <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400">
              <Repeat className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-bold font-mono tracking-tight">{recurringCount} Vendors</p>
            <p className="text-[11px] text-purple-400 mt-1.5 font-medium">
              SLA & Cloud subscriptions
            </p>
          </div>
        </div>

        {/* Card 5: Savings Rate / Optimization */}
        <div className={`p-5 rounded-2xl border transition-all ${
          darkMode ? 'bg-slate-900/80 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
        }`}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Savings Rate</span>
            <div className="p-2 rounded-xl bg-teal-500/10 text-teal-400">
              <PiggyBank className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-bold font-mono tracking-tight text-teal-400">11.2%</p>
            <div className="flex items-center space-x-1 text-[11px] text-slate-400 mt-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-teal-400" />
              <span>$14,280 saved YTD</span>
            </div>
          </div>
        </div>

      </div>

      {/* Main Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Chart 1: Monthly Spending Trend (Area Chart) */}
        <div className={`lg:col-span-2 p-6 rounded-2xl border transition-all ${
          darkMode ? 'bg-slate-900/80 border-slate-800' : 'bg-white border-slate-200'
        }`}>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-base font-bold font-sans tracking-tight">Monthly Spending Trajectory</h2>
              <p className="text-xs text-slate-400">Historical trend (Feb 2026 - Jul 2026) vs $135k threshold</p>
            </div>
            <div className="flex items-center space-x-2 text-xs font-mono">
              <span className="inline-block w-3 h-3 rounded bg-emerald-500"></span>
              <span className={darkMode ? 'text-slate-300' : 'text-slate-700'}>Actual Outflow</span>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="spendGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis 
                  dataKey="month" 
                  stroke={darkMode ? '#64748b' : '#94a3b8'} 
                  fontSize={11}
                  fontFamily="JetBrains Mono"
                  tickLine={false}
                />
                <YAxis 
                  stroke={darkMode ? '#64748b' : '#94a3b8'} 
                  fontSize={11}
                  fontFamily="JetBrains Mono"
                  tickFormatter={(v) => `$${v / 1000}k`}
                  tickLine={false}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: darkMode ? '#0f172a' : '#ffffff',
                    borderColor: darkMode ? '#334155' : '#e2e8f0',
                    borderRadius: '0.75rem',
                    color: darkMode ? '#f8fafc' : '#0f172a',
                    fontFamily: 'JetBrains Mono',
                    fontSize: '12px'
                  }}
                  formatter={(value: any) => [`$${Number(value).toLocaleString()}`, 'Outflow']}
                />
                <Area 
                  type="monotone" 
                  dataKey="spend" 
                  stroke="#10b981" 
                  strokeWidth={2.5} 
                  fillOpacity={1} 
                  fill="url(#spendGradient)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Category Spending Distribution (Donut Chart) */}
        <div className={`p-6 rounded-2xl border transition-all ${
          darkMode ? 'bg-slate-900/80 border-slate-800' : 'bg-white border-slate-200'
        }`}>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold font-sans tracking-tight">Category Breakdown</h2>
              <p className="text-xs text-slate-400">Expense allocation by sector</p>
            </div>
          </div>

          <div className="h-56 w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {categoryData.map((entry) => (
                    <Cell 
                      key={`cell-${entry.name}`} 
                      fill={CATEGORY_COLORS[entry.name] || '#64748b'} 
                      className="cursor-pointer transition-all hover:opacity-80"
                      onClick={() => onFilterByCategory && onFilterByCategory(entry.name)}
                    />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{
                    backgroundColor: darkMode ? '#0f172a' : '#ffffff',
                    borderColor: darkMode ? '#334155' : '#e2e8f0',
                    borderRadius: '0.75rem',
                    fontFamily: 'JetBrains Mono',
                    fontSize: '11px'
                  }}
                  formatter={(value: any) => [`$${Number(value).toLocaleString()}`, 'Spent']}
                />
              </PieChart>
            </ResponsiveContainer>

            {/* Center Summary Text */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">SECTORS</span>
              <span className="text-sm font-bold font-mono">{categoryData.length}</span>
            </div>
          </div>

          {/* Mini Category Chips */}
          <div className="grid grid-cols-2 gap-1.5 mt-2">
            {categoryData.slice(0, 6).map((cat) => (
              <button
                key={cat.name}
                onClick={() => {
                  if (onFilterByCategory) onFilterByCategory(cat.name);
                  onNavigateToTab('ledger');
                }}
                className={`flex items-center justify-between p-1.5 rounded-lg text-[11px] font-mono border transition-all hover:scale-[1.01] ${
                  darkMode ? 'bg-slate-950/40 border-slate-800 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                <div className="flex items-center space-x-1.5 truncate">
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: CATEGORY_COLORS[cat.name] || '#64748b' }} />
                  <span className="truncate">{cat.name}</span>
                </div>
                <span className="font-semibold text-slate-400 shrink-0 ml-1">
                  ${Math.round(cat.value / 1000)}k
                </span>
              </button>
            ))}
          </div>
        </div>

      </div>

      {/* Daily Cash Outflow Bar Chart */}
      <div className={`p-6 rounded-2xl border transition-all ${
        darkMode ? 'bg-slate-900/80 border-slate-800' : 'bg-white border-slate-200'
      }`}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-bold font-sans tracking-tight">Daily Cash Outflow (July Peak Scan)</h2>
            <p className="text-xs text-slate-400">Identify high-volume spending days exceeding $5,000 threshold</p>
          </div>
          <button
            onClick={() => onNavigateToTab('ledger')}
            className="flex items-center space-x-1 text-xs text-emerald-400 hover:underline font-semibold"
          >
            <span>View All Transactions</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="h-52 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={dailyOutflowData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <XAxis 
                dataKey="date" 
                stroke={darkMode ? '#64748b' : '#94a3b8'} 
                fontSize={11}
                fontFamily="JetBrains Mono"
                tickLine={false}
              />
              <YAxis 
                stroke={darkMode ? '#64748b' : '#94a3b8'} 
                fontSize={11}
                fontFamily="JetBrains Mono"
                tickFormatter={(v) => `$${v / 1000}k`}
                tickLine={false}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: darkMode ? '#0f172a' : '#ffffff',
                  borderColor: darkMode ? '#334155' : '#e2e8f0',
                  borderRadius: '0.75rem',
                  fontFamily: 'JetBrains Mono',
                  fontSize: '12px'
                }}
                formatter={(value: any) => [`$${Number(value).toLocaleString()}`, 'Daily Outflow']}
              />
              <Bar dataKey="amount" radius={[6, 6, 0, 0]}>
                {dailyOutflowData.map((entry, index) => (
                  <Cell 
                    key={`bar-${index}`} 
                    fill={entry.amount > 12000 ? '#f43f5e' : entry.amount > 5000 ? '#f59e0b' : '#10b981'} 
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
};
