'use client';

import { Shell } from '@/components/layout/Shell';
import { usePathname } from 'next/navigation';
import { ReactNode, useMemo } from 'react';
import { NAV_ITEMS } from '@/lib/navigation';

const TITLES: Record<string, { title: string; subtitle: string }> = {
  '/dashboard': {
    title: 'Unified Operations Dashboard',
    subtitle:
      'Monitor coverage, tester momentum, and overall program health in real time.',
  },
  '/projects': {
    title: 'Project Portfolio',
    subtitle:
      'Curated view of active engagements, release readiness, and scope alignment.',
  },
  '/submissions': {
    title: 'Submission Control Center',
    subtitle:
      'Triage, prioritize, and collaborate on incoming findings across environments.',
  },
  '/payments': {
    title: 'Compensation & Incentives',
    subtitle:
      'Track payouts, escrow movements, and upcoming releases at a glance.',
  },
  '/profile': {
    title: 'Professional Profile',
    subtitle:
      'Keep your availability, expertise, and preferences up to date.',
  },
};

export default function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname();

  const { title, subtitle } = useMemo(() => {
    const match = Object.keys(TITLES).find((key) =>
      pathname.startsWith(key)
    );
    if (match) {
      return TITLES[match];
    }
    const navItem =
      NAV_ITEMS.find((item) => pathname.startsWith(item.href)) ??
      TITLES['/dashboard'];
    return {
      title: navItem.label,
      subtitle:
        navItem.description ??
        'Manage your testing programs and community operations.',
    };
  }, [pathname]);

  return <Shell title={title} subtitle={subtitle}>{children}</Shell>;
}
