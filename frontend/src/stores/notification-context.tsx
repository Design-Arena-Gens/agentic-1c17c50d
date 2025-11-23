'use client';

import { ENV } from '@/constants/env';
import { useAuth } from '@/stores/auth-context';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export type NotificationPayload = {
  id: string;
  type: string;
  payload: Record<string, unknown>;
  readAt: string | null;
  createdAt: string;
};

type NotificationContextValue = {
  notifications: NotificationPayload[];
  unreadCount: number;
  markAsRead: (id: string) => Promise<void>;
  refresh: () => Promise<void>;
  isSyncing: boolean;
};

const NotificationContext = createContext<NotificationContextValue | undefined>(
  undefined
);

export function NotificationsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { token, authorizedFetcher } = useAuth();
  const [notifications, setNotifications] = useState<NotificationPayload[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);

  const fetchNotifications = useCallback(async () => {
    if (!token) return;
    setIsSyncing(true);
    try {
      const data = await authorizedFetcher<NotificationPayload[]>(
        `${ENV.API_BASE_URL}/notifications`
      );
      setNotifications(data);
    } finally {
      setIsSyncing(false);
    }
  }, [authorizedFetcher, token]);

  useEffect(() => {
    if (!token) {
      setNotifications([]);
      return;
    }
    void fetchNotifications();
    const interval = window.setInterval(fetchNotifications, 15000);
    return () => window.clearInterval(interval);
  }, [fetchNotifications, token]);

  useEffect(() => {
    if (!token) return;

    const source = new EventSource(
      `${ENV.NOTIFICATION_URL}?token=${encodeURIComponent(token)}`
    );
    source.onmessage = (event) => {
      try {
        const parsed = JSON.parse(event.data) as NotificationPayload;
        setNotifications((prev) => {
          const exists = prev.find((item) => item.id === parsed.id);
          if (exists) {
            return prev.map((item) =>
              item.id === parsed.id ? { ...item, ...parsed } : item
            );
          }
          return [parsed, ...prev].slice(0, 30);
        });
      } catch {
        // ignore parse errors
      }
    };
    source.onerror = () => {
      source.close();
    };
    return () => {
      source.close();
    };
  }, [token]);

  const markAsRead = useCallback(async (id: string) => {
    if (!token) return;
    await authorizedFetcher(
      `${ENV.API_BASE_URL}/notifications/${id}/read`,
      { method: 'POST' }
    ).catch(() => {
      /* graceful no-op */
    });
    setNotifications((items) =>
      items.map((item) =>
        item.id === id ? { ...item, readAt: new Date().toISOString() } : item
      )
    );
  }, [authorizedFetcher, token]);

  const value = useMemo<NotificationContextValue>(
    () => ({
      notifications,
      unreadCount: notifications.filter((item) => !item.readAt).length,
      markAsRead,
      refresh: fetchNotifications,
      isSyncing,
    }),
    [notifications, isSyncing, markAsRead, fetchNotifications]
  );

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error(
      'useNotifications must be used within NotificationsProvider'
    );
  }
  return context;
}
