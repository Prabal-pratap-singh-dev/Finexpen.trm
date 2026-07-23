import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  ShieldAlert, 
  Send, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle2, 
  RefreshCw, 
  Search, 
  Zap, 
  Bot, 
  User, 
  ExternalLink,
  Info,
  DollarSign,
  PieChart
} from 'lucide-react';
import { Transaction, AIInsight, AnomalyItem, ChatMessage } from '../types';
import { formatCurrency, getCategoryColor } from '../utils/formatters';

interface AIInsightsProps {
  transactions: Transaction[];
  darkMode: boolean;
  onNavigateToTab: (tab: string) => void;
  onUpdateTransactionFlag: (id: string, newFlag: any) => void;
}

export const AIInsights: React.FC<AIInsightsProps> = ({
  transactions,
  darkMode,
  onNavigateToTab,
  onUpdateTransactionFlag
}) => {
  // Insights State
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [executiveSummary, setExecutiveSummary] = useState<string>('');
  const [loadingInsights, setLoadingInsights] = useState<boolean>(false);

  // Chat State
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-init',
      sender: 'ai',
      text: 'Hello, I am FinTerminal AI Assistant. Ask me anything about your company outflow, category benchmarks, budget variances, or detected vendor anomalies!',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [chatInput, setChatInput] = useState<string>('');
  const [sendingChat, setSendingChat] = useState<boolean>(false);

  // Risk Filter for Anomaly Scanner
  const [riskFilter, setRiskFilter] = useState<'All' | 'Critical' | 'Suspicious' | 'Unusual' | 'Duplicate'>('All');

  // Load or trigger initial AI insights
  const fetchAIInsights = async () => {
    setLoadingInsights(true);
    try {
      const topCatMap: Record<string, number> = {};
      transactions.forEach(t => {
        topCatMap[t.category] = (topCatMap[t.category] || 0) + t.amount;
      });

      const topCategories = Object.entries(topCatMap)
        .map(([category, amount]) => ({ category, amount }))
        .sort((a, b) => b.amount - a.amount)
        .slice(0, 5);

      const totalSpend = transactions.reduce((s, t) => s + t.amount, 0);

      const res = await fetch('/api/ai/insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transactionsSummary: transactions.slice(0, 30),
          totalSpend,
          topCategories
        })
      });

      const data = await res.json();
      if (data.insights) setInsights(data.insights);
      if (data.summary) setExecutiveSummary(data.summary);
    } catch (err) {
      console.error('Failed to fetch AI insights:', err);
    } finally {
      setLoadingInsights(false);
    }
  };

  useEffect(() => {
    fetchAIInsights();
  }, [transactions]);

  // Handle Chat Submit
  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend || chatInput).trim();
    if (!query) return;

    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages(prev => [...prev, userMsg]);
    if (!textToSend) setChatInput('');
    setSendingChat(true);

    try {
      const totalSpend = transactions.reduce((s, t) => s + t.amount, 0);
      const anomalies = transactions.filter(t => t.flagStatus !== 'Normal');

      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          contextMetrics: {
            totalSpend,
            totalCount: transactions.length,
            anomaliesCount: anomalies.length
          },
          recentSample: transactions.slice(0, 20)
        })
      });

      const data = await res.json();

      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: data.text || 'I analyzed your ledger data.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setChatMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      setChatMessages(prev => [
        ...prev,
        {
          id: `ai-err-${Date.now()}`,
          sender: 'ai',
          text: 'Sorry, I encountered an issue analyzing your query. Please check network connectivity or try again.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setSendingChat(false);
    }
  };

  // Anomaly Items Filtered
  const anomalyList = transactions.filter(t => {
    if (t.flagStatus === 'Normal') return false;
    if (riskFilter === 'All') return true;
    if (riskFilter === 'Critical' && t.flagStatus === 'Critical Anomaly') return true;
    if (riskFilter === 'Suspicious' && t.flagStatus === 'Suspicious Price Spike') return true;
    if (riskFilter === 'Unusual' && t.flagStatus === 'Unusual Frequency') return true;
    if (riskFilter === 'Duplicate' && t.flagStatus === 'Duplicate Suspect') return true;
    return true;
  });

  const PRESET_PROMPTS = [
    "How much did I spend on dining out last month?",
    "Identify top 3 recurring SaaS cost spikes",
    "Which vendors processed duplicate charges?",
    "How can we cut operational spend by 10%?"
  ];

  return (
    <div className="space-y-8 pb-12 font-sans">
      
      {/* SECTION 1: AI INSIGHT ENGINE */}
      <div className={`p-6 rounded-2xl border transition-all ${
        darkMode ? 'bg-slate-900/80 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
      }`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-tr from-emerald-600 to-indigo-600 text-white shadow-md shadow-emerald-500/10">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-lg font-bold tracking-tight">AI Executive Insight Engine</h2>
                <span className="px-2 py-0.5 text-[10px] font-mono font-bold rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 uppercase">
                  GEMINI 3.6 FLASH POWERED
                </span>
              </div>
              <p className="text-xs text-slate-400">Deep structural variance & cost optimization synthesis</p>
            </div>
          </div>

          <button
            onClick={fetchAIInsights}
            disabled={loadingInsights}
            className="flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-slate-700 transition-all self-start md:self-auto disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingInsights ? 'animate-spin' : ''}`} />
            <span>{loadingInsights ? 'Synthesizing Data...' : 'Re-run Gemini Scan'}</span>
          </button>
        </div>

        {/* Executive Summary Banner */}
        {executiveSummary && (
          <div className={`p-4 rounded-xl border mb-6 text-xs leading-relaxed font-sans ${
            darkMode ? 'bg-slate-950/60 border-slate-800 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700'
          }`}>
            <div className="flex items-start space-x-2">
              <Zap className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <strong className="text-emerald-400 font-mono uppercase tracking-wider block mb-1 text-[10px]">CFO Summary Matrix:</strong>
                {executiveSummary}
              </div>
            </div>
          </div>
        )}

        {/* Insight Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {insights.map((ins) => (
            <div
              key={ins.id}
              className={`p-4 rounded-xl border flex flex-col justify-between transition-all hover:scale-[1.01] ${
                darkMode ? 'bg-slate-950/40 border-slate-800/80' : 'bg-slate-50/80 border-slate-200'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className={`px-2 py-0.5 text-[10px] font-mono font-bold rounded uppercase ${
                    ins.type === 'driver' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/30' :
                    ins.type === 'variance' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30' :
                    ins.type === 'forecast' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/30' :
                    'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                  }`}>
                    {ins.type}
                  </span>
                  <span className="font-mono text-xs font-bold text-slate-200">
                    {ins.metric}
                  </span>
                </div>

                <h3 className="font-bold text-sm text-slate-100 tracking-tight mb-1">
                  {ins.title}
                </h3>
                <p className="text-xs text-slate-400 leading-normal mb-3">
                  {ins.description}
                </p>
              </div>

              <div className="pt-2 border-t border-slate-800/60 text-[11px] text-emerald-400 font-medium">
                <strong className="text-slate-500 block text-[9px] uppercase tracking-wider">Recommended Action:</strong>
                {ins.actionableTip}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 2: ANOMALY SCANNER & RISK GRID */}
      <div className={`p-6 rounded-2xl border transition-all ${
        darkMode ? 'bg-slate-900/80 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
      }`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center space-x-2">
              <ShieldAlert className="w-5 h-5 text-rose-500" />
              <h2 className="text-lg font-bold tracking-tight">Real-Time Anomaly Scanner & Risk Grid</h2>
            </div>
            <p className="text-xs text-slate-400">Transactions exceeding variance thresholds or policy rules</p>
          </div>

          {/* Risk Level Filter Pills */}
          <div className="flex items-center space-x-1.5 overflow-x-auto no-scrollbar">
            {(['All', 'Critical', 'Suspicious', 'Unusual', 'Duplicate'] as const).map((lvl) => (
              <button
                key={lvl}
                onClick={() => setRiskFilter(lvl)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                  riskFilter === lvl
                    ? 'bg-rose-500 text-white shadow-sm'
                    : darkMode ? 'bg-slate-800 text-slate-400 hover:text-slate-200' : 'bg-slate-100 text-slate-600 hover:text-slate-900'
                }`}
              >
                {lvl} Risk
              </button>
            ))}
          </div>
        </div>

        {/* Anomaly Table / Card Grid */}
        <div className="space-y-3">
          {anomalyList.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-xs">
              <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
              <span>No transactions match the selected anomaly risk filter.</span>
            </div>
          ) : (
            anomalyList.map((item) => (
              <div
                key={item.id}
                className={`p-4 rounded-xl border transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                  darkMode ? 'bg-slate-950/60 border-slate-800 hover:border-rose-800/60' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="flex items-start space-x-3">
                  <div className={`p-2 rounded-xl shrink-0 mt-0.5 ${
                    item.flagStatus === 'Critical Anomaly' ? 'bg-rose-500/20 text-rose-400' :
                    item.flagStatus === 'Duplicate Suspect' ? 'bg-amber-500/20 text-amber-400' :
                    'bg-orange-500/20 text-orange-400'
                  }`}>
                    <AlertTriangle className="w-5 h-5" />
                  </div>

                  <div>
                    <div className="flex items-center space-x-2">
                      <h4 className="font-bold text-sm font-sans text-slate-950 dark:text-slate-100">{item.merchant}</h4>
                      <span className="px-2 py-0.5 text-[10px] font-mono font-bold rounded bg-slate-800 text-slate-300 border border-slate-700">
                        {item.category}
                      </span>
                      <span className={`px-2 py-0.5 text-[10px] font-mono font-bold rounded ${
                        item.flagStatus === 'Critical Anomaly' ? 'bg-rose-500 text-white' :
                        item.flagStatus === 'Duplicate Suspect' ? 'bg-amber-500 text-black' :
                        'bg-orange-500 text-white'
                      }`}>
                        {item.flagStatus}
                      </span>
                    </div>

                    <p className="text-xs text-slate-400 mt-1">
                      {item.notes || 'Unusual variance detected against historical baseline'}
                    </p>

                    <div className="flex items-center space-x-4 mt-2 text-[11px] font-mono text-slate-400">
                      <span>DATE: {item.date}</span>
                      <span>METHOD: {item.paymentMethod}</span>
                      <span>STATUS: {item.status}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-4 self-end md:self-center shrink-0">
                  <div className="text-right">
                    <span className="text-lg font-bold font-mono text-rose-400 block">
                      {formatCurrency(item.amount)}
                    </span>
                    <span className="text-[10px] text-slate-500 uppercase tracking-wider block font-mono">
                      FLAGGED CHARGE
                    </span>
                  </div>

                  <button
                    onClick={() => onUpdateTransactionFlag(item.id, 'Normal')}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-500/30 transition-all"
                  >
                    Resolve / Dismiss
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* SECTION 3: NATURAL LANGUAGE QUERY & CHAT HELPER */}
      <div className={`p-6 rounded-2xl border transition-all ${
        darkMode ? 'bg-slate-900/80 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
      }`}>
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-2.5 rounded-xl bg-indigo-600/20 text-indigo-400">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold tracking-tight">FinTerminal Assistant (Natural Language Query)</h2>
            <p className="text-xs text-slate-400">Ask questions about category trends, specific merchant charges, or policy advice</p>
          </div>
        </div>

        {/* Preset Prompt Pills */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-3 no-scrollbar">
          {PRESET_PROMPTS.map((promptText, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(promptText)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all whitespace-nowrap shrink-0 ${
                darkMode 
                  ? 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-emerald-500/50 hover:text-emerald-400' 
                  : 'bg-slate-100 border-slate-200 text-slate-700 hover:border-emerald-500/50 hover:text-emerald-700'
              }`}
            >
              "{promptText}"
            </button>
          ))}
        </div>

        {/* Chat History Box */}
        <div className={`h-80 overflow-y-auto p-4 rounded-xl border space-y-4 mb-4 ${
          darkMode ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'
        }`}>
          {chatMessages.map((msg) => (
            <div
              key={msg.id}
              className={`flex space-x-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.sender === 'ai' && (
                <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs shrink-0 mt-1">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div className={`max-w-xl p-3.5 rounded-2xl text-xs leading-relaxed ${
                msg.sender === 'user'
                  ? 'bg-emerald-600 text-white rounded-br-none shadow-sm'
                  : darkMode
                    ? 'bg-slate-900 border border-slate-800 text-slate-200 rounded-bl-none font-sans'
                    : 'bg-white border border-slate-200 text-slate-800 rounded-bl-none shadow-sm font-sans'
              }`}>
                <div className="whitespace-pre-wrap">{msg.text}</div>
                <span className="text-[10px] opacity-60 block text-right mt-1 font-mono">
                  {msg.timestamp}
                </span>
              </div>

              {msg.sender === 'user' && (
                <div className="w-7 h-7 rounded-lg bg-indigo-600/20 text-indigo-400 flex items-center justify-center text-xs shrink-0 mt-1">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}

          {sendingChat && (
            <div className="flex items-center space-x-2 text-xs text-slate-400 italic">
              <Sparkles className="w-4 h-4 animate-spin text-emerald-400" />
              <span>FinTerminal AI is analyzing ledger records...</span>
            </div>
          )}
        </div>

        {/* Chat Input Bar */}
        <div className="flex items-center space-x-2">
          <input
            type="text"
            placeholder="Type your financial query (e.g., 'What are our top 5 software vendors?')..."
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            className={`flex-1 px-4 py-2.5 text-xs rounded-xl border transition-all focus:outline-none focus:ring-2 ${
              darkMode 
                ? 'bg-slate-950 border-slate-800 text-slate-100 placeholder-slate-500 focus:ring-emerald-500/40' 
                : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400 focus:ring-emerald-500/40'
            }`}
          />
          <button
            onClick={() => handleSendMessage()}
            disabled={sendingChat || !chatInput.trim()}
            className="px-4 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white transition-all disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>

    </div>
  );
};
