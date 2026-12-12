export type PriorityTier = 'High' | 'Medium' | 'Low';

export type EmailStatus =
  | 'Valid Business'
  | 'Role Inbox'
  | 'Personal / Free'
  | 'Invalid Email';

export interface RawLeadInput {
  id?: string;
  company: string;
  domain?: string;
  industry?: string;
  contactName?: string;
  role?: string;
  email: string;
  employees: number;
  annualRevenue: number;
  location?: string;
  source?: string;
}

export interface EmailValidationResult {
  status: EmailStatus;
  isValidSyntax: boolean;
  isBusinessDomain: boolean;
  isRolePrefix: boolean;
  domainMatchesCompany: boolean | null;
  domain: string;
  reason: string;
}

export interface LeadScoreBreakdown {
  sizeScore: number;
  revenueScore: number;
  totalScore: number;
  priority: PriorityTier;
}

export interface EnrichedLead {
  id: string;
  company: string;
  domain: string;
  industry: string;
  contactName: string;
  role: string;
  email: string;
  employees: number;
  annualRevenue: number;
  location: string;
  source: string;
  emailValidation: EmailValidationResult;
  score: LeadScoreBreakdown;
  mergedDuplicatesCount: number;
}

export interface DuplicateRecord {
  id: string;
  removedCompany: string;
  removedEmail: string;
  removedDomain: string;
  keptLeadId: string;
  keptCompany: string;
  keptEmail: string;
  matchReason: 'Exact Email Match' | 'Company Domain Match' | 'Normalized Company Name Match';
}

export interface ScoringConfig {
  sizeWeight: number; // percentage 0-100, default 50
  revenueWeight: number; // percentage 0-100, default 50
  highThreshold: number; // default 75
  mediumThreshold: number; // default 45
}

export type WorkspaceTab = 'leads' | 'import' | 'scoring' | 'duplicates';

export type SortField =
  | 'score'
  | 'company'
  | 'employees'
  | 'annualRevenue'
  | 'emailStatus'
  | 'priority';

export type SortDirection = 'asc' | 'desc';
