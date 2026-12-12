import React from 'react';
import { RotateCcw } from 'lucide-react';
import { ScoringConfig } from '../types/lead';
import { DEFAULT_SCORING_CONFIG } from '../utils/leadEngine';

interface ScoringRulesViewProps {
  config: ScoringConfig;
  onChangeConfig: (next: ScoringConfig) => void;
}

const SIZE_BRACKETS = [
  { range: '1 – 10 employees', points: '10 – 20' },
  { range: '11 – 50 employees', points: '21 – 42' },
  { range: '51 – 200 employees', points: '43 – 64' },
  { range: '201 – 500 employees', points: '65 – 78' },
  { range: '501 – 1,000 employees', points: '79 – 90' },
  { range: '1,001 – 5,000 employees', points: '91 – 97' },
  { range: '5,001+ employees', points: '98 – 100' },
];

const REVENUE_BRACKETS = [
  { range: '$1 – $500K', points: '8 – 20' },
  { range: '$500K – $2M', points: '21 – 38' },
  { range: '$2M – $10M', points: '39 – 60' },
  { range: '$10M – $25M', points: '61 – 75' },
  { range: '$25M – $50M', points: '76 – 86' },
  { range: '$50M – $150M', points: '87 – 95' },
  { range: '$150M+', points: '96 – 100' },
];

export const ScoringRulesView: React.FC<ScoringRulesViewProps> = ({
  config,
  onChangeConfig,
}) => {
  const isDefault =
    config.sizeWeight === DEFAULT_SCORING_CONFIG.sizeWeight &&
    config.revenueWeight === DEFAULT_SCORING_CONFIG.revenueWeight &&
    config.highThreshold === DEFAULT_SCORING_CONFIG.highThreshold &&
    config.mediumThreshold === DEFAULT_SCORING_CONFIG.mediumThreshold;

  const handleSizeWeightChange = (newSizeWeight: number) => {
    const clamped = Math.max(10, Math.min(90, newSizeWeight));
    onChangeConfig({
      ...config,
      sizeWeight: clamped,
      revenueWeight: 100 - clamped,
    });
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
          <div>
            <h2 className="text-xl font-bold text-slate-900 font-display">
              0–100 Lead Scoring Model
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Every lead is scored from 0 to 100 using interpolated company headcount and annual
              revenue brackets. Changes recalculate all leads immediately.
            </p>
          </div>
          {!isDefault && (
            <button
              type="button"
              onClick={() => onChangeConfig(DEFAULT_SCORING_CONFIG)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Restore 50/50 Defaults</span>
            </button>
          )}
        </div>

        {/* Interactive Weight & Priority Controls */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
              <span>Factor Weighting</span>
              <span className="font-mono tabular-nums text-teal-800">
                Size {config.sizeWeight}% / Revenue {config.revenueWeight}%
              </span>
            </div>
            <input
              type="range"
              min={10}
              max={90}
              step={5}
              value={config.sizeWeight}
              onChange={(e) => handleSizeWeightChange(Number(e.target.value))}
              aria-label="Company size vs annual revenue weight"
              className="mt-3 w-full accent-teal-700 cursor-pointer"
            />
            <div className="mt-1.5 flex justify-between text-xs text-slate-500">
              <span>Revenue-heavy (10/90)</span>
              <span>Balanced (50/50)</span>
              <span>Headcount-heavy (90/10)</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="high-threshold"
                className="block text-xs font-semibold text-slate-800"
              >
                High Priority Cutoff
              </label>
              <div className="mt-2 flex items-center gap-2">
                <input
                  id="high-threshold"
                  type="number"
                  min={55}
                  max={95}
                  value={config.highThreshold}
                  onChange={(e) => {
                    const val = Math.max(55, Math.min(95, Number(e.target.value) || 75));
                    onChangeConfig({
                      ...config,
                      highThreshold: val,
                      mediumThreshold: Math.min(config.mediumThreshold, val - 10),
                    });
                  }}
                  className="w-24 px-3 py-1.5 font-mono text-sm bg-slate-50 border border-slate-200 rounded-lg tabular-nums focus:outline-none focus:bg-white focus:border-teal-700"
                />
                <span className="text-xs text-slate-500">to 100 pts</span>
              </div>
            </div>

            <div>
              <label
                htmlFor="medium-threshold"
                className="block text-xs font-semibold text-slate-800"
              >
                Medium Priority Cutoff
              </label>
              <div className="mt-2 flex items-center gap-2">
                <input
                  id="medium-threshold"
                  type="number"
                  min={15}
                  max={config.highThreshold - 10}
                  value={config.mediumThreshold}
                  onChange={(e) => {
                    const val = Math.max(
                      15,
                      Math.min(config.highThreshold - 10, Number(e.target.value) || 45)
                    );
                    onChangeConfig({ ...config, mediumThreshold: val });
                  }}
                  className="w-24 px-3 py-1.5 font-mono text-sm bg-slate-50 border border-slate-200 rounded-lg tabular-nums focus:outline-none focus:bg-white focus:border-teal-700"
                />
                <span className="text-xs text-slate-500">
                  to {config.highThreshold - 1} pts
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bracket Reference Tables */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">
              Company Size Sub-Score
            </h3>
            <span className="text-xs font-mono text-slate-500 tabular-nums">
              Weight: {config.sizeWeight}%
            </span>
          </div>
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="py-2.5 px-5 font-semibold">Headcount Tier</th>
                <th className="py-2.5 px-5 font-semibold text-right">Sub-Score (0–100)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {SIZE_BRACKETS.map((row) => (
                <tr key={row.range}>
                  <td className="py-2.5 px-5 text-slate-800">{row.range}</td>
                  <td className="py-2.5 px-5 text-right font-mono text-slate-700 tabular-nums">
                    {row.points}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">
              Annual Revenue Sub-Score
            </h3>
            <span className="text-xs font-mono text-slate-500 tabular-nums">
              Weight: {config.revenueWeight}%
            </span>
          </div>
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="py-2.5 px-5 font-semibold">Revenue Tier (USD)</th>
                <th className="py-2.5 px-5 font-semibold text-right">Sub-Score (0–100)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {REVENUE_BRACKETS.map((row) => (
                <tr key={row.range}>
                  <td className="py-2.5 px-5 text-slate-800">{row.range}</td>
                  <td className="py-2.5 px-5 text-right font-mono text-slate-700 tabular-nums">
                    {row.points}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
};
