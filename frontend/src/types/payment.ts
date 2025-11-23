import type { Project } from '@/types/project';
import type { User } from '@/types/user';

export interface Payment {
  id: number;
  project?: Project;
  recipient?: User;
  amount: number;
  currency: string;
  status: 'pending' | 'processing' | 'paid' | 'failed';
  reference: string;
  method?: string;
  metadata?: Record<string, unknown> | null;
  paidAt?: string | null;
  escrowReleasedAt?: string | null;
  createdAt?: string;
}
