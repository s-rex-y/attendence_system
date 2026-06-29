import React from 'react';

export const LoadingSpinner = ({ fullPage = false }) => {
  if (fullPage) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-50/75 dark:bg-slate-950/75 backdrop-blur-md">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-slate-200 border-t-brand-500 dark:border-slate-800" />
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400 animate-pulse">
            Loading Attendance System...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-48 w-full items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-3 border-slate-200 border-t-brand-500 dark:border-slate-850" />
    </div>
  );
};
export default LoadingSpinner;
