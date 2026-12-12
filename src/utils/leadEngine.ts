import {
  DuplicateRecord,
  EmailValidationResult,
  EnrichedLead,
  LeadScoreBreakdown,
  PriorityTier,
  RawLeadInput,
  ScoringConfig,
} from '../types/lead';

export const DEFAULT_SCORING_CONFIG: ScoringConfig = {
  sizeWeight: 50,
  revenueWeight: 50,
  highThreshold: 75,
  mediumThreshold: 45,
};

const FREE_AND_DISPOSABLE_DOMAINS = new Set([
  'gmail.com',
  'googlemail.com',
  'yahoo.com',
  'yahoo.co.uk',
  'yahoo.ca',
  'yahoo.fr',
  'hotmail.com',
  'hotmail.co.uk',
  'outlook.com',
  'live.com',
  'msn.com',
  'icloud.com',
  'me.com',
  'mac.com',
  'aol.com',
  'protonmail.com',
  'proton.me',
  'pm.me',
  'mail.com',
  'gmx.com',
  'gmx.net',
  'zoho.com',
  'yandex.com',
  'yandex.ru',
  'fastmail.com',
  'tutanota.com',
  'hey.com',
  'mailinator.com',
  'tempmail.com',
  'guerrillamail.com',
  'yopmail.com',
  'sharklasers.com',
  '10minutemail.com',
  'trashmail.com',
]);

const ROLE_PREFIXES = new Set([
  'info',
  'sales',
  'support',
  'admin',
  'contact',
  'hello',
  'team',
  'office',
  'billing',
  'marketing',
  'noreply',
  'no-reply',
  'jobs',
  'careers',
  'hr',
  'enquiries',
  'inquiries',
  'press',
  'help',
]);

export function normalizeDomain(input?: string): string {
  if (!input) return '';
  let value = input.trim().toLowerCase();
  value = value.replace(/^https?:\/\//, '');
  value = value.replace(/^www\./, '');
  value = value.split('/')[0].split('?')[0].split('#')[0];
  return value.trim();
}

export function normalizeCompanyName(name: string): string {
  return name
    .toLowerCase()
    .replace(/\b(incorporated|inc|llc|ltd|limited|corp|corporation|co|gmbh|plc|sa|bv|pty)\b\.?/g, '')
    .replace(/[^a-z0-9]/g, '')
    .trim();
}

export function validateBusinessEmail(email: string, companyDomain?: string): EmailValidationResult {
  const trimmed = (email || '').trim().toLowerCase();
  const syntaxRegex = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}$/i;
  const isValidSyntax = syntaxRegex.test(trimmed);

  if (!isValidSyntax) {
    return {
      status: 'Invalid Email',
      isValidSyntax: false,
      isBusinessDomain: false,
      isRolePrefix: false,
      domainMatchesCompany: null,
      domain: '',
      reason: trimmed ? 'Malformed email syntax or missing valid top-level domain.' : 'No email address provided.',
    };
  }

  const [localPart, domain] = trimmed.split('@');
  const isFreeOrDisposable = FREE_AND_DISPOSABLE_DOMAINS.has(domain);
  const isRolePrefix = ROLE_PREFIXES.has(localPart.split('+')[0]);
  const normalizedCompDomain = normalizeDomain(companyDomain);
  const domainMatchesCompany = normalizedCompDomain
    ? domain === normalizedCompDomain || domain.endsWith(`.${normalizedCompDomain}`)
    : null;

  if (isFreeOrDisposable) {
    return {
      status: 'Personal / Free',
      isValidSyntax: true,
      isBusinessDomain: false,
      isRolePrefix,
      domainMatchesCompany: false,
      domain,
      reason: `Uses public or disposable email provider (${domain}) rather than a corporate domain.`,
    };
  }

  if (isRolePrefix) {
    return {
      status: 'Role Inbox',
      isValidSyntax: true,
      isBusinessDomain: true,
      isRolePrefix: true,
      domainMatchesCompany,
      domain,
      reason: `Corporate domain (${domain}), but routed to a shared role inbox (${localPart}@).`,
    };
  }

  return {
    status: 'Valid Business',
    isValidSyntax: true,
    isBusinessDomain: true,
    isRolePrefix: false,
    domainMatchesCompany,
    domain,
    reason:
      domainMatchesCompany === false
        ? `Valid business domain (${domain}), though it differs from listed website (${normalizedCompDomain}).`
        : `Verified corporate domain (${domain}) with a direct individual mailbox.`,
  };
}

function interpolateBracket(value: number, brackets: Array<[number, number, number, number]>): number {
  if (value <= 0 || Number.isNaN(value)) return 0;
  for (const [minVal, maxVal, minPts, maxPts] of brackets) {
    if (value <= maxVal) {
      if (maxVal === minVal) return maxPts;
      const ratio = Math.max(0, Math.min(1, (value - minVal) / (maxVal - minVal)));
      return minPts + ratio * (maxPts - minPts);
    }
  }
  return 100;
}

export function calculateSizeSubscore(employees: number): number {
  const brackets: Array<[number, number, number, number]> = [
    [1, 10, 10, 20],
    [11, 50, 21, 42],
    [51, 200, 43, 64],
    [201, 500, 65, 78],
    [501, 1000, 79, 90],
    [1001, 5000, 91, 97],
    [5001, 25000, 98, 100],
  ];
  return Math.round(interpolateBracket(employees, brackets));
}

export function calculateRevenueSubscore(annualRevenue: number): number {
  const brackets: Array<[number, number, number, number]> = [
    [1, 500_000, 8, 20],
    [500_001, 2_000_000, 21, 38],
    [2_000_001, 10_000_000, 39, 60],
    [10_000_001, 25_000_000, 61, 75],
    [25_000_001, 50_000_000, 76, 86],
    [50_000_001, 150_000_000, 87, 95],
    [150_000_001, 1_000_000_000, 96, 100],
  ];
  return Math.round(interpolateBracket(annualRevenue, brackets));
}

export function calculateLeadScore(
  employees: number,
  annualRevenue: number,
  config: ScoringConfig = DEFAULT_SCORING_CONFIG
): LeadScoreBreakdown {
  const sizeSub = calculateSizeSubscore(employees);
  const revSub = calculateRevenueSubscore(annualRevenue);

  const totalWeight = config.sizeWeight + config.revenueWeight || 100;
  const sizeShare = config.sizeWeight / totalWeight;
  const revShare = config.revenueWeight / totalWeight;

  const sizeScore = Math.round(sizeSub * sizeShare);
  const revenueScore = Math.round(revSub * revShare);
  const totalScore = Math.max(0, Math.min(100, Math.round(sizeSub * sizeShare + revSub * revShare)));

  let priority: PriorityTier = 'Low';
  if (totalScore >= config.highThreshold) {
    priority = 'High';
  } else if (totalScore >= config.mediumThreshold) {
    priority = 'Medium';
  }

  return {
    sizeScore,
    revenueScore,
    totalScore,
    priority,
  };
}

function completenessScore(lead: RawLeadInput): number {
  let score = 0;
  if (lead.company?.trim()) score += 2;
  if (lead.email?.trim()) score += 2;
  if (lead.domain?.trim()) score += 1;
  if (lead.contactName?.trim()) score += 1;
  if (lead.role?.trim()) score += 1;
  if (lead.industry?.trim()) score += 1;
  if (lead.employees > 0) score += 2;
  if (lead.annualRevenue > 0) score += 2;
  return score;
}

export function processAndDeduplicateLeads(
  rawLeads: RawLeadInput[],
  config: ScoringConfig = DEFAULT_SCORING_CONFIG
): {
  leads: EnrichedLead[];
  duplicates: DuplicateRecord[];
  rawCount: number;
} {
  const surviving: Array<{
    raw: RawLeadInput;
    normEmail: string;
    normDomain: string;
    normCompany: string;
    mergedDuplicatesCount: number;
    id: string;
  }> = [];

  const duplicates: DuplicateRecord[] = [];

  rawLeads.forEach((raw, idx) => {
    const cleanEmail = (raw.email || '').trim().toLowerCase();
    const inferredDomain = normalizeDomain(raw.domain) || (cleanEmail.includes('@') ? cleanEmail.split('@')[1] : '');
    const normDomain = FREE_AND_DISPOSABLE_DOMAINS.has(inferredDomain) ? '' : inferredDomain;
    const normCompany = normalizeCompanyName(raw.company || '');

    let matchIndex = -1;
    let matchReason: DuplicateRecord['matchReason'] | null = null;

    for (let i = 0; i < surviving.length; i++) {
      const existing = surviving[i];
      if (cleanEmail && existing.normEmail && cleanEmail === existing.normEmail) {
        matchIndex = i;
        matchReason = 'Exact Email Match';
        break;
      }
      if (normDomain && existing.normDomain && normDomain === existing.normDomain) {
        matchIndex = i;
        matchReason = 'Company Domain Match';
        break;
      }
      if (normCompany && existing.normCompany && normCompany === existing.normCompany) {
        matchIndex = i;
        matchReason = 'Normalized Company Name Match';
        break;
      }
    }

    if (matchIndex !== -1 && matchReason) {
      const target = surviving[matchIndex];
      const incomingBetter = completenessScore(raw) > completenessScore(target.raw);

      if (incomingBetter) {
        const merged: RawLeadInput = {
          ...target.raw,
          ...raw,
          company: raw.company || target.raw.company,
          domain: raw.domain || target.raw.domain,
          industry: raw.industry || target.raw.industry,
          contactName: raw.contactName || target.raw.contactName,
          role: raw.role || target.raw.role,
          location: raw.location || target.raw.location,
          employees: raw.employees > 0 ? raw.employees : target.raw.employees,
          annualRevenue: raw.annualRevenue > 0 ? raw.annualRevenue : target.raw.annualRevenue,
        };
        duplicates.push({
          id: `dup-${idx}-${Date.now()}`,
          removedCompany: target.raw.company || 'Unknown',
          removedEmail: target.raw.email || '—',
          removedDomain: target.normDomain || '—',
          keptLeadId: target.id,
          keptCompany: merged.company,
          keptEmail: merged.email,
          matchReason,
        });
        target.raw = merged;
        target.normEmail = (merged.email || '').trim().toLowerCase();
        target.normDomain = normalizeDomain(merged.domain) || target.normDomain;
        target.normCompany = normalizeCompanyName(merged.company || '');
      } else {
        target.raw = {
          ...target.raw,
          domain: target.raw.domain || raw.domain,
          industry: target.raw.industry || raw.industry,
          contactName: target.raw.contactName || raw.contactName,
          role: target.raw.role || raw.role,
          location: target.raw.location || raw.location,
          employees: target.raw.employees > 0 ? target.raw.employees : raw.employees,
          annualRevenue: target.raw.annualRevenue > 0 ? target.raw.annualRevenue : raw.annualRevenue,
        };
        duplicates.push({
          id: `dup-${idx}-${Date.now()}`,
          removedCompany: raw.company || 'Unknown',
          removedEmail: raw.email || '—',
          removedDomain: normDomain || '—',
          keptLeadId: target.id,
          keptCompany: target.raw.company,
          keptEmail: target.raw.email,
          matchReason,
        });
      }

      target.mergedDuplicatesCount += 1;
    } else {
      const id = raw.id || `lead-${idx + 1}-${normCompany.slice(0, 6) || 'row'}`;
      surviving.push({
        raw: {
          ...raw,
          domain: raw.domain || normDomain,
        },
        normEmail: cleanEmail,
        normDomain,
        normCompany,
        mergedDuplicatesCount: 0,
        id,
      });
    }
  });

  const enriched: EnrichedLead[] = surviving.map((item) => {
    const { raw } = item;
    const domain = normalizeDomain(raw.domain) || (item.normEmail.includes('@') && !FREE_AND_DISPOSABLE_DOMAINS.has(item.normEmail.split('@')[1]) ? item.normEmail.split('@')[1] : '');
    const emailValidation = validateBusinessEmail(raw.email, domain);
    const score = calculateLeadScore(raw.employees, raw.annualRevenue, config);

    return {
      id: item.id,
      company: (raw.company || 'Unnamed Company').trim(),
      domain: domain || '—',
      industry: (raw.industry || 'B2B Software').trim(),
      contactName: (raw.contactName || 'Unassigned').trim(),
      role: (raw.role || 'Decision Maker').trim(),
      email: (raw.email || '').trim(),
      employees: Math.max(0, Math.round(raw.employees || 0)),
      annualRevenue: Math.max(0, Math.round(raw.annualRevenue || 0)),
      location: (raw.location || 'United States').trim(),
      source: (raw.source || 'Sample Dataset').trim(),
      emailValidation,
      score,
      mergedDuplicatesCount: item.mergedDuplicatesCount,
    };
  });

  return {
    leads: enriched,
    duplicates,
    rawCount: rawLeads.length,
  };
}

export function parseEmployeeCount(rawValue: string | number | undefined): number {
  if (typeof rawValue === 'number') return Number.isFinite(rawValue) ? Math.max(0, Math.round(rawValue)) : 0;
  if (!rawValue) return 0;
  const cleaned = rawValue.toString().trim().toLowerCase().replace(/,/g, '');

  const rangeMatch = cleaned.match(/^(\d+)\s*[-–to]+\s*(\d+)/);
  if (rangeMatch) {
    const low = parseInt(rangeMatch[1], 10);
    const high = parseInt(rangeMatch[2], 10);
    return Math.round((low + high) / 2);
  }

  const numMatch = cleaned.match(/(\d+(?:\.\d+)?)\s*k?\+?/);
  if (!numMatch) return 0;
  const base = parseFloat(numMatch[1]);
  if (cleaned.includes('k')) return Math.round(base * 1000);
  return Math.round(base);
}

export function parseRevenueUsd(rawValue: string | number | undefined): number {
  if (typeof rawValue === 'number') return Number.isFinite(rawValue) ? Math.max(0, Math.round(rawValue)) : 0;
  if (!rawValue) return 0;
  const cleaned = rawValue.toString().trim().toLowerCase().replace(/[$,\s]/g, '');

  const rangeMatch = cleaned.match(/^([\d.]+)([kmb])?[-–]([\d.]+)([kmb])?$/);
  if (rangeMatch) {
    const mult = (u?: string) => (u === 'b' ? 1e9 : u === 'm' ? 1e6 : u === 'k' ? 1e3 : 1);
    const low = parseFloat(rangeMatch[1]) * mult(rangeMatch[2] || rangeMatch[4]);
    const high = parseFloat(rangeMatch[3]) * mult(rangeMatch[4]);
    return Math.round((low + high) / 2);
  }

  const match = cleaned.match(/^([\d.]+)([kmb])?/);
  if (!match) return 0;
  const num = parseFloat(match[1]);
  const suffix = match[2];
  if (suffix === 'b') return Math.round(num * 1_000_000_000);
  if (suffix === 'm') return Math.round(num * 1_000_000);
  if (suffix === 'k') return Math.round(num * 1_000);
  return Math.round(num);
}

export function parseCsvRows(csvText: string): string[][] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentCell = '';
  let inQuotes = false;

  const normalized = csvText.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

  for (let i = 0; i < normalized.length; i++) {
    const char = normalized[i];
    const nextChar = normalized[i + 1];

    if (inQuotes) {
      if (char === '"' && nextChar === '"') {
        currentCell += '"';
        i++;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        currentCell += char;
      }
    } else {
      if (char === '"') {
        inQuotes = true;
      } else if (char === ',') {
        currentRow.push(currentCell.trim());
        currentCell = '';
      } else if (char === '\n') {
        currentRow.push(currentCell.trim());
        if (currentRow.some((cell) => cell.length > 0)) {
          rows.push(currentRow);
        }
        currentRow = [];
        currentCell = '';
      } else {
        currentCell += char;
      }
    }
  }

  if (currentCell.length > 0 || currentRow.length > 0) {
    currentRow.push(currentCell.trim());
    if (currentRow.some((cell) => cell.length > 0)) {
      rows.push(currentRow);
    }
  }

  return rows;
}

export function parseCsvToRawLeads(csvText: string, sourceName = 'CSV Upload'): RawLeadInput[] {
  const rows = parseCsvRows(csvText);
  if (rows.length < 2) {
    throw new Error('CSV must include a header row and at least one lead row.');
  }

  const normalizeHeader = (h: string) => h.toLowerCase().replace(/[^a-z0-9]/g, '');
  const headers = rows[0].map(normalizeHeader);

  const findIndex = (candidates: string[]) => headers.findIndex((h) => candidates.includes(h));

  const companyIdx = findIndex(['company', 'companyname', 'organization', 'account', 'business', 'businessname']);
  const domainIdx = findIndex(['domain', 'website', 'url', 'companydomain', 'site']);
  const industryIdx = findIndex(['industry', 'sector', 'vertical', 'category']);
  const contactIdx = findIndex(['contact', 'contactname', 'fullname', 'name', 'leadname']);
  const roleIdx = findIndex(['role', 'title', 'jobtitle', 'position']);
  const emailIdx = findIndex(['email', 'workemail', 'businessemail', 'contactemail', 'emailaddress']);
  const sizeIdx = findIndex(['employees', 'companysize', 'size', 'headcount', 'employeecount', 'staff']);
  const revenueIdx = findIndex(['revenue', 'annualrevenue', 'arr', 'yearlyrevenue', 'sales']);
  const locationIdx = findIndex(['location', 'city', 'country', 'hq', 'region']);

  if (companyIdx === -1 && emailIdx === -1) {
    throw new Error('Could not find "company" or "email" columns in the CSV header.');
  }

  const leads: RawLeadInput[] = [];

  for (let r = 1; r < rows.length; r++) {
    const row = rows[r];
    const company = companyIdx !== -1 ? row[companyIdx] || '' : '';
    const email = emailIdx !== -1 ? row[emailIdx] || '' : '';

    if (!company && !email) continue;

    leads.push({
      id: `csv-${r}-${Date.now()}`,
      company: company || (email.includes('@') ? email.split('@')[1].split('.')[0] : `Lead ${r}`),
      domain: domainIdx !== -1 ? row[domainIdx] : '',
      industry: industryIdx !== -1 ? row[industryIdx] : 'B2B Services',
      contactName: contactIdx !== -1 ? row[contactIdx] : '',
      role: roleIdx !== -1 ? row[roleIdx] : '',
      email,
      employees: sizeIdx !== -1 ? parseEmployeeCount(row[sizeIdx]) : 0,
      annualRevenue: revenueIdx !== -1 ? parseRevenueUsd(row[revenueIdx]) : 0,
      location: locationIdx !== -1 ? row[locationIdx] : '',
      source: sourceName,
    });
  }

  if (leads.length === 0) {
    throw new Error('No valid lead rows were parsed from this CSV.');
  }

  return leads;
}

export function formatCurrencyCompact(amount: number): string {
  if (amount >= 1_000_000_000) {
    return `$${(amount / 1_000_000_000).toFixed(1).replace(/\.0$/, '')}B`;
  }
  if (amount >= 1_000_000) {
    return `$${(amount / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  }
  if (amount >= 1_000) {
    return `$${Math.round(amount / 1_000)}K`;
  }
  return `$${amount.toLocaleString('en-US')}`;
}

export function formatCsvCell(value: string | number | boolean): string {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportLeadsToCsv(leads: EnrichedLead[], filename = 'saasquatch-enriched-leads.csv'): void {
  const headers = [
    'Company',
    'Domain',
    'Industry',
    'Contact Name',
    'Role',
    'Email',
    'Email Status',
    'Is Business Email',
    'Employees',
    'Annual Revenue (USD)',
    'Size Score',
    'Revenue Score',
    'Lead Score (0-100)',
    'Priority Tier',
    'Location',
    'Source',
  ];

  const lines = [
    headers.map(formatCsvCell).join(','),
    ...leads.map((lead) =>
      [
        lead.company,
        lead.domain,
        lead.industry,
        lead.contactName,
        lead.role,
        lead.email,
        lead.emailValidation.status,
        lead.emailValidation.isBusinessDomain ? 'Yes' : 'No',
        lead.employees,
        lead.annualRevenue,
        lead.score.sizeScore,
        lead.score.revenueScore,
        lead.score.totalScore,
        lead.score.priority,
        lead.location,
        lead.source,
      ]
        .map(formatCsvCell)
        .join(',')
    ),
  ];

  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
