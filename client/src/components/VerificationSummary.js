import React from 'react';
import RiskBadge from './RiskBadge';

export default function VerificationSummary({ riskAssessment, reportCount = 0, className = '' }) {
  if (!riskAssessment) return null;

  const {
    score = 0,
    severity = 'low',
    checks = [],
    checkedAt,
  } = riskAssessment;

  const formattedDate = checkedAt
    ? new Date(checkedAt).toLocaleDateString()
    : 'Recently';

  return (
    <div
      className={`rounded-[var(--radius-lg)] border border-border bg-surface p-5 shadow-xs ${className}`}
    >
      <div className="flex items-center justify-between gap-3 border-b border-border pb-3.5">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-md bg-success-bg text-success border border-success/30 flex items-center justify-center shrink-0">
            <svg
              className="w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.3}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"
              />
            </svg>
          </div>
          <div>
            <h3 className="font-ui font-bold text-sm text-text leading-none">
              Listing Trust &amp; Risk Signals
            </h3>
            <p className="font-mono text-[11px] text-text-muted mt-1">
              Checked {formattedDate}
              {reportCount > 0 ? ` · ${reportCount} community report${reportCount > 1 ? 's' : ''}` : ''}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <RiskBadge level={severity} size="xs" />
          <div className="text-right">
            <span className="font-number text-sm font-bold text-text">
              {score}
              <span className="text-text-muted font-normal text-[10px]">/100</span>
            </span>
            <p className="text-[10px] text-text-muted font-ui uppercase tracking-wide">
              Risk Score
            </p>
          </div>
        </div>
      </div>

      {checks.length > 0 && (
        <div className="mt-3.5 space-y-2.5">
          {checks.map((check) => {
            const isPass = check.status === 'PASS';
            return (
              <div key={check.id} className="flex items-start gap-2.5 text-xs">
                <span
                  className={`font-mono text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0 border ${
                    isPass
                      ? 'text-success bg-success-bg border-success/30'
                      : 'text-warning bg-warning-bg border-warning/30'
                  }`}
                >
                  {isPass ? 'PASS' : 'FLAG'}
                </span>
                <div className="min-w-0">
                  <span className="font-ui font-semibold text-text block leading-tight">
                    {check.label}
                  </span>
                  {check.detail && (
                    <span className="font-ui text-[11px] text-text-muted block mt-0.5">
                      {check.detail}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
