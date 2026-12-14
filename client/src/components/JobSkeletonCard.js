import React from 'react';

function JobSkeletonCard() {
  return (
    <div className="bg-surface rounded-[var(--radius-lg)] border border-border p-4 sm:p-5 shadow-xs animate-pulse">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 w-full">
          <div className="w-10 h-10 bg-surface-alt rounded-[var(--radius-md)] shrink-0" />
          <div className="space-y-2 flex-1">
            <div className="h-4 bg-surface-alt rounded w-48 max-w-full" />
            <div className="h-3 bg-surface-alt rounded w-32" />
          </div>
        </div>
        <div className="h-6 bg-surface-alt rounded-[var(--radius-sm)] w-20 shrink-0" />
      </div>

      <div className="mt-3 space-y-2">
        <div className="h-3 bg-surface-alt rounded w-full" />
        <div className="h-3 bg-surface-alt rounded w-4/5" />
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <div className="h-6 w-20 bg-surface-alt rounded-[var(--radius-sm)]" />
        <div className="h-6 w-20 bg-surface-alt rounded-[var(--radius-sm)]" />
        <div className="h-6 w-24 bg-surface-alt rounded-[var(--radius-sm)]" />
      </div>

      <div className="mt-4 pt-3 border-t border-border flex items-center justify-between gap-4">
        <div className="h-3.5 w-28 bg-surface-alt rounded" />
        <div className="h-8 w-32 bg-surface-alt rounded-[var(--radius-md)]" />
      </div>
    </div>
  );
}

export default JobSkeletonCard;
