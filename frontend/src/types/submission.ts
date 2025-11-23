import type { Project, TestCase } from '@/types/project';
import type { User } from '@/types/user';

export interface TestCaseSubmission {
  id: number;
  referenceCode: string;
  project?: Project;
  testCase?: TestCase | null;
  tester?: User;
  title: string;
  summary: string;
  stepsToReproduce: string[];
  expectedResult: string;
  actualResult: string;
  severity: 'low' | 'medium' | 'high' | 'critical' | string;
  status: 'pending' | 'accepted' | 'rejected' | 'resolved' | 'needs-info';
  attachments?: Array<{ name: string; url: string }>;
  environment?: Record<string, unknown> | null;
  awardedAmount?: number;
  rejectionReason?: string | null;
  reproducedOn?: string | null;
  createdAt?: string;
  updatedAt?: string;
}
