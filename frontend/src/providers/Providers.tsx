'use client';

import { AuthProvider } from '@/stores/auth-context';
import { NotificationsProvider } from '@/stores/notification-context';
import { AuthSWRProvider } from '@/providers/AuthSWRProvider';
import { ReactNode } from 'react';
import { Toaster } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

type Props = {
  children: ReactNode;
};

export default function Providers({ children }: Props) {
  return (
    <AuthProvider>
      <AuthSWRProvider>
        <NotificationsProvider>
          <AnimatePresence mode="wait">
            <motion.main
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              {children}
            </motion.main>
          </AnimatePresence>
        </NotificationsProvider>
      </AuthSWRProvider>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            fontSize: '0.875rem',
            borderRadius: '12px',
          },
        }}
      />
    </AuthProvider>
  );
}
