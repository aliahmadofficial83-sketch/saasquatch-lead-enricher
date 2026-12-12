import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { AddLeadModal } from './components/AddLeadModal';
import { CsvUploadPanel } from './components/CsvUploadPanel';
import { DuplicatesView } from './components/DuplicatesView';
import { KpiStrip } from './components/KpiStrip';
import { LeadDetailDrawer } from './components/LeadDetailDrawer';
import { EmailFilter, LeadTable, PriorityFilter } from './components/LeadTable';
import { ScoringRulesView } from './components/ScoringRulesView';
import { TopBar } from './components/TopBar';
import { SAMPLE_RAW_LEADS } from './data/sampleLeads';
import {
  EnrichedLead,
  RawLeadInput,
  ScoringConfig,
  SortDirection,
  SortField,
  WorkspaceTab,
} from './types/lead';
import {
  DEFAULT_SCORING_CONFIG,
  exportLeadsToCsv,
  processAndDeduplicateLeads,
} from './utils/leadEngine';

const STORAGE_LEADS_KEY = 'saasquatch_raw_leads_v1';
const STORAGE_CONFIG_KEY = 'saasquatch_scoring_config_v1';

function loadInitialRawLeads(): { leads: RawLeadInput[]; isCustom: boolean } {
  try {
    const saved = localStorage.getItem(STORAGE_LEADS_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return { leads: parsed, isCustom: true };
      }
    }
  } catch {
    // Ignore invalid storage
  }
  return { leads: SAMPLE_RAW_LEADS, isCustom: false };
}

function loadInitialScoringConfig(): ScoringConfig {
  try {
    const saved = localStorage.getItem(STORAGE_CONFIG_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (
        typeof parsed?.sizeWeight === 'number' &&
        typeof parsed?.revenueWeight === 'number' &&
        typeof parsed?.highThreshold === 'number' &&
        typeof parsed?.mediumThreshold === 'number'
      ) {
        return parsed;
      }
    }
  } catch {
    // Ignore invalid storage
  }
  return DEFAULT_SCORING_CONFIG;
}

export default function App() {
  const initialState = useMemo(() => loadInitialRawLeads(), []);
  const [rawLeads, setRawLeads] = useState<RawLeadInput[]>(initialState.leads);
  const [isCustomDataset, setIsCustomDataset] = useState<boolean>(initialState.isCustom);
  const [scoringConfig, setScoringConfig] = useState<ScoringConfig>(loadInitialScoringConfig);

  const [activeTab, setActiveTab] = useState<WorkspaceTab>('leads');
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('All');
  const [emailFilter, setEmailFilter] = useState<EmailFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<SortField>('score');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [noticeMessage, setNoticeMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isCustomDataset) {
      localStorage.setItem(STORAGE_LEADS_KEY, JSON.stringify(rawLeads));
    } else {
      localStorage.removeItem(STORAGE_LEADS_KEY);
    }
  }, [rawLeads, isCustomDataset]);

  useEffect(() => {
    localStorage.setItem(STORAGE_CONFIG_KEY, JSON.stringify(scoringConfig));
  }, [scoringConfig]);

  useEffect(() => {
    if (!noticeMessage) return;
    const timer = window.setTimeout(() => setNoticeMessage(null), 5000);
    return () => window.clearTimeout(timer);
  }, [noticeMessage]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedLeadId(null);
        setIsAddModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const processed = useMemo(
    () => processAndDeduplicateLeads(rawLeads, scoringConfig),
    [rawLeads, scoringConfig]
  );

  const priorityCounts = useMemo<Record<PriorityFilter, number>>(() => {
    const counts: Record<PriorityFilter, number> = {
      All: processed.leads.length,
      High: 0,
      Medium: 0,
      Low: 0,
    };
    for (const lead of processed.leads) {
      counts[lead.score.priority] += 1;
    }
    return counts;
  }, [processed.leads]);

  const filteredAndSortedLeads = useMemo<EnrichedLead[]>(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = processed.leads.filter((lead) => {
      if (priorityFilter !== 'All' && lead.score.priority !== priorityFilter) {
        return false;
      }
      if (emailFilter === 'Business' && !lead.emailValidation.isBusinessDomain) {
        return false;
      }
      if (emailFilter === 'Flagged' && lead.emailValidation.status === 'Valid Business') {
        return false;
      }
      if (query) {
        const searchable = [
          lead.company,
          lead.domain,
          lead.industry,
          lead.contactName,
          lead.email,
          lead.location,
        ]
          .join(' ')
          .toLowerCase();
        if (!searchable.includes(query)) return false;
      }
      return true;
    });

    const priorityRank = { High: 3, Medium: 2, Low: 1 };
    const emailRank = {
      'Valid Business': 4,
      'Role Inbox': 3,
      'Personal / Free': 2,
      'Invalid Email': 1,
    };

    return [...filtered].sort((a, b) => {
      let cmp = 0;
      switch (sortField) {
        case 'score':
          cmp = a.score.totalScore - b.score.totalScore;
          break;
        case 'company':
          cmp = a.company.localeCompare(b.company);
          break;
        case 'employees':
          cmp = a.employees - b.employees;
          break;
        case 'annualRevenue':
          cmp = a.annualRevenue - b.annualRevenue;
          break;
        case 'emailStatus':
          cmp =
            emailRank[a.emailValidation.status] - emailRank[b.emailValidation.status];
          break;
        case 'priority':
          cmp = priorityRank[a.score.priority] - priorityRank[b.score.priority];
          break;
      }
      if (cmp === 0) {
        cmp = a.score.totalScore - b.score.totalScore;
      }
      return sortDirection === 'asc' ? cmp : -cmp;
    });
  }, [processed.leads, priorityFilter, emailFilter, searchQuery, sortField, sortDirection]);

  const selectedLead = useMemo(
    () => processed.leads.find((l) => l.id === selectedLeadId) ?? null,
    [processed.leads, selectedLeadId]
  );

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection(field === 'company' ? 'asc' : 'desc');
    }
  };

  const handleImportLeads = (
    incoming: RawLeadInput[],
    mode: 'replace' | 'merge',
    sourceLabel: string
  ) => {
    const nextRaw = mode === 'replace' ? incoming : [...rawLeads, ...incoming];
    const nextResult = processAndDeduplicateLeads(nextRaw, scoringConfig);
    setRawLeads(nextRaw);
    setIsCustomDataset(true);
    setActiveTab('leads');
    setPriorityFilter('All');
    setEmailFilter('All');
    setNoticeMessage(
      `Imported ${incoming.length} rows from ${sourceLabel}. ${nextResult.leads.length} unique leads scored (${nextResult.duplicates.length} duplicates removed).`
    );
  };

  const handleAddSingleLead = (lead: RawLeadInput) => {
    const nextRaw = [lead, ...rawLeads];
    const nextResult = processAndDeduplicateLeads(nextRaw, scoringConfig);
    const wasDeduplicated = nextResult.duplicates.length > processed.duplicates.length;
    setRawLeads(nextRaw);
    setIsCustomDataset(true);
    setNoticeMessage(
      wasDeduplicated
        ? `${lead.company} matched an existing record and was merged automatically.`
        : `Added ${lead.company} to the lead queue.`
    );
  };

  const handleDeleteLead = (leadId: string) => {
    const target = processed.leads.find((l) => l.id === leadId);
    if (!target) return;
    const nextRaw = rawLeads.filter((r) => {
      const sameEmail =
        r.email.trim().toLowerCase() &&
        r.email.trim().toLowerCase() === target.email.trim().toLowerCase();
      const sameCompany =
        r.company.trim().toLowerCase() === target.company.trim().toLowerCase();
      return !(sameEmail || sameCompany);
    });
    setRawLeads(nextRaw);
    setIsCustomDataset(true);
    setNoticeMessage(`Removed ${target.company} from the workspace.`);
  };

  const handleResetSample = () => {
    setRawLeads(SAMPLE_RAW_LEADS);
    setIsCustomDataset(false);
    setPriorityFilter('All');
    setEmailFilter('All');
    setSearchQuery('');
    setSelectedLeadId(null);
    setNoticeMessage('Restored sample B2B company leads.');
  };

  const handleDownloadCsv = () => {
    const leadsToExport =
      filteredAndSortedLeads.length > 0 ? filteredAndSortedLeads : processed.leads;
    if (leadsToExport.length === 0) return;
    exportLeadsToCsv(leadsToExport);
    setNoticeMessage(
      `Exported ${leadsToExport.length} enriched leads to saasquatch-enriched-leads.csv.`
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <TopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onDownloadCsv={handleDownloadCsv}
        downloadDisabled={processed.leads.length === 0}
      />

      <main className="flex-1 w-full max-w-[1360px] mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-6">
        {/* Contextual Workspace Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 font-display text-balance">
              {activeTab === 'leads' && 'B2B Lead Enrichment & Scoring Queue'}
              {activeTab === 'import' && 'CSV Lead Importer'}
              {activeTab === 'scoring' && 'Company Size & Revenue Scoring Rules'}
              {activeTab === 'duplicates' && 'Deduplication Audit'}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {activeTab === 'leads' &&
                'Automatically deduplicated company leads with business email verification and 0–100 size and revenue scoring.'}
              {activeTab === 'import' &&
                'Upload or paste CSV spreadsheets to merge, deduplicate, validate corporate domains, and prioritize accounts.'}
              {activeTab === 'scoring' &&
                'Configure how headcount and annual revenue combine into the 0–100 lead score and priority tiers.'}
              {activeTab === 'duplicates' &&
                'Review duplicate records automatically merged by matching email, corporate domain, or normalized company name.'}
            </p>
          </div>
        </div>

        {/* Transient Action Notice */}
        {noticeMessage && (
          <div
            role="status"
            className="px-4 py-3 bg-white border border-teal-200 rounded-xl flex items-center justify-between gap-3 text-xs text-slate-800"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-teal-700 shrink-0" aria-hidden="true" />
              <span>{noticeMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => setNoticeMessage(null)}
              aria-label="Dismiss notification"
              className="p-1 text-slate-400 hover:text-slate-700 rounded"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Always-present Pipeline KPI Summary */}
        <KpiStrip
          leads={processed.leads}
          rawCount={processed.rawCount}
          duplicatesRemoved={processed.duplicates.length}
          onInspectDuplicates={() => setActiveTab('duplicates')}
        />

        {/* Active Workspace View */}
        {activeTab === 'leads' && (
          <LeadTable
            leads={filteredAndSortedLeads}
            totalLeadCount={processed.leads.length}
            priorityCounts={priorityCounts}
            priorityFilter={priorityFilter}
            onPriorityFilterChange={setPriorityFilter}
            emailFilter={emailFilter}
            onEmailFilterChange={setEmailFilter}
            searchQuery={searchQuery}
            onSearchQueryChange={setSearchQuery}
            sortField={sortField}
            sortDirection={sortDirection}
            onSort={handleSort}
            onSelectLead={(lead) => setSelectedLeadId(lead.id)}
            selectedLeadId={selectedLeadId}
            onOpenAddLead={() => setIsAddModalOpen(true)}
            onOpenImport={() => setActiveTab('import')}
            onResetSample={handleResetSample}
            isCustomDataset={isCustomDataset}
          />
        )}

        {activeTab === 'import' && (
          <CsvUploadPanel
            existingCount={processed.leads.length}
            onImportLeads={handleImportLeads}
            onCancel={() => setActiveTab('leads')}
          />
        )}

        {activeTab === 'scoring' && (
          <ScoringRulesView
            config={scoringConfig}
            onChangeConfig={setScoringConfig}
          />
        )}

        {activeTab === 'duplicates' && (
          <DuplicatesView
            duplicates={processed.duplicates}
            onBackToLeads={() => setActiveTab('leads')}
          />
        )}
      </main>

      <LeadDetailDrawer
        lead={selectedLead}
        config={scoringConfig}
        onClose={() => setSelectedLeadId(null)}
        onDeleteLead={handleDeleteLead}
      />

      <AddLeadModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddLead={handleAddSingleLead}
      />
    </div>
  );
}
