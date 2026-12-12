import React from 'react';
import { EnrichedLead } from '../types/lead';

interface KpiStripProps {
  leads: EnrichedLead[];
  rawCount: number;
  duplicatesRemoved: number;
  onInspectDuplicates: () => void;
}

export const KpiStrip: React.FC<KpiStripProps> = ({
  leads,
  rawCount,
  duplicatesRemoved,
  onInspectDuplicates,
}) => {
  const totalLeads = leads.length;
  const avgScore =
    totalLeads > 0
      ? Math.round(leads.reduce((sum, l) => sum + l.score.totalScore, 0) / totalLeads)
      : 0;
  const validBusinessCount = leads.filter(
    (l) => l.emailValidation.isBusinessDomain
  ).length;
  const validBusinessRate =
    totalLeads > 0 ? Math.round((validBusinessCount / totalLeads) * 100) : 0;
  const highPriorityCount = leads.filter((l) => l.score.priority === 'High').length;

  return (
    <section
      aria-label="Pipeline Summary"
      className="bg-white border border-slate-200 rounded-xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200"
    >
      <div className="p-5">
        <div className="text-xs font-medium text-slate-500">Unique Company Leads</div>
        <div className="mt-1.5 flex items-baseline gap-2">
          <span className="text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {totalLeads}
          </span>
          <span className="text-xs text-slate-500 tabular-nums">
            from {rawCount} raw rows
          </span>
        </div>
      </div>

      <div className="p-5">
        <div className="text-xs font-medium text-slate-500">Average Lead Score</div>
        <div className="mt-1.5 flex items-baseline gap-2">
          <span className="text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {avgScore}
            <span className="text-sm font-normal text-slate-400"> / 100</span>
          </span>
          <span className="text-xs text-slate-500 tabular-nums">
            {highPriorityCount} high priority
          </span>
        </div>
      </div>

      <div className="p-5">
        <div className="text-xs font-medium text-slate-500">Business Email Rate</div>
        <div className="mt-1.5 flex items-baseline gap-2">
          <span className="text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {validBusinessRate}%
          </span>
          <span className="text-xs text-slate-500 tabular-nums">
            {validBusinessCount} of {totalLeads} corporate
          </span>
        </div>
      </div>

      <div className="p-5">
        <div className="text-xs font-medium text-slate-500">Duplicates Removed</div>
        <div className="mt-1.5 flex items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 font-mono tabular-nums">
              {duplicatesRemoved}
            </span>
            <span className="text-xs text-slate-500">Auto-deduplicated</span>
          </div>
          {duplicatesRemoved > 0 && (
            <button
              type="button"
              onClick={onInspectDuplicates}
              className="text-xs font-medium text-teal-700 hover:text-teal-800 hover:underline whitespace-nowrap shrink-0"
            >
              Inspect
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
