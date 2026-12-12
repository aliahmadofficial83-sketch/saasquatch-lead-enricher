import React from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { DuplicateRecord } from '../types/lead';

interface DuplicatesViewProps {
  duplicates: DuplicateRecord[];
  onBackToLeads: () => void;
}

export const DuplicatesView: React.FC<DuplicatesViewProps> = ({
  duplicates,
  onBackToLeads,
}) => {
  return (
    <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 font-display">
            Automatic Duplicate Removal Log
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            SaaSquatch matches incoming records by normalized email, corporate domain, and
            legal-suffix-stripped company name, keeping the most complete profile.
          </p>
        </div>
        <button
          type="button"
          onClick={onBackToLeads}
          className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
        >
          Back to Lead Queue
        </button>
      </div>

      {duplicates.length === 0 ? (
        <div className="py-16 px-6 text-center">
          <CheckCircle2 className="w-8 h-8 text-emerald-700 mx-auto" aria-hidden="true" />
          <p className="mt-3 text-sm font-medium text-slate-900">
            Zero duplicate records detected
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Every company and email in the current dataset is unique.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3 pl-6 pr-3">Removed Duplicate</th>
                <th className="py-3 px-3">Match Rule</th>
                <th className="py-3 px-3" aria-hidden="true" />
                <th className="py-3 pl-3 pr-6">Merged Into Surviving Lead</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {duplicates.map((dup) => (
                <tr key={dup.id} className="hover:bg-slate-50/70">
                  <td className="py-3 pl-6 pr-3">
                    <div className="font-medium text-slate-900">{dup.removedCompany}</div>
                    <div className="text-xs font-mono text-slate-500">
                      {dup.removedEmail}
                    </div>
                  </td>
                  <td className="py-3 px-3 text-xs font-medium text-amber-800 whitespace-nowrap">
                    {dup.matchReason}
                  </td>
                  <td className="py-3 px-3 text-slate-400">
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </td>
                  <td className="py-3 pl-3 pr-6">
                    <div className="font-medium text-slate-900">{dup.keptCompany}</div>
                    <div className="text-xs font-mono text-slate-500">{dup.keptEmail}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};
