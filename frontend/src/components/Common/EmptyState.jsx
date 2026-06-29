import React from 'react';
import { Database } from 'lucide-react';

export const EmptyState = ({
  title = 'No records found',
  description = 'There are no active records in this section yet.',
  actionLabel,
  onActionClick,
}) => {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 p-12 text-center dark:border-slate-800 bg-white/30 dark:bg-slate-900/30 backdrop-blur-sm">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-850 text-slate-400 dark:text-slate-500 mb-4">
        <Database size={24} />
      </div>
      <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{title}</h3>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 max-w-sm">{description}</p>
      {actionLabel && onActionClick && (
        <button
          onClick={onActionClick}
          className="mt-6 inline-flex items-center justify-center rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 transition-all shadow-md shadow-brand-500/10"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};
export default EmptyState;
