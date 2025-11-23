'use client';

import useSWR from 'swr';
import { ENV } from '@/constants/env';
import { useAuth } from '@/stores/auth-context';
import { Stat } from '@/components/ui/Stat';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { DataTable } from '@/components/ui/DataTable';
import { StatusIndicator } from '@/components/ui/StatusIndicator';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ensureChartRegistration } from '@/lib/chart';
import { Line, Doughnut } from 'react-chartjs-2';
import type {
  AdminDashboardResponse,
  ClientDashboardResponse,
  TesterDashboardResponse,
} from '@/types/dashboard';
import type { ColumnDef } from '@tanstack/react-table';
import { format } from 'date-fns';
import { useMemo } from 'react';

ensureChartRegistration();

export default function DashboardPage() {
  const { user, token } = useAuth();
  const { data, isLoading } = useSWR(
    token ? `${ENV.API_BASE_URL}/dashboard` : null
  );

  if (!user) return null;

  if (isLoading || !data) {
    return (
      <div className="rounded-[--radius-md] border border-[--color-border] bg-[--color-surface] p-6 text-sm text-[--color-muted] shadow-sm">
        Loading dashboard insights…
      </div>
    );
  }

  if (user.role === 'admin') {
    return <AdminDashboard data={data as AdminDashboardResponse} />;
  }

  if (user.role === 'client') {
    return <ClientDashboard data={data as ClientDashboardResponse} />;
  }

  return <TesterDashboard data={data as TesterDashboardResponse} />;
}

function AdminDashboard({ data }: { data: AdminDashboardResponse }) {
  const stats = [
    {
      label: 'Active Projects',
      value: data.totals.projects,
      delta: { value: 5.7, isPositive: true },
      icon: '📁',
    },
    {
      label: 'Community Testers',
      value: data.totals.testers,
      delta: { value: 3.2, isPositive: true },
      icon: '🧑‍🤝‍🧑',
    },
    {
      label: 'Open Findings',
      value: data.totals.openSubmissions,
      delta: { value: 1.4, isPositive: false },
      icon: '🐞',
    },
    {
      label: 'Pending Payouts',
      value: `$${data.totals.pendingPayments.toFixed(2)}`,
      delta: { value: 2.1, isPositive: false },
      icon: '💵',
    },
  ];

  const lineChartData = useMemo(
    () => ({
      labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
      datasets: [
        {
          label: 'New Findings',
          data: [12, 18, 25, 16],
          tension: 0.4,
          borderColor: 'rgba(37, 99, 235, 1)',
          backgroundColor: 'rgba(37, 99, 235, 0.15)',
          fill: true,
        },
        {
          label: 'Resolved',
          data: [8, 14, 21, 19],
          tension: 0.4,
          borderColor: 'rgba(16, 185, 129, 1)',
          backgroundColor: 'rgba(16, 185, 129, 0.1)',
          fill: true,
        },
      ],
    }),
    []
  );

  const doughnutData = useMemo(
    () => ({
      labels: ['Functional', 'Regression', 'Localization', 'Security'],
      datasets: [
        {
          label: 'Testing Mix',
          data: [45, 30, 15, 10],
          backgroundColor: [
            'rgba(37, 99, 235, 0.9)',
            'rgba(14, 165, 233, 0.9)',
            'rgba(16, 185, 129, 0.9)',
            'rgba(249, 115, 22, 0.9)',
          ],
          borderWidth: 0,
        },
      ],
    }),
    []
  );

  const projectColumns = useMemo<ColumnDef<AdminDashboardResponse['recentProjects'][number]>[]>(
    () => [
      {
        header: 'Project',
        accessorKey: 'title',
        cell: ({ row }) => (
          <div>
            <p className="font-semibold text-[--color-ink]">
              {row.original.title}
            </p>
            <p className="text-xs text-[--color-muted]">
              {row.original.category}
            </p>
          </div>
        ),
      },
      {
        header: 'Client',
        accessorKey: 'client.name',
        cell: ({ row }) => (
          <span className="text-sm text-[--color-muted]">
            {row.original.client?.name}
          </span>
        ),
      },
      {
        header: 'Reward',
        accessorKey: 'rewardPerBug',
        cell: ({ row }) => (
          <span className="text-sm font-semibold text-[--color-ink]">
            {row.original.rewardCurrency} {row.original.rewardPerBug.toFixed(2)}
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
        header: 'Open Bugs',
        accessorKey: 'openBugs',
        cell: ({ row }) => (
          <Badge tone="warning">{row.original.openBugs ?? 0}</Badge>
        ),
      },
    ],
    []
  );

  const submissionColumns = useMemo<ColumnDef<AdminDashboardResponse['recentSubmissions'][number]>[]>(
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
        header: 'Tester',
        accessorKey: 'tester.name',
        cell: ({ row }) => (
          <span className="text-sm text-[--color-ink]">
            {row.original.tester?.name}
          </span>
        ),
      },
      {
        header: 'Project',
        accessorKey: 'project.title',
        cell: ({ row }) => (
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-[--color-ink]">
              {row.original.project?.title}
            </span>
            <span className="text-xs text-[--color-muted]">
              {format(new Date(row.original.createdAt ?? Date.now()), 'PP')}
            </span>
          </div>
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
    ],
    []
  );

  return (
    <div className="space-y-8">
      <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Stat
            key={stat.label}
            label={stat.label}
            value={stat.value}
            delta={stat.delta}
            icon={<span>{stat.icon}</span>}
          />
        ))}
      </section>

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader className="items-center justify-between">
            <div>
              <CardTitle>Signal to Resolution</CardTitle>
              <CardDescription>
                Tracking weekly inflow vs. resolution throughput.
              </CardDescription>
            </div>
            <Button variant="secondary" size="sm">
              Export CSV
            </Button>
          </CardHeader>
          <Line
            data={lineChartData}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: { position: 'top', labels: { usePointStyle: true } },
              },
              scales: {
                y: {
                  beginAtZero: true,
                  ticks: {
                    stepSize: 5,
                  },
                  grid: { color: 'rgba(148, 163, 184, 0.2)' },
                },
                x: {
                  grid: { display: false },
                },
              },
            }}
            height={320}
          />
        </Card>
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Testing Practice Mix</CardTitle>
              <CardDescription>
                Distribution across functional domains.
              </CardDescription>
            </div>
          </CardHeader>
          <Doughnut
            data={doughnutData}
            options={{
              plugins: {
                legend: {
                  position: 'bottom',
                  labels: { boxWidth: 16 },
                },
              },
            }}
          />
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Recently Activated Projects</CardTitle>
              <CardDescription>
                Key engagements launched in the last sprint.
              </CardDescription>
            </div>
          </CardHeader>
          <DataTable columns={projectColumns} data={data.recentProjects} />
        </Card>
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Latest Findings</CardTitle>
              <CardDescription>
                High-signal submissions requiring triage attention.
              </CardDescription>
            </div>
          </CardHeader>
          <DataTable columns={submissionColumns} data={data.recentSubmissions} />
        </Card>
      </section>
    </div>
  );
}

function ClientDashboard({ data }: { data: ClientDashboardResponse }) {
  const projectColumns = useMemo<ColumnDef<ClientDashboardResponse['projects'][number]>[]>(
    () => [
      {
        header: 'Project',
        accessorKey: 'title',
        cell: ({ row }) => (
          <div>
            <p className="font-semibold text-[--color-ink]">
              {row.original.title}
            </p>
            <p className="text-xs text-[--color-muted]">
              {row.original.category}
            </p>
          </div>
        ),
      },
      {
        header: 'Platforms',
        accessorKey: 'platforms',
        cell: ({ row }) => (
          <div className="flex flex-wrap gap-1">
            {row.original.platforms?.map((item) => (
              <Badge key={item} tone="info">
                {item}
              </Badge>
            ))}
          </div>
        ),
      },
      {
        header: 'Open',
        accessorKey: 'pending_submissions',
        cell: ({ row }) => (
          <span className="font-semibold text-[--color-warning]">
            {row.original.pending_submissions}
          </span>
        ),
      },
      {
        header: 'Resolved',
        accessorKey: 'resolved_submissions',
        cell: ({ row }) => (
          <span className="font-semibold text-[--color-success]">
            {row.original.resolved_submissions}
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
    ],
    []
  );

  const paymentColumns = useMemo<ColumnDef<ClientDashboardResponse['outstandingPayments'][number]>[]>(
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
        header: 'Amount',
        accessorKey: 'amount',
        cell: ({ row }) => (
          <span className="font-semibold text-[--color-ink]">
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
    ],
    []
  );

  return (
    <div className="space-y-8">
      <section>
        <Card>
          <CardHeader className="items-center justify-between">
            <div>
              <CardTitle>Active Testing Programs</CardTitle>
              <CardDescription>
                Invite additional testers or adjust scope mid-cycle.
              </CardDescription>
            </div>
            <Button variant="primary">Launch new cycle</Button>
          </CardHeader>
          <DataTable columns={projectColumns} data={data.projects} />
        </Card>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Outstanding Incentives</CardTitle>
              <CardDescription>
                Payments queued for release from escrow.
              </CardDescription>
            </div>
          </CardHeader>
          <DataTable
            columns={paymentColumns}
            data={data.outstandingPayments}
            emptyState="No pending payouts — great job staying current!"
          />
        </Card>
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Coverage Highlights</CardTitle>
              <CardDescription>
                Keep a balanced mix across device labs and locales.
              </CardDescription>
            </div>
          </CardHeader>
          <ul className="space-y-4 text-sm text-[--color-ink]">
            <li className="flex items-start gap-3">
              <Badge tone="info">78%</Badge>
              <div>
                <p className="font-semibold">Mobile device coverage</p>
                <p className="text-xs text-[--color-muted]">
                  Balanced mix of flagship iOS and Android models.
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <Badge tone="neutral">64%</Badge>
              <div>
                <p className="font-semibold">Localization readiness</p>
                <p className="text-xs text-[--color-muted]">
                  Top four locales validated with in-context screenshots.
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <Badge tone="success">92%</Badge>
              <div>
                <p className="font-semibold">Regression automation</p>
                <p className="text-xs text-[--color-muted]">
                  Smoke suites instrumented and running nightly.
                </p>
              </div>
            </li>
          </ul>
        </Card>
      </section>
    </div>
  );
}

function TesterDashboard({ data }: { data: TesterDashboardResponse }) {
  const projectColumns = useMemo<ColumnDef<TesterDashboardResponse['assignedProjects'][number]>[]>(
    () => [
      {
        header: 'Project',
        accessorKey: 'title',
        cell: ({ row }) => (
          <div>
            <p className="font-semibold text-[--color-ink]">
              {row.original.title}
            </p>
            <p className="text-xs text-[--color-muted]">
              {row.original.category}
            </p>
          </div>
        ),
      },
      {
        header: 'Reward',
        accessorKey: 'rewardPerBug',
        cell: ({ row }) => (
          <span className="text-sm font-semibold text-[--color-success]">
            {row.original.rewardCurrency} {row.original.rewardPerBug.toFixed(2)}
          </span>
        ),
      },
      {
        header: 'Testing Types',
        accessorKey: 'testingTypes',
        cell: ({ row }) => (
          <div className="flex flex-wrap gap-1">
            {row.original.testingTypes?.map((type) => (
              <Badge key={type} tone="info">
                {type}
              </Badge>
            ))}
          </div>
        ),
      },
      {
        header: 'Status',
        accessorKey: 'status',
        cell: ({ row }) => <StatusIndicator status={row.original.status} />,
      },
    ],
    []
  );

  const submissionColumns = useMemo<ColumnDef<TesterDashboardResponse['recentSubmissions'][number]>[]>(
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
          <span className="text-sm text-[--color-ink]">
            {row.original.project?.title}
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
    ],
    []
  );

  return (
    <div className="space-y-8">
      <section className="grid gap-6 md:grid-cols-3">
        <Card className="flex flex-col gap-2">
          <CardTitle>Earnings (Lifetime)</CardTitle>
          <p className="text-3xl font-semibold text-[--color-ink]">
            ${data.earnings.lifetime.toFixed(2)}
          </p>
          <p className="text-sm text-[--color-muted]">
            Keep up the momentum—consistent quality unlocks premium cycles.
          </p>
        </Card>
        <Card className="flex flex-col gap-2">
          <CardTitle>Pending Rewards</CardTitle>
          <p className="text-3xl font-semibold text-[--color-warning]">
            ${data.earnings.pending.toFixed(2)}
          </p>
          <p className="text-sm text-[--color-muted]">
            Cleared once clients approve replication results.
          </p>
        </Card>
        <Card className="flex flex-col gap-2">
          <CardTitle>Last 30 Days</CardTitle>
          <p className="text-3xl font-semibold text-[--color-success]">
            ${data.earnings.last30Days.toFixed(2)}
          </p>
          <p className="text-sm text-[--color-muted]">
            Trending upward—your reliability score is climbing.
          </p>
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Upcoming Sessions</CardTitle>
              <CardDescription>
                Focus areas prioritized for the next sprint.
              </CardDescription>
            </div>
          </CardHeader>
          <DataTable
            columns={projectColumns}
            data={data.assignedProjects}
            emptyState="You’re currently not assigned to any projects—check the marketplace soon."
          />
        </Card>
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Recent Submissions</CardTitle>
              <CardDescription>
                Track triage state and awarded incentives.
              </CardDescription>
            </div>
          </CardHeader>
          <DataTable
            columns={submissionColumns}
            data={data.recentSubmissions}
            emptyState="Submit findings to start building your track record."
          />
        </Card>
      </section>
    </div>
  );
}
