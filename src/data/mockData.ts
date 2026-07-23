import { Transaction, Category, PaymentMethod, FlagStatus, CategoryBudget } from '../types';

const MERCHANTS_BY_CATEGORY: Record<Category, string[]> = {
  Software: [
    'AWS Cloud Services', 'Google Cloud Platform', 'GitHub Enterprise', 'OpenAI API Platform',
    'Slack Technologies', 'Figma Organization', 'Salesforce CRM', 'Datadog Monitoring',
    'HubSpot Pro', 'Notion Team Plan', 'Zoom Communications', 'Atlassian Jira',
    'Vercel Enterprise', 'Linear App', 'Snowflake Data Cloud', 'Sentry.io'
  ],
  Dining: [
    'DoorDash Corporate', 'Uber Eats Business', 'Sweetgreen Catering', 'Starbucks Coffee',
    'Blue Bottle Coffee', 'Capital Grille Executive', 'Nobu Business Lunch', 'Chipotle Corporate',
    'Joe & The Juice', 'Blue Ribbon Sushi', 'Morton\'s Steakhouse', 'Local Bistro Catering'
  ],
  Travel: [
    'Delta Air Lines', 'United Airlines', 'American Airlines', 'Marriott Bonvoy',
    'Hilton Executive Suites', 'Uber Executive', 'Lyft Business', 'Airbnb Work Trip',
    'Hertz Car Rental', 'Eurostar Express', 'British Airways', 'Amtrak Acela'
  ],
  Utilities: [
    'ConEd Energy', 'Verizon Business Fiber', 'AT&T Corporate', 'Comcast Business',
    'Pacific Gas & Electric', 'CenturyLink Fiber', 'Municipal Water Corp'
  ],
  Shopping: [
    'Amazon Business', 'Apple Store Pro', 'B&H Photo Video', 'Best Buy Commercial',
    'Target Supply', 'Staples Office Depot', 'IKEA Business', 'CDW IT Supplies'
  ],
  Marketing: [
    'Google Ads Manager', 'Meta Business Ads', 'LinkedIn Recruiter & Ads', 'TikTok Ads Business',
    'Mailchimp Pro', 'Semrush Suite', 'PR Newswire Distribution', 'Canva Teams'
  ],
  Healthcare: [
    'One Medical Corporate', 'Kaiser Permanente', 'Blue Cross Shield', 'CVS Pharmacy Corp',
    'Quest Diagnostics', 'Labcorp Health'
  ],
  Payroll: [
    'Gusto Payroll Services', 'Rippling HCM', 'Deel Global HR', 'ADP TotalSource',
    'Justworks PEO'
  ],
  'Office Setup': [
    'WeWork Monthly Space', 'Herman Miller Office', 'Steelcase Ergonomics', 'CB2 Furniture',
    'Branch Office Chairs', 'Dell Commercial Hardware'
  ],
  Miscellaneous: [
    'Federal Express', 'UPS Express', 'Postmaster General', 'Shred-It Security',
    'LegalZoom Enterprise', 'Deloitte Advisory', 'KPMG Audit Services'
  ]
};

const PAYMENT_METHODS: PaymentMethod[] = [
  'Corporate Amex',
  'Visa Business',
  'Bank Transfer (ACH)',
  'PayPal Corporate',
  'Petty Cash'
];

function getRandomItem<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

function getRandomNumber(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function generateInitial500Transactions(): Transaction[] {
  const transactions: Transaction[] = [];
  const categories: Category[] = [
    'Software', 'Dining', 'Travel', 'Utilities', 'Shopping',
    'Marketing', 'Healthcare', 'Payroll', 'Office Setup', 'Miscellaneous'
  ];

  // Date range: 2026-02-01 to 2026-07-23
  const startDate = new Date('2026-02-01');
  const endDate = new Date('2026-07-23');
  const totalDays = Math.floor((endDate.getTime() - startDate.getTime()) / (1000 * 3600 * 24));

  let idCounter = 1001;

  // We want ~520 transactions distributed across 173 days
  for (let i = 0; i < 520; i++) {
    const randomDayOffset = Math.floor(Math.random() * totalDays);
    const dateObj = new Date(startDate.getTime() + randomDayOffset * 24 * 60 * 60 * 1000);
    const dateStr = dateObj.toISOString().split('T')[0];

    // Pick category with weighted probability (Software & Payroll heavier)
    const categoryRand = Math.random();
    let category: Category = 'Software';
    if (categoryRand < 0.25) category = 'Software';
    else if (categoryRand < 0.40) category = 'Dining';
    else if (categoryRand < 0.55) category = 'Travel';
    else if (categoryRand < 0.68) category = 'Shopping';
    else if (categoryRand < 0.78) category = 'Marketing';
    else if (categoryRand < 0.86) category = 'Office Setup';
    else if (categoryRand < 0.92) category = 'Utilities';
    else if (categoryRand < 0.96) category = 'Payroll';
    else category = 'Miscellaneous';

    const merchant = getRandomItem(MERCHANTS_BY_CATEGORY[category]);
    const paymentMethod = getRandomItem(PAYMENT_METHODS);

    // Realistic amounts per category
    let baseAmount = 100;
    if (category === 'Software') baseAmount = getRandomNumber(250, 4200);
    else if (category === 'Dining') baseAmount = getRandomNumber(35, 480);
    else if (category === 'Travel') baseAmount = getRandomNumber(180, 2400);
    else if (category === 'Shopping') baseAmount = getRandomNumber(80, 1600);
    else if (category === 'Marketing') baseAmount = getRandomNumber(500, 8500);
    else if (category === 'Office Setup') baseAmount = getRandomNumber(300, 3500);
    else if (category === 'Utilities') baseAmount = getRandomNumber(120, 950);
    else if (category === 'Payroll') baseAmount = getRandomNumber(12000, 48000);
    else baseAmount = getRandomNumber(50, 850);

    const isRecurring = ['Software', 'Utilities', 'Payroll', 'Office Setup'].includes(category) && Math.random() < 0.65;
    const status = Math.random() < 0.92 ? 'Cleared' : 'Pending';
    const receiptAttached = Math.random() < 0.82;

    transactions.push({
      id: `TXN-${idCounter++}`,
      date: dateStr,
      merchant,
      category,
      paymentMethod,
      amount: parseFloat(baseAmount.toFixed(2)),
      status,
      isRecurring,
      flagStatus: 'Normal',
      notes: isRecurring ? 'Monthly recurring subscription / SLA agreement' : undefined,
      receiptAttached
    });
  }

  // Sort by date descending
  transactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  // Inject intentional high-risk anomalies and duplicates for realistic detection
  const injectAnomalies = [
    {
      id: 'TXN-ANOM-1',
      date: '2026-07-20',
      merchant: 'AWS Cloud Services',
      category: 'Software' as Category,
      paymentMethod: 'Corporate Amex' as PaymentMethod,
      amount: 14850.00,
      status: 'Cleared' as const,
      isRecurring: false,
      flagStatus: 'Critical Anomaly' as FlagStatus,
      notes: 'AI Alert: Unscheduled GPU compute cluster spin-up detected (+310% variance)',
      receiptAttached: false
    },
    {
      id: 'TXN-ANOM-2',
      date: '2026-07-18',
      merchant: 'Salesforce CRM',
      category: 'Software' as Category,
      paymentMethod: 'Bank Transfer (ACH)' as PaymentMethod,
      amount: 3250.00,
      status: 'Pending' as const,
      isRecurring: true,
      flagStatus: 'Duplicate Suspect' as FlagStatus,
      notes: 'AI Alert: Identical charge processed twice within 4 hours',
      receiptAttached: true
    },
    {
      id: 'TXN-ANOM-3',
      date: '2026-07-18',
      merchant: 'Salesforce CRM',
      category: 'Software' as Category,
      paymentMethod: 'Bank Transfer (ACH)' as PaymentMethod,
      amount: 3250.00,
      status: 'Cleared' as const,
      isRecurring: true,
      flagStatus: 'Duplicate Suspect' as FlagStatus,
      notes: 'AI Alert: Duplicate invoice match on ACH ledger',
      receiptAttached: false
    },
    {
      id: 'TXN-ANOM-4',
      date: '2026-07-12',
      merchant: 'Figma Organization',
      category: 'Software' as Category,
      paymentMethod: 'Visa Business' as PaymentMethod,
      amount: 2850.00,
      status: 'Cleared' as const,
      isRecurring: true,
      flagStatus: 'Suspicious Price Spike' as FlagStatus,
      notes: 'AI Alert: Price increased from standard $850 tier without license addendum',
      receiptAttached: true
    },
    {
      id: 'TXN-ANOM-5',
      date: '2026-07-08',
      merchant: 'Electronics Outlet Midnight',
      category: 'Shopping' as Category,
      paymentMethod: 'Petty Cash' as PaymentMethod,
      amount: 1890.00,
      status: 'Pending' as const,
      isRecurring: false,
      flagStatus: 'Unusual Frequency' as FlagStatus,
      notes: 'AI Alert: Off-hours transaction outside approved merchant whitelist',
      receiptAttached: false
    },
    {
      id: 'TXN-ANOM-6',
      date: '2026-06-28',
      merchant: 'Delta Air Lines',
      category: 'Travel' as Category,
      paymentMethod: 'Corporate Amex' as PaymentMethod,
      amount: 6450.00,
      status: 'Cleared' as const,
      isRecurring: false,
      flagStatus: 'Critical Anomaly' as FlagStatus,
      notes: 'AI Alert: First-class international fare exceeding policy ceiling ($3,000 max)',
      receiptAttached: true
    }
  ];

  return [...injectAnomalies, ...transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export const INITIAL_CATEGORY_BUDGETS: CategoryBudget[] = [
  { category: 'Software', monthlyLimit: 25000, spent: 21850, projectedEndMonth: 24200 },
  { category: 'Dining', monthlyLimit: 4500, spent: 3820, projectedEndMonth: 4250 },
  { category: 'Travel', monthlyLimit: 15000, spent: 14890, projectedEndMonth: 16200 },
  { category: 'Utilities', monthlyLimit: 3000, spent: 1980, projectedEndMonth: 2450 },
  { category: 'Shopping', monthlyLimit: 8000, spent: 5420, projectedEndMonth: 6900 },
  { category: 'Marketing', monthlyLimit: 20000, spent: 16400, projectedEndMonth: 18900 },
  { category: 'Healthcare', monthlyLimit: 6000, spent: 4100, projectedEndMonth: 4800 },
  { category: 'Payroll', monthlyLimit: 85000, spent: 82000, projectedEndMonth: 82000 },
  { category: 'Office Setup', monthlyLimit: 12000, spent: 9150, projectedEndMonth: 10800 },
  { category: 'Miscellaneous', monthlyLimit: 5000, spent: 2300, projectedEndMonth: 3100 },
];
