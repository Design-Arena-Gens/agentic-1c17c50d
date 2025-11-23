'use client';

import { forwardRef, useId } from 'react';
import { twMerge } from 'tailwind-merge';

export interface SelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, error, children, id, ...props }, ref) => {
    const generatedId = useId();
    const selectId = id ?? props.name ?? generatedId;

    return (
      <label className="flex w-full flex-col gap-1.5 text-sm text-[--color-ink]">
        {label && <span className="font-semibold text-[--color-muted]">{label}</span>}
        <div className="relative">
          <select
            id={selectId}
            ref={ref}
            className={twMerge(
              'h-11 w-full appearance-none rounded-[--radius-sm] border border-[--color-border] bg-[--color-surface] px-3 pr-10 text-[--color-ink] transition focus-visible:border-[--color-primary] focus-visible:ring-2 focus-visible:ring-[--color-primary-soft]',
              error && 'border-red-400 focus-visible:ring-red-100',
              className
            )}
            {...props}
          >
            {children}
          </select>
          <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-[--color-muted]">
            ▾
          </span>
        </div>
        {error && (
          <span className="text-xs font-medium text-[--color-danger]">
            {error}
          </span>
        )}
      </label>
    );
  }
);

Select.displayName = 'Select';
