import React from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  CheckCircle2,
  Plus,
  RotateCcw,
  Search,
  Upload,
  XCircle,
} from 'lucide-react';
import {
  EmailStatus,
  EnrichedLead,
  PriorityTier,
  SortDirection,
  SortField,
} from '../types/lead';
import { formatCurrencyCompact } from '../utils/leadEngine';

export type PriorityFilter = 'All' | PriorityTier;
export type EmailFilter = 'All' | 'Business' | 'Flagged';

interface LeadTableProps {
  leads: EnrichedLead[];
  totalLeadCount: number;
  priorityCounts: Record<PriorityFilter, number>;
  priorityFilter: PriorityFilter;
  onPriorityFilterChange: (filter: PriorityFilter) => void;
  emailFilter: EmailFilter;
  onEmailFilterChange: (filter: EmailFilter) => void;
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
  sortField: SortField;
  sortDirection: SortDirection;
  onSort: (field: SortField) => void;
  onSelectLead: (lead: EnrichedLead) => void;
  selectedLeadId: string | null;
  onOpenAddLead: () => void;
  onOpenImport: () => void;
  onResetSample: () => void;
  isCustomDataset: boolean;
}

function renderEmailStatus(status: EmailStatus) {
  switch (status) {
    case 'Valid Business':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 whitespace-nowrap">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Valid Business</span>
        </span>
      );
    case 'Role Inbox':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 whitespace-nowrap">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Role Inbox</span>
        </span>
      );
    case 'Personal / Free':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 whitespace-nowrap">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Personal / Free</span>
        </span>
      );
    case 'Invalid Email':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700 whitespace-nowrap">
          <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Invalid Email</span>
        </span>
      );
  }
}

function renderPriority(priority: PriorityTier) {
  if (priority === 'High') {
    return (
      <span className="text-xs font-semibold text-teal-800 whitespace-nowrap">
        High
      </span>
    );
  }
  if (priority === 'Medium') {
    return (
      <span className="text-xs font-medium text-amber-700 whitespace-nowrap">
        Medium
      </span>
    );
  }
  return (
    <span className="text-xs font-medium text-slate-500 whitespace-nowrap">
      Low
    </span>
  );
}

export const LeadTable: React.FC<LeadTableProps> = ({
  leads,
  totalLeadCount,
  priorityCounts,
  priorityFilter,
  onPriorityFilterChange,
  emailFilter,
  onEmailFilterChange,
  searchQuery,
  onSearchQueryChange,
  sortField,
  sortDirection,
  onSort,
  onSelectLead,
  selectedLeadId,
  onOpenAddLead,
  onOpenImport,
  onResetSample,
  isCustomDataset,
}) => {
  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />;
    }
    return sortDirection === 'asc' ? (
      <ArrowUp className="w-3.5 h-3.5 text-teal-700" aria-hidden="true" />
    ) : (
      <ArrowDown className="w-3.5 h-3.5 text-teal-700" aria-hidden="true" />
    );
  };

  const priorityTabs: Array<{ id: PriorityFilter; label: string }> = [
    { id: 'All', label: 'All Leads' },
    { id: 'High', label: 'High Priority' },
    { id: 'Medium', label: 'Medium' },
    { id: 'Low', label: 'Low' },
  ];

  const emailTabs: Array<{ id: EmailFilter; label: string }> = [
    { id: 'All', label: 'All Emails' },
    { id: 'Business', label: 'Business Only' },
    { id: 'Flagged', label: 'Personal / Invalid' },
  ];

  return (
    <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      {/* Workspace Filter & Action Toolbar */}
      <div className="p-4 border-b border-slate-200 flex flex-col gap-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Priority Segmented Filter */}
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Filter by priority tier"
              className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg"
            >
              {priorityTabs.map((tab) => {
                const active = priorityFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onPriorityFilterChange(tab.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label} ({priorityCounts[tab.id]})
                  </button>
                );
              })}
            </div>

            <div
              role="group"
              aria-label="Filter by email validation"
              className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg"
            >
              {emailTabs.map((tab) => {
                const active = emailFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onEmailFilterChange(tab.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Search & Quick Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:w-64 sm:flex-initial">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchQueryChange(e.target.value)}
                placeholder="Search company, email, domain..."
                aria-label="Search leads"
                className="w-full pl-9 pr-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-teal-700 focus:ring-1 focus:ring-teal-700"
              />
            </div>

            <button
              type="button"
              onClick={onOpenImport}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              <Upload className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
              <span>Upload CSV</span>
            </button>

            <button
              type="button"
              onClick={onOpenAddLead}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
              <span>Add Lead</span>
            </button>

            {isCustomDataset && (
              <button
                type="button"
                onClick={onResetSample}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset Sample</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* High-Density Data Grid */}
      {leads.length === 0 ? (
        <div className="py-16 px-6 text-center">
          <p className="text-sm font-medium text-slate-900">
            {totalLeadCount === 0
              ? 'No leads loaded in the workspace'
              : 'No leads match your current priority or email filters'}
          </p>
          <p className="mt-1 text-xs text-slate-500 max-w-md mx-auto">
            {totalLeadCount === 0
              ? 'Upload a CSV file or restore the sample B2B lead dataset to start scoring and deduplicating.'
              : 'Adjust the priority tier, email validation filter, or search query to inspect other records.'}
          </p>
          <div className="mt-5 flex items-center justify-center gap-3">
            {totalLeadCount === 0 ? (
              <>
                <button
                  type="button"
                  onClick={onOpenImport}
                  className="px-4 py-2 text-xs font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors"
                >
                  Upload CSV File
                </button>
                <button
                  type="button"
                  onClick={onResetSample}
                  className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  Load Sample Leads
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onPriorityFilterChange('All');
                  onEmailFilterChange('All');
                  onSearchQueryChange('');
                }}
                className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
              >
                Clear Active Filters
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                <th className="py-2.5 pl-4 pr-3 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => onSort('company')}
                    className="inline-flex items-center gap-1 hover:text-slate-900"
                  >
                    <span>Company</span>
                    {renderSortIcon('company')}
                  </button>
                </th>
                <th className="py-2.5 px-3 whitespace-nowrap">Contact & Email</th>
                <th className="py-2.5 px-3 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => onSort('emailStatus')}
                    className="inline-flex items-center gap-1 hover:text-slate-900"
                  >
                    <span>Email Validation</span>
                    {renderSortIcon('emailStatus')}
                  </button>
                </th>
                <th className="py-2.5 px-3 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => onSort('employees')}
                    className="inline-flex items-center justify-end gap-1 hover:text-slate-900 ml-auto"
                  >
                    <span>Employees</span>
                    {renderSortIcon('employees')}
                  </button>
                </th>
                <th className="py-2.5 px-3 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => onSort('annualRevenue')}
                    className="inline-flex items-center justify-end gap-1 hover:text-slate-900 ml-auto"
                  >
                    <span>Annual Revenue</span>
                    {renderSortIcon('annualRevenue')}
                  </button>
                </th>
                <th className="py-2.5 px-3 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => onSort('score')}
                    className="inline-flex items-center justify-end gap-1 hover:text-slate-900 ml-auto"
                  >
                    <span>Lead Score</span>
                    {renderSortIcon('score')}
                  </button>
                </th>
                <th className="py-2.5 pl-3 pr-4 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => onSort('priority')}
                    className="inline-flex items-center justify-end gap-1 hover:text-slate-900 ml-auto"
                  >
                    <span>Priority</span>
                    {renderSortIcon('priority')}
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {leads.map((lead) => {
                const isSelected = selectedLeadId === lead.id;
                const barColor =
                  lead.score.priority === 'High'
                    ? 'bg-teal-700'
                    : lead.score.priority === 'Medium'
                    ? 'bg-amber-500'
                    : 'bg-slate-400';

                return (
                  <tr
                    key={lead.id}
                    onClick={() => onSelectLead(lead)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-teal-50/60' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-2.5 pl-4 pr-3 max-w-[260px]">
                      <div className="font-medium text-slate-900 truncate">
                        {lead.company}
                      </div>
                      <div className="text-xs text-slate-500 truncate">
                        <span>{lead.domain}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{lead.industry}</span>
                      </div>
                    </td>

                    <td className="py-2.5 px-3 max-w-[260px]">
                      <div className="text-xs font-medium text-slate-800 truncate">
                        {lead.contactName}
                        {lead.role ? ` · ${lead.role}` : ''}
                      </div>
                      <div className="text-xs font-mono text-slate-500 truncate">
                        {lead.email || '—'}
                      </div>
                    </td>

                    <td className="py-2.5 px-3 whitespace-nowrap">
                      {renderEmailStatus(lead.emailValidation.status)}
                    </td>

                    <td className="py-2.5 px-3 text-right font-mono text-xs text-slate-800 tabular-nums whitespace-nowrap">
                      {lead.employees.toLocaleString('en-US')}
                    </td>

                    <td className="py-2.5 px-3 text-right font-mono text-xs text-slate-800 tabular-nums whitespace-nowrap">
                      {formatCurrencyCompact(lead.annualRevenue)}
                    </td>

                    <td className="py-2.5 px-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-2.5">
                        <div
                          aria-hidden="true"
                          className="hidden sm:block w-14 h-1.5 bg-slate-100 rounded-full overflow-hidden"
                        >
                          <div
                            className={`h-full ${barColor}`}
                            style={{ width: `${lead.score.totalScore}%` }}
                          />
                        </div>
                        <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums w-7 text-right">
                          {lead.score.totalScore}
                        </span>
                      </div>
                    </td>

                    <td className="py-2.5 pl-3 pr-4 text-right whitespace-nowrap">
                      {renderPriority(lead.score.priority)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Quiet Table Footer */}
      {leads.length > 0 && (
        <div className="px-4 py-2.5 border-t border-slate-200 bg-slate-50/60 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 tabular-nums">
          <span>
            Showing {leads.length} of {totalLeadCount} deduplicated leads
          </span>
          <span>Click any row to inspect score calculation and email diagnostics</span>
        </div>
      )}
    </section>
  );
};
