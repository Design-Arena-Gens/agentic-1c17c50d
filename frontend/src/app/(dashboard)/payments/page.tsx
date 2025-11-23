'use client';

import useSWR from 'swr';
import { useMemo, useState } from 'react';
import { ENV } from '@/constants/env';
import { useAuth } from '@/stores/auth-context';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { DataTable } from '@/components/ui/DataTable';
import type { ColumnDef } from '@tanstack/react-table';
import type { Payment } from '@/types/payment';
import { format } from 'date-fns';
import { StatusIndicator } from '@/components/ui/StatusIndicator';

type FilterState = {
  status: string;
};

const initialFilters: FilterState = {
  status: 'all',
};

export default function PaymentsPage() {
  const { token } = useAuth();
  const [filters, setFilters] = useState(initialFilters);

  const params = useMemo(() => {
    const search = new URLSearchParams();
    if (filters.status !== 'all') search.set('status', filters.status);
    search.set('limit', '50');
    return search.toString();
  }, [filters]);

  const { data, isLoading } = useSWR(
    token ? `${ENV.API_BASE_URL}/payments?${params}` : null
  );

  const payments = useMemo<Payment[]>(() => {
    if (!data) return [];
    if (Array.isArray(data)) return data as Payment[];
    if (Array.isArray(data?.data)) return data.data as Payment[];
    return [];
  }, [data]);

  const statusOptions = useMemo(() => {
    const set = new Set<string>();
    payments.forEach((payment) => set.add(payment.status));
    return Array.from(set);
  }, [payments]);

  const columns = useMemo<ColumnDef<Payment>[]>(
    () => [
      {
        header: 'Reference',
        accessorKey: 'reference',
        cell: ({ row }) => (
          <span className="font-mono text-sm text-[--color-ink]">
            {row.original.reference}
          </span>
        ),
      },
      {
        header: 'Recipient',
        accessorKey: 'recipient.name',
        cell: ({ row }) => (
          <span className="text-sm text-[--color-ink]">
            {row.original.recipient?.name}
          </span>
        ),
      },
      {
        header: 'Project',
        accessorKey: 'project.title',
        cell: ({ row }) => (
          <span className="text-sm text-[--color-muted]">
            {row.original.project?.title}
          </span>
        ),
      },
      {
        header: 'Amount',
        accessorKey: 'amount',
        cell: ({ row }) => (
          <span className="text-sm font-semibold text-[--color-success]">
            {row.original.currency} {row.original.amount.toFixed(2)}
          </span>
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
        header: 'Paid At',
        accessorKey: 'paidAt',
        cell: ({ row }) => (
          <span className="text-xs text-[--color-muted]">
            {row.original.paidAt
              ? format(new Date(row.original.paidAt), 'PP')
              : '—'}
          </span>
        ),
      },
    ],
    []
  );

  const totals = useMemo(() => {
    return payments.reduce(
      (acc, payment) => {
        acc.all += payment.amount;
        if (payment.status === 'paid') acc.paid += payment.amount;
        if (payment.status === 'pending') acc.pending += payment.amount;
        return acc;
      },
      { all: 0, paid: 0, pending: 0 }
    );
  }, [payments]);

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader className="items-center justify-between">
          <div>
            <CardTitle>Payment Controls</CardTitle>
            <CardDescription>
              Automate reward releases and maintain transparency with clients
              and testers.
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm">
              Generate payout report
            </Button>
            <Button variant="primary" size="sm">
              Trigger mass payout
            </Button>
          </div>
        </CardHeader>
        <div className="grid gap-4 border-t border-[--color-border] bg-[--color-surface-elevated] px-6 py-4 sm:grid-cols-4">
          <Select
            label="Status filter"
            value={filters.status}
            onChange={(event) =>
              setFilters({ status: event.target.value })
            }
          >
            <option value="all">All</option>
            {statusOptions.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </Select>
          <Summary label="Total volume" value={totals.all} />
          <Summary label="Cleared" value={totals.paid} tone="success" />
          <Summary label="Pending release" value={totals.pending} tone="warning" />
        </div>
      </Card>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Payout Ledger</CardTitle>
            <CardDescription>
              {isLoading
                ? 'Fetching ledger entries…'
                : `${payments.length} records visible`}
            </CardDescription>
          </div>
        </CardHeader>
        <DataTable
          columns={columns}
          data={payments}
          emptyState="No payments match the selected filters."
        />
      </Card>
    </div>
  );
}

function Summary({
  label,
  value,
  tone = 'neutral',
}: {
  label: string;
  value: number;
  tone?: 'neutral' | 'success' | 'warning';
}) {
  return (
    <div className="rounded-[--radius-md] border border-[--color-border] bg-[--color-surface] px-4 py-3">
      <p className="text-xs uppercase tracking-wide text-[--color-muted]">
        {label}
      </p>
      <p
        className={`text-lg font-semibold ${
          tone === 'success'
            ? 'text-[--color-success]'
            : tone === 'warning'
            ? 'text-[--color-warning]'
            : 'text-[--color-ink]'
        }`}
      >
        ${value.toFixed(2)}
      </p>
    </div>
  );
}
