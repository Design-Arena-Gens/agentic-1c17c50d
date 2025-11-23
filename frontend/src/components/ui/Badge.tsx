'use client';

import { HTMLAttributes } from 'react';
import { twMerge } from 'tailwind-merge';

type BadgeTone = 'neutral' | 'success' | 'warning' | 'danger' | 'info';

const toneClasses: Record<BadgeTone, string> = {
  neutral:
    'bg-[--color-primary-soft] text-[--color-primary]',
  success:
    'bg-[--color-success-soft] text-[--color-success]',
  warning:
    'bg-yellow-100 text-yellow-700',
  danger:
    'bg-red-100 text-red-600',
  info:
    'bg-sky-100 text-sky-600',
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

export function Badge({ className, tone = 'neutral', ...props }: BadgeProps) {
  return (
    <span
      className={twMerge(
        'inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold tracking-wide',
        toneClasses[tone],
        className
      )}
      {...props}
    />
  );
}
