'use client';

import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import { useAuth } from '@/stores/auth-context';
import { useNotifications } from '@/stores/notification-context';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { formatDistanceToNow } from 'date-fns';

export function Topbar() {
  const { user, logout } = useAuth();
  const { notifications, unreadCount, markAsRead } = useNotifications();
  const router = useRouter();
  const [isMenuOpen, setMenuOpen] = useState(false);
  const [isNotificationOpen, setNotificationOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[--color-border] bg-[--color-surface] px-8 py-4">
      <div className="relative flex w-96 items-center">
        <MagnifyingGlassIcon
          className="absolute left-3 h-5 w-5 text-[--color-muted]"
          aria-hidden
        />
        <input
          type="search"
          placeholder="Search projects, test cases, or testers"
          className="h-11 w-full rounded-[--radius-md] border border-transparent bg-[--color-surface-elevated] pl-10 pr-3 text-sm text-[--color-ink] focus-visible:border-[--color-primary] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[--color-primary-soft]"
          aria-label="Global search"
        />
      </div>

      <div className="flex items-center gap-4">
        <div className="relative">
          <Button
            variant="ghost"
            size="sm"
            aria-label={`Notifications (${unreadCount} unread)`}
            onClick={() => setNotificationOpen((state) => !state)}
          >
            🔔
            {unreadCount > 0 && (
              <span className="ml-1 rounded-full bg-[--color-danger] px-2 py-0.5 text-xs text-white">
                {unreadCount}
              </span>
            )}
          </Button>
          {isNotificationOpen && (
            <div
              className="absolute right-0 mt-3 w-96 rounded-[--radius-lg] border border-[--color-border] bg-[--color-surface] p-4 shadow-[--shadow-md]"
              role="dialog"
              aria-label="Notifications"
            >
              <div className="mb-3 flex items-center justify-between text-sm font-semibold text-[--color-muted]">
                <span>Recent activity</span>
                <button
                  className="text-xs font-semibold text-[--color-primary]"
                  onClick={() => notifications.forEach((n) => void markAsRead(n.id))}
                >
                  Mark all read
                </button>
              </div>
              <ul className="space-y-3">
                {notifications.slice(0, 6).map((notification) => (
                  <li
                    key={notification.id}
                    className={`rounded-[--radius-md] border border-[--color-border] px-3 py-2 text-sm ${
                      !notification.readAt
                        ? 'bg-[--color-primary-soft]/40'
                        : 'bg-[--color-surface]'
                    }`}
                  >
                    <p className="text-[--color-ink] font-medium">
                      {notification.payload?.title ?? 'New submission'}
                    </p>
                    <p className="text-xs text-[--color-muted]">
                      {notification.payload?.message ??
                        'A tester has submitted an update.'}
                    </p>
                    <div className="mt-1 flex items-center justify-between text-xs text-[--color-muted]">
                      <span>
                        {formatDistanceToNow(
                          new Date(notification.createdAt),
                          { addSuffix: true }
                        )}
                      </span>
                      {!notification.readAt && (
                        <button
                          className="text-[--color-primary]"
                          onClick={() => void markAsRead(notification.id)}
                        >
                          Mark read
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
              {notifications.length === 0 && (
                <p className="text-center text-sm text-[--color-muted]">
                  You’re all caught up!
                </p>
              )}
            </div>
          )}
        </div>

        <div className="relative">
          <button
            className="flex items-center gap-3 rounded-[--radius-md] border border-[--color-border] bg-[--color-surface-elevated] px-3 py-2"
            onClick={() => setMenuOpen((state) => !state)}
            aria-haspopup="menu"
            aria-expanded={isMenuOpen}
          >
            <Avatar
              name={user?.name ?? 'User'}
              src={user?.avatarUrl ?? undefined}
              size={36}
            />
            <div className="flex flex-col text-left">
              <span className="text-sm font-semibold text-[--color-ink]">
                {user?.name}
              </span>
              <span className="text-xs uppercase tracking-wide text-[--color-muted]">
                {user?.role}
              </span>
            </div>
          </button>
          {isMenuOpen && (
            <div
              className="absolute right-0 mt-3 w-52 rounded-[--radius-md] border border-[--color-border] bg-[--color-surface] shadow-[--shadow-md]"
              role="menu"
            >
              <Link
                href="/profile"
                className="block px-4 py-3 text-sm text-[--color-ink] hover:bg-[--color-primary-soft]"
                onClick={() => setMenuOpen(false)}
              >
                View profile
              </Link>
              <button
                className="block w-full px-4 py-3 text-left text-sm text-[--color-danger] hover:bg-red-50"
                onClick={() => {
                  setMenuOpen(false);
                  void logout().then(() => router.push('/login'));
                }}
              >
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
