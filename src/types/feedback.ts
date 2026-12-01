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

export interface DashboardData {
  records: FeedbackRecord[];
  branches: string[];
  ratingLabels: string[];
  staffRatingLabels: string[];
  total: number;
  averageQuality: number;
  averageStaff: number;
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

export type DataSourceMode = 'live' | 'csv' | 'preview';

export type AppView = 'feedback' | 'dashboard' | 'setup';

export type PrintMode = 'full' | 'charts' | 'details';
