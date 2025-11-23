'use client';

import useSWR from 'swr';
import { useParams } from 'next/navigation';
import { ENV } from '@/constants/env';
import { useAuth } from '@/stores/auth-context';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { StatusIndicator } from '@/components/ui/StatusIndicator';
import { Avatar } from '@/components/ui/Avatar';
import { DataTable } from '@/components/ui/DataTable';
import { Button } from '@/components/ui/Button';
import { ensureChartRegistration } from '@/lib/chart';
import { Bar, Doughnut } from 'react-chartjs-2';
import type { ColumnDef } from '@tanstack/react-table';
import type { Project, TestCase } from '@/types/project';
import type { TestCaseSubmission } from '@/types/submission';
import { format } from 'date-fns';
import { useMemo } from 'react';

ensureChartRegistration();

type ProjectResponse = Project & {
  testCases?: TestCase[];
  submissions?: TestCaseSubmission[];
};

export default function ProjectDetailPage() {
  const params = useParams<{ id: string }>();
  const { token } = useAuth();

  const { data, isLoading } = useSWR<ProjectResponse>(
    token ? `${ENV.API_BASE_URL}/projects/${params.id}` : null
  );

  const project = data;

  const severityDistribution = useMemo(() => {
    if (!project?.submissions) return null;
    const counts = project.submissions.reduce<Record<string, number>>(
      (acc, submission) => {
        acc[submission.severity] = (acc[submission.severity] ?? 0) + 1;
        return acc;
      },
      {}
    );
    const labels = Object.keys(counts);
    return {
      labels,
      datasets: [
        {
          data: labels.map((label) => counts[label]),
          backgroundColor: [
            'rgba(16, 185, 129, 0.85)',
            'rgba(59, 130, 246, 0.85)',
            'rgba(245, 158, 11, 0.85)',
            'rgba(239, 68, 68, 0.85)',
          ],
          borderWidth: 0,
        },
      ],
    };
  }, [project]);

  const statusProgress = useMemo(() => {
    if (!project?.submissions) return null;
    const groups = project.submissions.reduce<Record<string, number>>(
      (acc, submission) => {
        acc[submission.status] = (acc[submission.status] ?? 0) + 1;
        return acc;
      },
      {}
    );
    const labels = Object.keys(groups);
    return {
      labels,
      datasets: [
        {
          label: 'Submissions',
          data: labels.map((label) => groups[label]),
          backgroundColor: 'rgba(37, 99, 235, 0.4)',
          borderColor: 'rgba(37, 99, 235, 1)',
          borderWidth: 1.5,
        },
      ],
    };
  }, [project]);

  const testCaseColumns = useMemo<ColumnDef<TestCase>[]>(
    () => [
      {
        header: 'Title',
        accessorKey: 'title',
        cell: ({ row }) => (
          <div>
            <p className="font-semibold text-[--color-ink]">
              {row.original.title}
            </p>
            <p className="text-xs text-[--color-muted]">
              {row.original.type} · {row.original.priority}
            </p>
          </div>
        ),
      },
      {
        header: 'Steps',
        accessorKey: 'steps',
        cell: ({ row }) => (
          <ol className="list-inside list-decimal text-xs text-[--color-muted]">
            {row.original.steps.slice(0, 3).map((step, index) => (
              <li key={index}>{step}</li>
            ))}
            {row.original.steps.length > 3 && <li>…</li>}
          </ol>
        ),
        enableSorting: false,
      },
      {
        header: 'Expected Result',
        accessorKey: 'expectedResult',
        cell: ({ row }) => (
          <span className="text-sm text-[--color-muted]">
            {row.original.expectedResult}
          </span>
        ),
        enableSorting: false,
      },
    ],
    []
  );

  const submissionColumns = useMemo<ColumnDef<TestCaseSubmission>[]>(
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
        header: 'Awarded',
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

  if (isLoading || !project) {
    return (
      <div className="rounded-[--radius-md] border border-[--color-border] bg-[--color-surface] p-6 text-sm text-[--color-muted]">
        Loading project intelligence…
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <section className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="items-start justify-between gap-6">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-3">
                <StatusIndicator status={project.status} />
                <Badge tone="neutral">{project.category}</Badge>
                {project.tags?.map((tag) => (
                  <Badge key={tag} tone="info">
                    {tag}
                  </Badge>
                ))}
              </div>
              <CardTitle className="text-2xl">{project.title}</CardTitle>
              <CardDescription className="max-w-2xl">
                {project.description}
              </CardDescription>
            </div>
            <div className="flex flex-col items-end gap-2 text-right">
              <span className="text-sm text-[--color-muted]">
                Reward per validated bug
              </span>
              <span className="text-3xl font-semibold text-[--color-success]">
                {project.rewardCurrency} {project.rewardPerBug.toFixed(2)}
              </span>
              <span className="text-xs text-[--color-muted]">
                {project.startDate
                  ? `${format(
                      new Date(project.startDate),
                      'PP'
                    )} → ${
                      project.endDate
                        ? format(new Date(project.endDate), 'PP')
                        : 'Ongoing'
                    }`
                  : 'Scheduling in progress'}
              </span>
            </div>
          </CardHeader>
        </Card>
        <Card className="flex flex-col gap-3">
          <CardHeader className="items-start gap-3">
            <div>
              <CardTitle>Engagement At a Glance</CardTitle>
              <CardDescription>
                Quick metrics derived from current scope.
              </CardDescription>
            </div>
          </CardHeader>
          <div className="grid grid-cols-2 gap-3 px-6 pb-5">
            <Metric label="Test Cases" value={project.testCases?.length ?? 0} />
            <Metric
              label="Active Testers"
              value={project.testers?.length ?? 0}
            />
            <Metric
              label="Open Findings"
              value={project.openBugs ?? project.submissions?.length ?? 0}
            />
            <Metric
              label="Resolved"
              value={project.resolvedBugs ?? 0}
              tone="success"
            />
          </div>
          <div className="px-6 pb-5">
            <Button variant="secondary" className="w-full">
              Manage staffing & access
            </Button>
          </div>
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="items-center justify-between">
            <div>
              <CardTitle>Test Case Library</CardTitle>
              <CardDescription>
                Curated execution scripts supporting 8-point interaction grid.
              </CardDescription>
            </div>
            <Button size="sm" variant="secondary">
              Sync with repo
            </Button>
          </CardHeader>
          <DataTable
            columns={testCaseColumns}
            data={project.testCases ?? []}
            emptyState="No scripted cases yet—start by importing from a template."
          />
        </Card>
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Team Roster</CardTitle>
              <CardDescription>
                Top performers highlighted by reliability score.
              </CardDescription>
            </div>
          </CardHeader>
          <ul className="space-y-4 px-6 pb-6">
            {project.testers?.map((tester) => (
              <li key={tester.id} className="flex items-center gap-3">
                <Avatar name={tester.name} src={tester.avatarUrl ?? undefined} size={42} />
                <div className="flex flex-col">
                  <span className="text-sm font-semibold text-[--color-ink]">
                    {tester.name}
                  </span>
                  <span className="text-xs text-[--color-muted]">
                    {tester.title ?? 'Specialist'}
                  </span>
                </div>
              </li>
            ))}
            {project.testers?.length === 0 && (
              <p className="text-sm text-[--color-muted]">
                No testers assigned yet. Invite experts from the community pool.
              </p>
            )}
          </ul>
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="items-center justify-between">
            <div>
              <CardTitle>Severity Breakdown</CardTitle>
              <CardDescription>
                Quick sense of risk level concentration across findings.
              </CardDescription>
            </div>
          </CardHeader>
          {severityDistribution ? (
            <Doughnut
              data={severityDistribution}
              options={{
                plugins: {
                  legend: { position: 'bottom' },
                },
              }}
            />
          ) : (
            <p className="px-6 pb-6 text-sm text-[--color-muted]">
              No submissions recorded yet.
            </p>
          )}
        </Card>
        <Card>
          <CardHeader className="items-center justify-between">
            <div>
              <CardTitle>Triage Pipeline</CardTitle>
              <CardDescription>
                Track how findings progress from discovery to resolution.
              </CardDescription>
            </div>
          </CardHeader>
          {statusProgress ? (
            <Bar
              data={statusProgress}
              options={{
                responsive: true,
                plugins: { legend: { display: false } },
                scales: {
                  y: { beginAtZero: true, ticks: { stepSize: 1 } },
                },
              }}
            />
          ) : (
            <p className="px-6 pb-6 text-sm text-[--color-muted]">
              Triage metrics will appear once submissions start flowing in.
            </p>
          )}
        </Card>
      </section>

      <section>
        <Card>
          <CardHeader className="items-center justify-between">
            <div>
              <CardTitle>Submission Backlog</CardTitle>
              <CardDescription>
                Inline triage to keep the signal clean and actionable.
              </CardDescription>
            </div>
            <Button variant="secondary" size="sm">
              Export triage log
            </Button>
          </CardHeader>
          <DataTable
            columns={submissionColumns}
            data={project.submissions ?? []}
            emptyState="No submissions have been captured for this project yet."
          />
        </Card>
      </section>
    </div>
  );
}

function Metric({
  label,
  value,
  tone = 'neutral',
}: {
  label: string;
  value: number;
  tone?: 'neutral' | 'success';
}) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-[--color-muted]">
        {label}
      </p>
      <p
        className={`text-2xl font-semibold ${
          tone === 'success' ? 'text-[--color-success]' : 'text-[--color-ink]'
        }`}
      >
        {value}
      </p>
    </div>
  );
}
