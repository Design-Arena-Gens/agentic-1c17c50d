/* eslint-disable react-hooks/incompatible-library */
'use client';

import {
  ColumnDef,
  SortingState,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { ReactNode, useState } from 'react';

interface DataTableProps<TData> {
  columns: ColumnDef<TData, unknown>[];
  data: TData[];
  emptyState?: ReactNode;
  caption?: string;
}

export function DataTable<TData>({
  columns,
  data,
  emptyState,
  caption,
}: DataTableProps<TData>) {
  const [sorting, setSorting] = useState<SortingState>([]);

  const table = useReactTable({
    data,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  return (
    <div className="overflow-hidden rounded-[--radius-md] border border-[--color-border] bg-[--color-surface]">
      <table className="w-full min-w-[600px] border-collapse">
        {caption && (
          <caption className="p-4 text-left text-sm text-[--color-muted]">
            {caption}
          </caption>
        )}
        <thead className="bg-[--color-surface-elevated] text-left text-sm uppercase tracking-wide text-[--color-muted]">
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <th key={header.id} className="px-5 py-3 font-semibold" scope="col">
                  {header.isPlaceholder
                    ? null
                    : header.column.getCanSort()
                    ? (
                      <button
                        className="flex items-center gap-2 text-left text-sm font-semibold text-[--color-muted] hover:text-[--color-primary]"
                        onClick={header.column.getToggleSortingHandler()}
                      >
                        {flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                        {{
                          asc: '▲',
                          desc: '▼',
                        }[header.column.getIsSorted() as string] ?? (
                          <span className="text-[10px] opacity-50">⇅</span>
                        )}
                        <span className="sr-only">
                          {header.column.getIsSorted()
                            ? `sorted ${header.column.getIsSorted()}`
                            : 'toggle sort'}
                        </span>
                      </button>
                      )
                    : (
                      <span className="text-sm font-semibold text-[--color-muted]">
                        {flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                      </span>
                      )}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody className="text-sm text-[--color-ink]">
          {table.getRowModel().rows.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="px-5 py-10 text-center text-[--color-muted]"
              >
                {emptyState ?? 'No records to display'}
              </td>
            </tr>
          ) : (
            table.getRowModel().rows.map((row) => (
              <tr
                key={row.id}
                className="border-t border-[--color-border] transition hover:bg-[--color-primary-soft]/40"
              >
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="px-5 py-4 align-top">
                    {flexRender(
                      cell.column.columnDef.cell,
                      cell.getContext()
                    )}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
