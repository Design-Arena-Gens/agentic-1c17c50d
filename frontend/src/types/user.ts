export type UserRole = 'admin' | 'client' | 'tester';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  title?: string | null;
  bio?: string | null;
  timezone?: string | null;
  avatarUrl?: string | null;
  settings?: Record<string, unknown> | null;
  createdAt?: string;
  updatedAt?: string;
}
