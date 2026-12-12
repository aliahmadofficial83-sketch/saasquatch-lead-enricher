import React from 'react';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Globe,
  Mail,
  MapPin,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { EnrichedLead, ScoringConfig } from '../types/lead';
import { formatCurrencyCompact } from '../utils/leadEngine';

interface LeadDetailDrawerProps {
  lead: EnrichedLead | null;
  config: ScoringConfig;
  onClose: () => void;
  onDeleteLead: (id: string) => void;
}

export const LeadDetailDrawer: React.FC<LeadDetailDrawerProps> = ({
  lead,
  config,
  onClose,
  onDeleteLead,
}) => {
  if (!lead) return null;

  const { emailValidation, score } = lead;

  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      <div
        className="fixed inset-0 bg-slate-900/25 transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        aria-label="Lead Details"
        className="relative z-50 w-full max-w-md bg-white border-l border-slate-200 h-full overflow-y-auto flex flex-col justify-between"
      >
        <div>
          {/* Header */}
          <div className="p-6 border-b border-slate-200 flex items-start justify-between gap-4">
            <div>
              <div className="text-xs font-medium text-slate-500">
                {lead.industry} · {lead.location}
              </div>
              <h3 className="mt-1 text-lg font-bold text-slate-900 font-display">
                {lead.company}
              </h3>
              <div className="mt-1 flex items-center gap-3 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1">
                  <Globe className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                  <span>{lead.domain}</span>
                </span>
                {lead.mergedDuplicatesCount > 0 && (
                  <span className="text-amber-700 font-medium tabular-nums">
                    · Merged {lead.mergedDuplicatesCount} duplicate
                    {lead.mergedDuplicatesCount > 1 ? 's' : ''}
                  </span>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close lead details"
              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          {/* 0-100 Score Breakdown */}
          <div className="p-6 border-b border-slate-200">
            <div className="flex items-baseline justify-between">
              <span className="text-xs font-semibold text-slate-700">
                Lead Score Breakdown
              </span>
              <span className="text-xs font-medium text-slate-500">
                {score.priority} Priority
              </span>
            </div>

            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-bold text-slate-900 font-mono tabular-nums">
                {score.totalScore}
              </span>
              <span className="text-sm text-slate-400 font-mono">/ 100</span>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div>
                <div className="flex justify-between text-slate-700 mb-1">
                  <span>
                    Company Size ({lead.employees.toLocaleString('en-US')} employees)
                  </span>
                  <span className="font-mono font-semibold tabular-nums">
                    {score.sizeScore} / {config.sizeWeight} pts
                  </span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-teal-700"
                    style={{
                      width: `${Math.min(100, (score.sizeScore / config.sizeWeight) * 100)}%`,
                    }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-slate-700 mb-1">
                  <span>
                    Annual Revenue ({formatCurrencyCompact(lead.annualRevenue)})
                  </span>
                  <span className="font-mono font-semibold tabular-nums">
                    {score.revenueScore} / {config.revenueWeight} pts
                  </span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-slate-800"
                    style={{
                      width: `${Math.min(
                        100,
                        (score.revenueScore / config.revenueWeight) * 100
                      )}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Business Email Validation Diagnostics */}
          <div className="p-6 border-b border-slate-200">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700">
                Business Email Validation
              </span>
              <span
                className={`inline-flex items-center gap-1 text-xs font-semibold ${
                  emailValidation.status === 'Valid Business'
                    ? 'text-emerald-700'
                    : emailValidation.status === 'Invalid Email'
                    ? 'text-red-700'
                    : 'text-amber-700'
                }`}
              >
                {emailValidation.status === 'Valid Business' ? (
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                ) : emailValidation.status === 'Invalid Email' ? (
                  <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>{emailValidation.status}</span>
              </span>
            </div>

            <div className="mt-3 p-3 bg-slate-50 border border-slate-200 rounded-lg font-mono text-xs text-slate-900 break-all">
              {lead.email || '—'}
            </div>
            <p className="mt-2.5 text-xs text-slate-600 leading-relaxed">
              {emailValidation.reason}
            </p>

            <dl className="mt-4 divide-y divide-slate-100 text-xs">
              <div className="py-2 flex justify-between">
                <dt className="text-slate-500">RFC Email Syntax</dt>
                <dd className="font-medium text-slate-900">
                  {emailValidation.isValidSyntax ? 'Passed' : 'Failed'}
                </dd>
              </div>
              <div className="py-2 flex justify-between">
                <dt className="text-slate-500">Corporate Domain Check</dt>
                <dd className="font-medium text-slate-900">
                  {emailValidation.isBusinessDomain ? 'Corporate Domain' : 'Free / Invalid'}
                </dd>
              </div>
              <div className="py-2 flex justify-between">
                <dt className="text-slate-500">Mailbox Type</dt>
                <dd className="font-medium text-slate-900">
                  {emailValidation.isRolePrefix ? 'Shared Role Inbox' : 'Direct Individual'}
                </dd>
              </div>
              <div className="py-2 flex justify-between">
                <dt className="text-slate-500">Website Domain Match</dt>
                <dd className="font-medium text-slate-900">
                  {emailValidation.domainMatchesCompany === null
                    ? 'No website listed'
                    : emailValidation.domainMatchesCompany
                    ? 'Exact Match'
                    : 'Domain Differs'}
                </dd>
              </div>
            </dl>
          </div>

          {/* Contact & Firmographics */}
          <div className="p-6">
            <span className="text-xs font-semibold text-slate-700">
              Contact & Firmographic Profile
            </span>
            <dl className="mt-3 space-y-2.5 text-xs">
              <div className="flex items-center gap-2.5 text-slate-700">
                <Mail className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                <span>
                  {lead.contactName}
                  {lead.role ? ` · ${lead.role}` : ''}
                </span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-700">
                <Building2 className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                <span className="tabular-nums">
                  {lead.employees.toLocaleString('en-US')} employees ·{' '}
                  {formatCurrencyCompact(lead.annualRevenue)} annual revenue
                </span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-700">
                <MapPin className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                <span>
                  {lead.location} · Source: {lead.source}
                </span>
              </div>
            </dl>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              onDeleteLead(lead.id);
              onClose();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 rounded-lg transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Remove Lead</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
          >
            Done
          </button>
        </div>
      </aside>
    </div>
  );
};
