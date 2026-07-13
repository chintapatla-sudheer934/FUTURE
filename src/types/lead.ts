export type LeadStatus = 'New' | 'Contacted' | 'Converted';

export interface LeadNote {
  text: string;
  createdAt: string;
}

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  source: string;
  status: LeadStatus;
  notes: LeadNote[];
  created_at: string;
  updated_at: string;
}

export interface LeadInput {
  name: string;
  email: string;
  phone: string;
  company: string;
  source: string;
  status: LeadStatus;
  notes?: string;
}

export const LEAD_STATUSES: LeadStatus[] = ['New', 'Contacted', 'Converted'];
export const LEAD_SOURCES = ['Website', 'Referral', 'LinkedIn', 'Google Ads', 'Webinar', 'Cold Call', 'Email Campaign', 'Other'] as const;

export const STATUS_COLORS: Record<LeadStatus, { bg: string; text: string; dot: string }> = {
  New: { bg: 'bg-blue-50 dark:bg-blue-950/40', text: 'text-blue-700 dark:text-blue-300', dot: 'bg-blue-500' },
  Contacted: { bg: 'bg-amber-50 dark:bg-amber-950/40', text: 'text-amber-700 dark:text-amber-300', dot: 'bg-amber-500' },
  Converted: { bg: 'bg-emerald-50 dark:bg-emerald-950/40', text: 'text-emerald-700 dark:text-emerald-300', dot: 'bg-emerald-500' },
};
