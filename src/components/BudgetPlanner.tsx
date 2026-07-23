import React, { useState } from 'react';
import { 
  PieChart, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle2, 
  Edit2, 
  Save, 
  Sparkles, 
  DollarSign, 
  ShieldCheck,
  Zap
} from 'lucide-react';
import { CategoryBudget, Category } from '../types';
import { formatCurrency, getCategoryColor } from '../utils/formatters';

interface BudgetPlannerProps {
  budgets: CategoryBudget[];
  darkMode: boolean;
  onUpdateBudgetLimit: (category: Category, newLimit: number) => void;
}

export const BudgetPlanner: React.FC<BudgetPlannerProps> = ({
  budgets,
  darkMode,
  onUpdateBudgetLimit
}) => {
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [editLimitInput, setEditLimitInput] = useState<string>('');

  const totalMonthlyLimit = budgets.reduce((sum, b) => sum + b.monthlyLimit, 0);
  const totalSpent = budgets.reduce((sum, b) => sum + b.spent, 0);
  const totalProjected = budgets.reduce((sum, b) => sum + b.projectedEndMonth, 0);
  const overallPacingPercent = totalMonthlyLimit > 0 ? (totalSpent / totalMonthlyLimit) * 100 : 0;

  const startEditing = (b: CategoryBudget) => {
    setEditingCategory(b.category);
    setEditLimitInput(b.monthlyLimit.toString());
  };

  const saveEditing = (category: Category) => {
    const val = parseFloat(editLimitInput);
    if (!isNaN(val) && val >= 0) {
      onUpdateBudgetLimit(category, val);
    }
    setEditingCategory(null);
  };

  return (
    <div className="space-y-8 pb-12 font-sans">
      
      {/* Header Overview Banner */}
      <div className={`p-6 rounded-2xl border transition-all ${
        darkMode ? 'bg-slate-900/80 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
      }`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="flex items-center space-x-2">
              <PieChart className="w-5 h-5 text-emerald-400" />
              <h2 className="text-lg font-bold tracking-tight">Corporate Budget & Predictive Limits Planner</h2>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Monthly category threshold tracking with real-time AI pacing projections
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 font-mono text-xs">
            <div className={`p-3 rounded-xl border ${darkMode ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
              <span className="text-[10px] text-slate-400 uppercase tracking-wider block">MONTHLY CEILING</span>
              <strong className="text-sm text-slate-100">{formatCurrency(totalMonthlyLimit)}</strong>
            </div>

            <div className={`p-3 rounded-xl border ${darkMode ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
              <span className="text-[10px] text-slate-400 uppercase tracking-wider block">SPENT TO DATE</span>
              <strong className="text-sm text-emerald-400">{formatCurrency(totalSpent)}</strong>
            </div>

            <div className={`p-3 rounded-xl border ${darkMode ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
              <span className="text-[10px] text-slate-400 uppercase tracking-wider block">EOM AI FORECAST</span>
              <strong className={`text-sm ${totalProjected > totalMonthlyLimit ? 'text-rose-400' : 'text-indigo-400'}`}>
                {formatCurrency(totalProjected)}
              </strong>
            </div>
          </div>
        </div>

        {/* Total Overall Progress Bar */}
        <div className="mt-6">
          <div className="flex justify-between text-xs font-mono mb-2">
            <span className="text-slate-400">Overall Corporate Budget Consumption:</span>
            <strong className="text-emerald-400">{overallPacingPercent.toFixed(1)}% Consumed</strong>
          </div>
          <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-500 ${
                overallPacingPercent > 90 ? 'bg-rose-500' : overallPacingPercent > 75 ? 'bg-amber-500' : 'bg-emerald-500'
              }`}
              style={{ width: `${Math.min(overallPacingPercent, 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Category Budget Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {budgets.map((b) => {
          const utilPercent = b.monthlyLimit > 0 ? (b.spent / b.monthlyLimit) * 100 : 0;
          const isOverLimit = b.spent > b.monthlyLimit;
          const isNearLimit = utilPercent >= 75 && utilPercent <= 90;
          const isCritical = utilPercent > 90;

          const isEditing = editingCategory === b.category;

          return (
            <div
              key={b.category}
              className={`p-5 rounded-2xl border transition-all flex flex-col justify-between ${
                darkMode ? 'bg-slate-900/80 border-slate-800 hover:border-slate-700' : 'bg-white border-slate-200 shadow-sm'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold border ${getCategoryColor(b.category, darkMode)}`}>
                    {b.category}
                  </span>

                  {isEditing ? (
                    <button
                      onClick={() => saveEditing(b.category)}
                      className="p-1 text-emerald-400 hover:text-emerald-300"
                    >
                      <Save className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      onClick={() => startEditing(b)}
                      className="p-1 text-slate-400 hover:text-slate-200"
                      title="Edit Budget Limit"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Spent vs Limit */}
                <div className="mt-2">
                  <div className="flex items-baseline justify-between font-mono">
                    <span className="text-2xl font-bold text-slate-100">{formatCurrency(b.spent)}</span>
                    <span className="text-xs text-slate-400">
                      / {isEditing ? (
                        <input
                          type="number"
                          value={editLimitInput}
                          onChange={(e) => setEditLimitInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') saveEditing(b.category);
                          }}
                          className="w-24 p-0.5 text-xs rounded border border-emerald-500 bg-slate-950 text-emerald-400 text-right focus:outline-none"
                          autoFocus
                        />
                      ) : (
                        formatCurrency(b.monthlyLimit)
                      )}
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full bg-slate-800 h-2 rounded-full mt-3 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-500 ${
                        isCritical ? 'bg-rose-500' : isNearLimit ? 'bg-amber-500' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${Math.min(utilPercent, 100)}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Footer Pacing Insight */}
              <div className="mt-6 pt-3 border-t border-slate-800/60 text-xs font-mono">
                <div className="flex justify-between items-center text-[11px] mb-1">
                  <span className="text-slate-400">EOM AI Projection:</span>
                  <span className={`font-bold ${b.projectedEndMonth > b.monthlyLimit ? 'text-rose-400' : 'text-emerald-400'}`}>
                    {formatCurrency(b.projectedEndMonth)}
                  </span>
                </div>

                {isOverLimit ? (
                  <div className="flex items-center space-x-1.5 text-[11px] text-rose-400 font-semibold mt-1">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    <span>Budget Ceiling Exhausted ({utilPercent.toFixed(0)}%)</span>
                  </div>
                ) : isNearLimit ? (
                  <div className="flex items-center space-x-1.5 text-[11px] text-amber-400 font-semibold mt-1">
                    <Zap className="w-3.5 h-3.5 shrink-0" />
                    <span>Warning: 75%+ Exhausted</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-1.5 text-[11px] text-emerald-400 font-semibold mt-1">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>Healthy Pacing Range</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
};
