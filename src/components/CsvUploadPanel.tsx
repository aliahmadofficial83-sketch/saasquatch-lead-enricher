import React, { useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Download, FileSpreadsheet, Upload } from 'lucide-react';
import { SAMPLE_CSV_TEMPLATE } from '../data/sampleLeads';
import { RawLeadInput } from '../types/lead';
import { parseCsvToRawLeads } from '../utils/leadEngine';

interface CsvUploadPanelProps {
  existingCount: number;
  onImportLeads: (leads: RawLeadInput[], mode: 'replace' | 'merge', fileName: string) => void;
  onCancel: () => void;
}

export const CsvUploadPanel: React.FC<CsvUploadPanelProps> = ({
  existingCount,
  onImportLeads,
  onCancel,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const [csvText, setCsvText] = useState('');
  const [fileName, setFileName] = useState('Pasted CSV');
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewLeads, setPreviewLeads] = useState<RawLeadInput[] | null>(null);

  const handleParse = (text: string, sourceLabel: string) => {
    setError(null);
    if (!text.trim()) {
      setPreviewLeads(null);
      return;
    }
    try {
      const parsed = parseCsvToRawLeads(text, sourceLabel);
      setPreviewLeads(parsed);
      setFileName(sourceLabel);
    } catch (err) {
      setPreviewLeads(null);
      setError(err instanceof Error ? err.message : 'Unable to parse CSV content.');
    }
  };

  const handleFile = (file: File) => {
    if (!file.name.toLowerCase().endsWith('.csv') && file.type !== 'text/csv') {
      setError('Please upload a valid .csv file.');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = String(e.target?.result || '');
      setCsvText(text);
      handleParse(text, file.name);
    };
    reader.onerror = () => {
      setError('Failed to read the selected file.');
    };
    reader.readAsText(file);
  };

  const handleDownloadSampleTemplate = () => {
    const blob = new Blob([SAMPLE_CSV_TEMPLATE], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'saasquatch-sample-template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleLoadTemplateIntoEditor = () => {
    setCsvText(SAMPLE_CSV_TEMPLATE);
    handleParse(SAMPLE_CSV_TEMPLATE, 'sample-template.csv');
  };

  return (
    <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-bold text-slate-900 font-display">
            Import Company Leads via CSV
          </h2>
          <p className="mt-1 text-sm text-slate-600 max-w-2xl">
            Upload a CSV spreadsheet with company, email, headcount, and revenue columns.
            SaaSquatch automatically removes duplicates, validates business email domains, and
            assigns a 0–100 lead score.
          </p>
        </div>
        <button
          type="button"
          onClick={handleDownloadSampleTemplate}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
          <span>Download Sample CSV</span>
        </button>
      </div>

      {/* Mode Selection */}
      <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <span className="text-xs font-semibold text-slate-700">Import Strategy</span>
        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
          <button
            type="button"
            onClick={() => setImportMode('merge')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              importMode === 'merge'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Merge & Deduplicate ({existingCount} existing)
          </button>
          <button
            type="button"
            onClick={() => setImportMode('replace')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              importMode === 'replace'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Replace Current List
          </button>
        </div>
      </div>

      {/* Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          const file = e.dataTransfer.files?.[0];
          if (file) handleFile(file);
        }}
        onClick={() => fileInputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            fileInputRef.current?.click();
          }
        }}
        className={`mt-5 border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
          isDragging
            ? 'border-teal-700 bg-teal-50/50'
            : 'border-slate-300 bg-slate-50/50 hover:border-slate-400 hover:bg-slate-50'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,text/csv"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
            e.target.value = '';
          }}
        />
        <div className="mx-auto w-10 h-10 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-600">
          <Upload className="w-5 h-5" aria-hidden="true" />
        </div>
        <p className="mt-3 text-sm font-medium text-slate-900">
          Drop your CSV file here, or click to browse
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Recognizes columns like company, domain, email, employees, annual_revenue, contact_name, industry
        </p>
      </div>

      {/* Paste CSV Alternative */}
      <div className="mt-6">
        <div className="flex items-center justify-between mb-2">
          <label htmlFor="csv-paste-area" className="text-xs font-semibold text-slate-700">
            Or paste raw CSV rows directly
          </label>
          <button
            type="button"
            onClick={handleLoadTemplateIntoEditor}
            className="text-xs font-medium text-teal-700 hover:text-teal-800 hover:underline"
          >
            Load Sample Rows
          </button>
        </div>
        <textarea
          id="csv-paste-area"
          rows={5}
          value={csvText}
          onChange={(e) => {
            setCsvText(e.target.value);
            handleParse(e.target.value, 'Pasted CSV');
          }}
          placeholder="company,domain,email,employees,annual_revenue&#10;Acme Cloud,acmecloud.io,maya@acmecloud.io,450,$48.5M"
          className="w-full p-3 font-mono text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-teal-700 focus:ring-1 focus:ring-teal-700"
        />
      </div>

      {/* Parse Feedback */}
      {error && (
        <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2.5 text-xs text-red-800">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {previewLeads && !error && (
        <div className="mt-4 p-4 rounded-lg bg-emerald-50/70 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <CheckCircle2
              className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700"
              aria-hidden="true"
            />
            <div className="text-xs text-emerald-900">
              <div className="font-semibold flex items-center gap-1.5">
                <FileSpreadsheet className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  Parsed {previewLeads.length} rows from {fileName}
                </span>
              </div>
              <div className="mt-0.5 text-emerald-800">
                Ready to deduplicate, validate business emails, and compute 0–100 lead scores.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="mt-6 pt-5 border-t border-slate-200 flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={!previewLeads || previewLeads.length === 0}
          onClick={() => {
            if (previewLeads) {
              onImportLeads(previewLeads, importMode, fileName);
            }
          }}
          className="px-4 py-2 text-xs font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
        >
          Process & Score {previewLeads ? `${previewLeads.length} Rows` : 'CSV'}
        </button>
      </div>
    </section>
  );
};
