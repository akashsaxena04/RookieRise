import React, { useState } from 'react';
import { reportsAPI } from '../services/api';
import { toast } from 'react-toastify';
import Button from './ui/Button';

const REPORT_CATEGORIES = [
  { value: 'registration_fee', label: 'Asking for Registration / Application Fee' },
  { value: 'payment_scam', label: 'Training Fee / Security Deposit Request' },
  { value: 'company_impersonation', label: 'Suspected Company Impersonation' },
  { value: 'fake_listing', label: 'Fake or Non-Existent Role' },
  { value: 'misleading_information', label: 'Misleading Salary or Job Details' },
  { value: 'other', label: 'Other Trust & Safety Issue' },
];

export default function ReportListingModal({ jobId, jobTitle, isOpen, onClose, onReported }) {
  const [category, setCategory] = useState('registration_fee');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!description.trim()) {
      toast.error('Please describe the issue before submitting.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await reportsAPI.createReport({ jobId, category, description });
      if (result.success) {
        toast.success('Listing reported for review. Thank you for keeping RookieRise safe.');
        setDescription('');
        onReported?.();
        onClose();
      } else {
        toast.error(result.error || 'Could not submit report.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="fixed inset-0 bg-black/50 backdrop-blur-xs" />

      <div className="relative z-10 w-full max-w-md rounded-[var(--radius-lg)] border border-border bg-surface p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-border">
          <div>
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-danger block">
              Trust &amp; Safety
            </span>
            <h3 className="font-display text-xl text-text mt-0.5">Report Listing</h3>
            {jobTitle && (
              <p className="font-ui text-xs text-text-muted mt-0.5 truncate max-w-[300px]">
                {jobTitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-[var(--radius-sm)] text-text-muted hover:text-text hover:bg-surface-alt"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="block font-ui text-xs font-bold text-text mb-1.5">
              Reason
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2.5 bg-background border border-border rounded-[var(--radius-md)] text-xs text-text outline-none focus:border-primary"
            >
              {REPORT_CATEGORIES.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-ui text-xs font-bold text-text mb-1.5">
              Details *
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              placeholder="Explain what seemed suspicious or misleading..."
              className="w-full p-3 bg-background border border-border rounded-[var(--radius-md)] text-xs text-text outline-none focus:border-primary resize-none placeholder:text-text-muted"
              required
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" size="sm" onClick={onClose} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" variant="danger" size="sm" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Report'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
