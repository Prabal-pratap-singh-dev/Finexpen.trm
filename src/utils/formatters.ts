export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);
}

export function formatDate(dateString: string): string {
  if (!dateString) return '';
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  }).format(date);
}

export function getCategoryColor(category: string, isDark: boolean = true): string {
  switch (category) {
    case 'Software':
      return isDark ? 'bg-indigo-950/60 text-indigo-300 border-indigo-800' : 'bg-indigo-50 text-indigo-700 border-indigo-200';
    case 'Dining':
      return isDark ? 'bg-amber-950/60 text-amber-300 border-amber-800' : 'bg-amber-50 text-amber-700 border-amber-200';
    case 'Travel':
      return isDark ? 'bg-cyan-950/60 text-cyan-300 border-cyan-800' : 'bg-cyan-50 text-cyan-700 border-cyan-200';
    case 'Utilities':
      return isDark ? 'bg-emerald-950/60 text-emerald-300 border-emerald-800' : 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'Shopping':
      return isDark ? 'bg-fuchsia-950/60 text-fuchsia-300 border-fuchsia-800' : 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200';
    case 'Marketing':
      return isDark ? 'bg-rose-950/60 text-rose-300 border-rose-800' : 'bg-rose-50 text-rose-700 border-rose-200';
    case 'Healthcare':
      return isDark ? 'bg-teal-950/60 text-teal-300 border-teal-800' : 'bg-teal-50 text-teal-700 border-teal-200';
    case 'Payroll':
      return isDark ? 'bg-blue-950/60 text-blue-300 border-blue-800' : 'bg-blue-50 text-blue-700 border-blue-200';
    case 'Office Setup':
      return isDark ? 'bg-purple-950/60 text-purple-300 border-purple-800' : 'bg-purple-50 text-purple-700 border-purple-200';
    default:
      return isDark ? 'bg-slate-800 text-slate-300 border-slate-700' : 'bg-slate-100 text-slate-700 border-slate-200';
  }
}

export function getFlagStatusBadge(flagStatus: string) {
  switch (flagStatus) {
    case 'Critical Anomaly':
      return {
        label: 'Critical Anomaly',
        color: 'bg-rose-500/10 text-rose-400 border-rose-500/30'
      };
    case 'Duplicate Suspect':
      return {
        label: 'Duplicate Suspect',
        color: 'bg-amber-500/10 text-amber-400 border-amber-500/30'
      };
    case 'Suspicious Price Spike':
      return {
        label: 'Price Spike',
        color: 'bg-orange-500/10 text-orange-400 border-orange-500/30'
      };
    case 'Unusual Frequency':
      return {
        label: 'Unusual Frequency',
        color: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30'
      };
    default:
      return {
        label: 'Normal',
        color: 'bg-slate-500/10 text-slate-400 border-slate-500/20'
      };
  }
}
