'use client';

import { forwardRef } from 'react';
import { twMerge } from 'tailwind-merge';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-[--color-primary] text-white shadow-[--shadow-sm] hover:shadow-[--shadow-primary] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[--color-primary-soft]',
  secondary:
    'bg-[--color-surface] text-[--color-ink] border border-[--color-border] hover:border-[--color-primary] hover:text-[--color-primary]',
  ghost:
    'bg-transparent text-[--color-muted] hover:text-[--color-primary] hover:bg-[--color-primary-soft]',
  danger:
    'bg-[--color-danger] text-white hover:bg-red-600 focus-visible:ring-4 focus-visible:ring-red-200',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'rounded-[--radius-xs] px-3 py-1.5 text-sm',
  md: 'rounded-[--radius-sm] px-4 py-2 text-sm font-semibold',
  lg: 'rounded-[--radius-md] px-6 py-3 text-base font-semibold',
};

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  href?: string;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', disabled, href, ...props }, ref) => {
    const classes = twMerge(
      'inline-flex items-center justify-center gap-2 transition-all duration-150 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60',
      variantClasses[variant],
      sizeClasses[size],
      className
    );

    if (href) {
      return (
        <a
          href={href}
          className={classes}
          aria-disabled={disabled}
          {...(props as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
        />
      );
    }

    return (
      <button
        className={classes}
        disabled={disabled}
        ref={ref}
        {...props}
      />
    );
  }
);

Button.displayName = 'Button';
