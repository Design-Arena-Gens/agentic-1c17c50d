'use client';

import { HTMLAttributes } from 'react';
import { twMerge } from 'tailwind-merge';

export function Card({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={twMerge(
        'card relative overflow-hidden border border-[--color-border] bg-[--color-surface] p-6',
        className
      )}
      {...props}
    />
  );
}

export function CardHeader({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={twMerge(
        'flex items-start justify-between gap-4 pb-4',
        className
      )}
      {...props}
    />
  );
}

export function CardTitle({
  className,
  ...props
}: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={twMerge(
        'text-lg font-semibold text-[--color-ink]',
        className
      )}
      {...props}
    />
  );
}

export function CardDescription({
  className,
  ...props
}: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={twMerge('text-sm text-[--color-muted]', className)}
      {...props}
    />
  );
}
