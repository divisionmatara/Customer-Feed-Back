export interface FeedbackRecord {
  rowNumber: number;
  timestamp: string;
  dateOnly: string;
  branch: string;
  task: string;
  visitCount: string;
  quality: string;
  reason: string;
  staff: string;
  suggestions: string;
  customerName: string;
  contactNumber: string;
}

export interface FormCatalog {
  branches: string[];
  tasks: string[];
}

export interface DashboardData {
  records: FeedbackRecord[];
  branches: string[];
  ratingLabels: string[];
  staffRatingLabels: string[];
  total: number;
  averageQuality: number;
  averageStaff: number;
  catalog?: FormCatalog;
}

export interface FeedbackFormPayload {
  branch: string;
  task: string;
  visitCount: string;
  qualityRating: string;
  staffRating: string;
  reason: string;
  customerName: string;
  phone: string;
  suggestions: string;
}

export interface AuthSession {
  token: string;
  email: string;
  expiresAt: number;
}

export type DataSourceMode = 'live' | 'csv' | 'preview';

export type AppView = 'portal' | 'feedback' | 'qr' | 'dashboard' | 'setup';

export type PrintMode = 'full' | 'charts' | 'details';

export type PrintOrientation = 'landscape' | 'portrait';

export type PrintChartKey =
  | 'kpiStrip'
  | 'overviewChart'
  | 'branchCompareChart'
  | 'taskBreakdownChart'
  | 'visitInsightChart'
  | 'summaryPies'
  | 'monthlyTrendChart'
  | 'annualTrendChart'
  | 'branchPies'
  | 'rankingTable'
  | 'lowReasonsTable';

export type ChartPrintSelection = Record<PrintChartKey, boolean>;

export type LanguageCode = 'si' | 'en' | 'ta';

export type ThemeMode = 'light' | 'dark';
