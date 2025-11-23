'use client';

import useSWR from 'swr';
import { useMemo, useState } from 'react';
import { ENV } from '@/constants/env';
import { useAuth } from '@/stores/auth-context';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { Badge } from '@/components/ui/Badge';
import { StatusIndicator } from '@/components/ui/StatusIndicator';
import { DataTable } from '@/components/ui/DataTable';
import type { ColumnDef } from '@tanstack/react-table';
import type { TestCaseSubmission } from '@/types/submission';
import { formatDistanceToNow } from 'date-fns';

type FilterState = {
  status: string;
  severity: string;
};

const initialFilters: FilterState = {
  status: 'all',
  severity: 'all',
};

export default function SubmissionsPage() {
  const { token } = useAuth();
  const [filters, setFilters] = useState<FilterState>(initialFilters);

  const query = useMemo(() => {
    const params = new URLSearchParams();
    if (filters.status !== 'all') params.set('status', filters.status);
    if (filters.severity !== 'all') params.set('severity', filters.severity);
    params.set('limit', '50');
    return params.toString();
  }, [filters]);

  const { data, isLoading, mutate } = useSWR(
    token ? `${ENV.API_BASE_URL}/submissions?${query}` : null
  );

  const submissions = useMemo<TestCaseSubmission[]>(() => {
    if (!data) return [];
    if (Array.isArray(data)) return data as TestCaseSubmission[];
    if (Array.isArray(data?.data)) return data.data as TestCaseSubmission[];
    return [];
  }, [data]);

  const severityOptions = useMemo(() => {
    const set = new Set<string>();
    submissions.forEach((submission) => set.add(submission.severity));
    return Array.from(set);
  }, [submissions]);

  const statusOptions = useMemo(() => {
    const set = new Set<string>();
    submissions.forEach((submission) => set.add(submission.status));
    return Array.from(set);
  }, [submissions]);

  const columns = useMemo<ColumnDef<TestCaseSubmission>[]>(
    () => [
      {
        header: 'Reference',
        accessorKey: 'referenceCode',
        cell: ({ row }) => (
          <span className="font-mono text-sm text-[--color-ink]">
            {row.original.referenceCode}
          </span>
        ),
      },
      {
        header: 'Project',
        accessorKey: 'project.title',
        cell: ({ row }) => (
          <span className="text-sm font-semibold text-[--color-ink]">
            {row.original.project?.title}
          </span>
        ),
      },
      {
        header: 'Tester',
        accessorKey: 'tester.name',
        cell: ({ row }) => (
          <span className="text-sm text-[--color-muted]">
            {row.original.tester?.name}
          </span>
        ),
      },
      {
        header: 'Severity',
        accessorKey: 'severity',
        cell: ({ row }) => (
          <Badge
            tone={
              row.original.severity === 'critical'
                ? 'danger'
                : row.original.severity === 'high'
                ? 'warning'
                : 'neutral'
            }
          >
            {row.original.severity}
          </Badge>
        ),
      },
      {
        header: 'Status',
        accessorKey: 'status',
        cell: ({ row }) => (
          <StatusIndicator status={row.original.status} />
        ),
      },
      {
        header: 'Submitted',
        accessorKey: 'createdAt',
        cell: ({ row }) => (
          <span className="text-xs text-[--color-muted]">
            {row.original.createdAt
              ? formatDistanceToNow(new Date(row.original.createdAt), {
                  addSuffix: true,
                })
              : '—'}
          </span>
        ),
      },
      {
        header: 'Award',
        accessorKey: 'awardedAmount',
        cell: ({ row }) => (
          <span className="text-sm font-semibold text-[--color-success]">
            {row.original.awardedAmount
              ? `$${row.original.awardedAmount.toFixed(2)}`
              : '—'}
          </span>
        ),
      },
    ],
    []
  );

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader className="items-center justify-between">
          <div>
            <CardTitle>Submission Backlog</CardTitle>
            <CardDescription>
              Apply quick filters to triage and respond faster.
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={() => setFilters(initialFilters)}>
              Reset
            </Button>
            <Button variant="secondary" size="sm" onClick={() => mutate()}>
              Refresh
            </Button>
          </div>
        </CardHeader>
        <div className="grid gap-4 border-t border-[--color-border] bg-[--color-surface-elevated] px-6 py-4 sm:grid-cols-3">
          <Select
            label="Status"
            value={filters.status}
            onChange={(event) =>
              setFilters((state) => ({ ...state, status: event.target.value }))
            }
          >
            <option value="all">All</option>
            {statusOptions.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </Select>
          <Select
            label="Severity"
            value={filters.severity}
            onChange={(event) =>
              setFilters((state) => ({
                ...state,
                severity: event.target.value,
              }))
            }
          >
            <option value="all">All</option>
            {severityOptions.map((severity) => (
              <option key={severity} value={severity}>
                {severity}
              </option>
            ))}
          </Select>
          <div className="self-end text-right text-xs text-[--color-muted]">
            {isLoading
              ? 'Syncing submissions…'
              : `${submissions.length} submissions in view`}
          </div>
        </div>
      </Card>

      <Card>
        <DataTable
          columns={columns}
          data={submissions}
          emptyState="No submissions match the selected filters."
        />
      </Card>
    </div>
  );
}
