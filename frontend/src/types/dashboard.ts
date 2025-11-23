import type { Payment } from '@/types/payment';
import type { Project } from '@/types/project';
import type { TestCaseSubmission } from '@/types/submission';

export interface AdminDashboardResponse {
  totals: {
    projects: number;
    testers: number;
    clients: number;
    openSubmissions: number;
    pendingPayments: number;
  };
  recentProjects: Project[];
  recentSubmissions: TestCaseSubmission[];
}

export interface ClientDashboardResponse {
  projects: Project[];
  outstandingPayments: Payment[];
}

export interface TesterDashboardResponse {
  assignedProjects: Project[];
  recentSubmissions: TestCaseSubmission[];
  earnings: {
    lifetime: number;
    pending: number;
    last30Days: number;
  };
}
