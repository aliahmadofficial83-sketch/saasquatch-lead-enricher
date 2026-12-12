import React, { useState } from 'react';
import { X } from 'lucide-react';
import { RawLeadInput } from '../types/lead';
import { parseEmployeeCount, parseRevenueUsd } from '../utils/leadEngine';

interface AddLeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddLead: (lead: RawLeadInput) => void;
}

export const AddLeadModal: React.FC<AddLeadModalProps> = ({
  isOpen,
  onClose,
  onAddLead,
}) => {
  const [company, setCompany] = useState('');
  const [domain, setDomain] = useState('');
  const [industry, setIndustry] = useState('B2B SaaS');
  const [contactName, setContactName] = useState('');
  const [role, setRole] = useState('');
  const [email, setEmail] = useState('');
  const [employees, setEmployees] = useState('120');
  const [revenue, setRevenue] = useState('$14M');
  const [location, setLocation] = useState('Austin, TX');
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim()) {
      setError('Company name is required.');
      return;
    }
    if (!email.trim()) {
      setError('Email address is required.');
      return;
    }

    onAddLead({
      id: `manual-${Date.now()}`,
      company: company.trim(),
      domain: domain.trim(),
      industry: industry.trim() || 'B2B Software',
      contactName: contactName.trim() || 'Primary Contact',
      role: role.trim() || 'Decision Maker',
      email: email.trim(),
      employees: parseEmployeeCount(employees),
      annualRevenue: parseRevenueUsd(revenue),
      location: location.trim() || 'United States',
      source: 'Manual Entry',
    });

    setCompany('');
    setDomain('');
    setContactName('');
    setRole('');
    setEmail('');
    setError(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-slate-900/30"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-lead-title"
        className="relative z-10 w-full max-w-lg bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h3 id="add-lead-title" className="text-base font-bold text-slate-900 font-display">
            Add Company Lead
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1 text-slate-400 hover:text-slate-700 rounded-lg"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          {error && (
            <div className="p-2.5 bg-red-50 border border-red-200 text-red-700 rounded-lg">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="lead-company" className="block font-semibold text-slate-700 mb-1">
                Company Name *
              </label>
              <input
                id="lead-company"
                type="text"
                required
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Acme Cloud Systems"
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-teal-700"
              />
            </div>

            <div>
              <label htmlFor="lead-domain" className="block font-semibold text-slate-700 mb-1">
                Company Website
              </label>
              <input
                id="lead-domain"
                type="text"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                placeholder="acmecloud.io"
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-teal-700"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="lead-contact" className="block font-semibold text-slate-700 mb-1">
                Contact Name
              </label>
              <input
                id="lead-contact"
                type="text"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="Maya Lin"
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-teal-700"
              />
            </div>

            <div>
              <label htmlFor="lead-role" className="block font-semibold text-slate-700 mb-1">
                Title / Role
              </label>
              <input
                id="lead-role"
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="VP of Sales"
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-teal-700"
              />
            </div>
          </div>

          <div>
            <label htmlFor="lead-email" className="block font-semibold text-slate-700 mb-1">
              Business Email *
            </label>
            <input
              id="lead-email"
              type="text"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="maya.lin@acmecloud.io"
              className="w-full px-3 py-2 text-sm font-mono bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-teal-700"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="lead-employees" className="block font-semibold text-slate-700 mb-1">
                Company Size
              </label>
              <input
                id="lead-employees"
                type="text"
                value={employees}
                onChange={(e) => setEmployees(e.target.value)}
                placeholder="250"
                className="w-full px-3 py-2 text-sm font-mono bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-teal-700"
              />
            </div>

            <div>
              <label htmlFor="lead-revenue" className="block font-semibold text-slate-700 mb-1">
                Annual Revenue
              </label>
              <input
                id="lead-revenue"
                type="text"
                value={revenue}
                onChange={(e) => setRevenue(e.target.value)}
                placeholder="$14M"
                className="w-full px-3 py-2 text-sm font-mono bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-teal-700"
              />
            </div>

            <div>
              <label htmlFor="lead-industry" className="block font-semibold text-slate-700 mb-1">
                Industry
              </label>
              <input
                id="lead-industry"
                type="text"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                placeholder="B2B SaaS"
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-teal-700"
              />
            </div>
          </div>

          <div>
            <label htmlFor="lead-location" className="block font-semibold text-slate-700 mb-1">
              Location
            </label>
            <input
              id="lead-location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Austin, TX"
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-teal-700"
            />
          </div>

          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800"
            >
              Add & Score Lead
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
