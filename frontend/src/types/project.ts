import type { User } from '@/types/user';

export type TestingType =
  | 'Functional'
  | 'Regression'
  | 'Security'
  | 'Localization'
  | string;

export interface Project {
  id: number;
  title: string;
  slug: string;
  description: string;
  category: string;
  status: 'draft' | 'active' | 'paused' | 'completed';
  platforms: string[];
  testingTypes: TestingType[];
  rewardPerBug: number;
  rewardCurrency: string;
  startDate?: string | null;
  endDate?: string | null;
  accessLevel: string;
  automationSupported: boolean;
  requirements?: Record<string, unknown> | null;
  tags?: string[] | null;
  testCasesCount: number;
  client?: User | null;
  testers?: User[];
  openBugs?: number;
  resolvedBugs?: number;
  pending_submissions?: number;
  resolved_submissions?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface TestCase {
  id: number;
  title: string;
  steps: string[];
  expectedResult: string;
  priority: string;
  type: string;
  environment?: Record<string, unknown> | null;
  estimatedDurationMinutes?: number | null;
  createdAt?: string;
}
