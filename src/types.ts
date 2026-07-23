export type Category = 
  | 'Dining' 
  | 'Travel' 
  | 'Software' 
  | 'Utilities' 
  | 'Shopping' 
  | 'Marketing' 
  | 'Healthcare' 
  | 'Payroll' 
  | 'Office Setup' 
  | 'Miscellaneous';

export type PaymentMethod = 
  | 'Corporate Amex' 
  | 'Visa Business' 
  | 'Bank Transfer (ACH)' 
  | 'PayPal Corporate' 
  | 'Petty Cash';

export type Status = 'Cleared' | 'Pending';

export type FlagStatus = 
  | 'Normal' 
  | 'Critical Anomaly' 
  | 'Suspicious Price Spike' 
  | 'Unusual Frequency' 
  | 'Duplicate Suspect';

export interface Transaction {
  id: string;
  date: string; // YYYY-MM-DD
  merchant: string;
  category: Category;
  paymentMethod: PaymentMethod;
  amount: number;
  status: Status;
  isRecurring: boolean;
  flagStatus: FlagStatus;
  notes?: string;
  receiptAttached: boolean;
}

export interface CategoryBudget {
  category: Category;
  monthlyLimit: number;
  spent: number;
  projectedEndMonth: number;
}

export interface AIInsight {
  id: string;
  type: 'driver' | 'variance' | 'forecast' | 'savings';
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  metric: string;
  actionableTip: string;
}

export interface AnomalyItem {
  transactionId: string;
  merchant: string;
  amount: number;
  date: string;
  category: Category;
  riskLevel: 'Critical' | 'Suspicious' | 'Unusual';
  reason: string;
  expectedRange: string;
}

export interface FilterOptions {
  search: string;
  categories: Category[];
  paymentMethods: PaymentMethod[];
  flagStatuses: FlagStatus[];
  minAmount: string;
  maxAmount: string;
  startDate: string;
  endDate: string;
  status: 'All' | 'Cleared' | 'Pending';
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  dataSummary?: {
    totalSpent?: number;
    count?: number;
    topCategory?: string;
    items?: Array<{ merchant: string; amount: number; date: string }>;
  };
}

export interface DataHealthReport {
  totalRecords: number;
  missingReceiptsCount: number;
  missingReceiptsPercent: number;
  pendingCount: number;
  pendingAmount: number;
  flaggedCount: number;
  flaggedAmount: number;
  duplicateCandidatesCount: number;
  dataQualityScore: number; // 0 - 100
}
