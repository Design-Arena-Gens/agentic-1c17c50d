'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { getNavItemsForRole } from '@/lib/navigation';
import { Icons } from '@/lib/icons';
import { useAuth } from '@/stores/auth-context';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';

export function Sidebar() {
  const { user } = useAuth();
  const pathname = usePathname();

  if (!user) return null;

  const navItems = getNavItemsForRole(user.role);

  return (
    <aside className="flex h-full w-72 flex-col border-r border-[--color-border] bg-[--color-surface] px-6 py-8">
      <Link href="/dashboard" className="mb-10 flex items-center gap-3">
        <span className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[--color-primary-soft] text-[--color-primary]">
          <Icons.DocumentChartBarIcon className="h-5 w-5" aria-hidden />
        </span>
        <div>
          <p className="text-lg font-semibold text-[--color-ink]">
            Testfield
          </p>
          <p className="text-xs uppercase tracking-[0.2em] text-[--color-muted]">
            Crowd QA Platform
          </p>
        </div>
      </Link>

      <div className="mb-8 flex items-center gap-3 rounded-[--radius-md] border border-[--color-border] bg-[--color-surface-elevated] px-4 py-3">
        <Avatar name={user.name} src={user.avatarUrl ?? undefined} size={44} />
        <div className="flex flex-col">
          <span className="text-sm font-semibold text-[--color-ink]">
            {user.name}
          </span>
          <span className="text-xs uppercase tracking-wide text-[--color-muted]">
            {user.role}
          </span>
        </div>
      </div>

      <nav className="flex-1 space-y-2" aria-label="Primary navigation">
        {navItems.map((item) => {
          const Icon = Icons[item.icon as keyof typeof Icons];
          const isActive =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className="group block"
              aria-current={isActive ? 'page' : undefined}
            >
              <div
                className={`flex items-center gap-3 rounded-[--radius-md] px-4 py-3 transition ${
                  isActive
                    ? 'bg-[--color-primary-soft] text-[--color-primary]'
                    : 'text-[--color-muted] hover:bg-[--color-primary-soft]/60 hover:text-[--color-primary]'
                }`}
              >
                {Icon && <Icon className="h-5 w-5" aria-hidden />}
                <div className="flex flex-col">
                  <span className="font-semibold text-[--color-ink] group-hover:text-[--color-primary]">
                    {item.label}
                  </span>
                  <span className="text-xs text-[--color-muted]">
                    {item.description}
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </nav>

      {user.role !== 'tester' && (
        <Button className="w-full" variant="primary">
          New Test Cycle
        </Button>
      )}
    </aside>
  );
}
