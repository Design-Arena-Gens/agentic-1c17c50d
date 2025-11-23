'use client';

import useSWR from 'swr';
import { useState, useMemo } from 'react';
import { ENV } from '@/constants/env';
import { useAuth } from '@/stores/auth-context';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Badge } from '@/components/ui/Badge';
import { StatusIndicator } from '@/components/ui/StatusIndicator';
import { DataTable } from '@/components/ui/DataTable';
import type { ColumnDef } from '@tanstack/react-table';
import type { Project } from '@/types/project';
import Link from 'next/link';
import { format } from 'date-fns';

type FilterState = {
  category: string;
  platform: string;
  testingType: string;
  status: string;
  search: string;
};

const initialFilters: FilterState = {
  category: 'all',
  platform: 'all',
  testingType: 'all',
  status: 'all',
  search: '',
};

export default function ProjectsPage() {
  const { token } = useAuth();
  const [filters, setFilters] = useState<FilterState>(initialFilters);

  const searchParams = useMemo(() => {
    const params = new URLSearchParams();
    if (filters.category !== 'all') params.set('category', filters.category);
    if (filters.platform !== 'all') params.set('platform', filters.platform);
    if (filters.testingType !== 'all')
      params.set('testing_type', filters.testingType);
    if (filters.status !== 'all') params.set('status', filters.status);
    if (filters.search) params.set('search', filters.search);
    params.set('limit', '25');
    return params.toString();
  }, [filters]);

  const { data, isLoading } = useSWR(
    token ? `${ENV.API_BASE_URL}/projects?${searchParams}` : null
  );

  const projects = useMemo<Project[]>(() => {
    if (!data) return [];
    if (Array.isArray(data)) return data as Project[];
    if (Array.isArray(data?.data)) return data.data as Project[];
    return [];
  }, [data]);

  const categoryOptions = useMemo(() => {
    const categories = new Set<string>();
    projects.forEach((project) => {
      if (project.category) categories.add(project.category);
    });
    return Array.from(categories);
  }, [projects]);

  const platformOptions = useMemo(() => {
    const platforms = new Set<string>();
    projects.forEach((project) => {
      project.platforms?.forEach((platform) => platforms.add(platform));
    });
    return Array.from(platforms);
  }, [projects]);

  const testingTypeOptions = useMemo(() => {
    const types = new Set<string>();
    projects.forEach((project) => {
      project.testingTypes?.forEach((type) => types.add(type));
    });
    return Array.from(types);
  }, [projects]);

  const columns = useMemo<ColumnDef<Project>[]>(
    () => [
      {
        header: 'Project',
        accessorKey: 'title',
        cell: ({ row }) => (
          <Link
            href={`/projects/${row.original.id}`}
            className="flex flex-col gap-1"
          >
            <span className="text-sm font-semibold text-[--color-ink]">
              {row.original.title}
            </span>
            <span className="text-xs text-[--color-muted]">
              {row.original.category}
            </span>
          </Link>
        ),
      },
      {
        header: 'Client',
        accessorKey: 'client.name',
        cell: ({ row }) => (
          <span className="text-sm text-[--color-muted]">
            {row.original.client?.name ?? '—'}
          </span>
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
        header: 'Platforms',
        accessorKey: 'platforms',
        cell: ({ row }) => (
          <div className="flex flex-wrap gap-1">
            {row.original.platforms?.map((platform) => (
              <Badge key={platform} tone="info">
                {platform}
              </Badge>
            ))}
          </div>
        ),
        enableSorting: false,
      },
      {
        header: 'Status',
        accessorKey: 'status',
        cell: ({ row }) => (
          <StatusIndicator status={row.original.status} />
        ),
      },
      {
        header: 'Timeline',
        accessorKey: 'startDate',
        cell: ({ row }) => (
          <span className="text-xs text-[--color-muted]">
            {row.original.startDate
              ? `${format(new Date(row.original.startDate), 'PP')} → ${
                  row.original.endDate
                    ? format(new Date(row.original.endDate), 'PP')
                    : 'Ongoing'
                }`
              : '—'}
          </span>
        ),
      },
    ],
    []
  );

  return (
    <div className="space-y-8">
      <Card className="border border-[--color-border] bg-[--color-surface] shadow-sm">
        <CardHeader className="flex flex-wrap items-center gap-6">
          <div className="flex-1">
            <CardTitle>Filter & Discover</CardTitle>
            <CardDescription>
              Slice by domain, delivery channel, or testing practice to find
              your next campaign.
            </CardDescription>
          </div>
          <Button variant="primary" size="md">
            Create Project Brief
          </Button>
        </CardHeader>
        <div className="grid gap-4 border-t border-[--color-border] p-6 md:grid-cols-5">
          <Input
            label="Search"
            placeholder="Keyword or client name"
            value={filters.search}
            onChange={(event) =>
              setFilters((state) => ({ ...state, search: event.target.value }))
            }
          />
          <Select
            label="Category"
            value={filters.category}
            onChange={(event) =>
              setFilters((state) => ({
                ...state,
                category: event.target.value,
              }))
            }
          >
            <option value="all">All</option>
            {categoryOptions.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </Select>
          <Select
            label="Platform"
            value={filters.platform}
            onChange={(event) =>
              setFilters((state) => ({
                ...state,
                platform: event.target.value,
              }))
            }
          >
            <option value="all">All</option>
            {platformOptions.map((platform) => (
              <option key={platform} value={platform}>
                {platform}
              </option>
            ))}
          </Select>
          <Select
            label="Testing Type"
            value={filters.testingType}
            onChange={(event) =>
              setFilters((state) => ({
                ...state,
                testingType: event.target.value,
              }))
            }
          >
            <option value="all">All</option>
            {testingTypeOptions.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </Select>
          <Select
            label="Status"
            value={filters.status}
            onChange={(event) =>
              setFilters((state) => ({
                ...state,
                status: event.target.value,
              }))
            }
          >
            <option value="all">All</option>
            <option value="draft">Draft</option>
            <option value="active">Active</option>
            <option value="paused">Paused</option>
            <option value="completed">Completed</option>
          </Select>
        </div>
      </Card>

      <Card>
        <CardHeader className="items-center justify-between">
          <div>
            <CardTitle>Project Portfolio</CardTitle>
            <CardDescription>
              {isLoading
                ? 'Synchronizing with workspace…'
                : `${projects.length} projects match your filters.`}
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setFilters(initialFilters)}
            >
              Reset
            </Button>
            <Button variant="secondary" size="sm">
              Export filtered
            </Button>
          </div>
        </CardHeader>
        <DataTable columns={columns} data={projects} />
      </Card>
    </div>
  );
}
