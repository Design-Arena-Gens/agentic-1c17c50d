'use client';

import { twMerge } from 'tailwind-merge';

interface StatusIndicatorProps {
  status: string;
  className?: string;
}

const statusMap: Record<string, { label: string; tone: string }> = {
  draft: { label: 'Draft', tone: 'bg-slate-200 text-slate-700' },
  active: { label: 'Active', tone: 'bg-green-100 text-green-700' },
  paused: { label: 'Paused', tone: 'bg-yellow-100 text-yellow-700' },
  completed: { label: 'Completed', tone: 'bg-blue-100 text-blue-700' },
  pending: { label: 'Pending', tone: 'bg-yellow-100 text-yellow-700' },
  accepted: { label: 'Accepted', tone: 'bg-green-100 text-green-700' },
  rejected: { label: 'Rejected', tone: 'bg-red-100 text-red-600' },
  resolved: { label: 'Resolved', tone: 'bg-sky-100 text-sky-700' },
};

export function StatusIndicator({ status, className }: StatusIndicatorProps) {
  const key = status.toLowerCase();
  const { label, tone } = statusMap[key] ?? {
    label: status,
    tone: 'bg-[--color-primary-soft] text-[--color-primary]',
  };

  return (
    <span
      className={twMerge(
        'inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide',
        tone,
        className
      )}
    >
      {label}
    </span>
  );
}
