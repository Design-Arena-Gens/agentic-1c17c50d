'use client';

import Image from 'next/image';
import { HTMLAttributes } from 'react';
import { twMerge } from 'tailwind-merge';

interface AvatarProps extends HTMLAttributes<HTMLDivElement> {
  src?: string | null;
  name: string;
  size?: number;
}

export function Avatar({ src, name, size = 40, className, ...props }: AvatarProps) {
  const initials = name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div
      className={twMerge(
        'relative flex shrink-0 items-center justify-center rounded-full bg-[--color-primary-soft] text-sm font-semibold text-[--color-primary]',
        className
      )}
      style={{ width: size, height: size }}
      aria-label={name}
      {...props}
    >
      {src ? (
        <Image
          src={src}
          alt={name}
          width={size}
          height={size}
          className="rounded-full object-cover"
        />
      ) : (
        <span>{initials}</span>
      )}
    </div>
  );
}
