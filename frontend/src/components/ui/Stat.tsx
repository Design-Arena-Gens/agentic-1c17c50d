'use client';

import { HTMLAttributes } from 'react';
import { twMerge } from 'tailwind-merge';

interface StatProps extends HTMLAttributes<HTMLDivElement> {
  label: string;
  value: string | number;
  delta?: {
    value: number;
    isPositive?: boolean;
  };
  icon?: React.ReactNode;
}

export function Stat({
  label,
  value,
  delta,
  icon,
  className,
  ...props
}: StatProps) {
  return (
    <div
      className={twMerge(
        'card flex flex-col gap-3 border border-[--color-border] p-5 shadow-sm',
        className
      )}
      {...props}
    >
      <div className="flex items-center justify-between gap-3 text-sm text-[--color-muted]">
        <span>{label}</span>
        {icon && <span className="text-[--color-primary]">{icon}</span>}
      </div>
      <div className="text-3xl font-semibold text-[--color-ink]">{value}</div>
      {delta && (
        <div
          className={twMerge(
            'text-sm font-medium',
            delta.isPositive ? 'text-[--color-success]' : 'text-[--color-danger]'
          )}
        >
          {delta.isPositive ? '▲' : '▼'} {Math.abs(delta.value).toFixed(1)}%
        </div>
      )}
    </div>
  );
}
