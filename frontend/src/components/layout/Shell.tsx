'use client';

import { ReactNode, useEffect } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Topbar } from '@/components/layout/Topbar';
import { useAuth } from '@/stores/auth-context';
import { useRouter } from 'next/navigation';

interface ShellProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
}

export function Shell({ title, subtitle, children }: ShellProps) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace('/login');
    }
  }, [isLoading, user, router]);

  if (isLoading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[--color-background]">
        <div className="rounded-[--radius-md] border border-[--color-border] bg-[--color-surface] px-6 py-4 text-sm text-[--color-muted] shadow-sm">
          Authenticating…
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[--color-background]">
      <Sidebar />
      <div className="flex min-h-screen flex-1 flex-col">
        <Topbar />
        <main className="flex-1 space-y-8 px-12 py-8">
          <div>
            <h1 className="text-2xl font-semibold text-[--color-ink]">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-2 max-w-2xl text-sm text-[--color-muted]">
                {subtitle}
              </p>
            )}
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
