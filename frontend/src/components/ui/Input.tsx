'use client';

import { forwardRef, useId } from 'react';
import { twMerge } from 'tailwind-merge';

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  description?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, description, error, id, ...props }, ref) => {
    const generatedId = useId();
    const fieldId = id ?? props.name ?? generatedId;

    return (
      <label className="flex w-full flex-col gap-1.5 text-sm text-[--color-ink]">
        {label && (
          <span className="font-semibold text-[--color-muted]">{label}</span>
        )}
        <input
          ref={ref}
          id={fieldId}
          className={twMerge(
            'h-11 rounded-[--radius-sm] border border-[--color-border] bg-[--color-surface] px-3 text-[--color-ink] transition focus-visible:border-[--color-primary] focus-visible:ring-2 focus-visible:ring-[--color-primary-soft]',
            error && 'border-red-400 focus-visible:ring-red-100',
            className
          )}
          {...props}
        />
        {description && !error && (
          <span className="text-xs text-[--color-muted]">{description}</span>
        )}
        {error && (
          <span className="text-xs font-medium text-[--color-danger]">
            {error}
          </span>
        )}
      </label>
    );
  }
);

Input.displayName = 'Input';
