import type { ReactNode } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import type { TableSort } from '@/hooks/types';
import type { TablePagination as TablePaginationState } from '@/lib/table';
import { mergeLabels } from '@/utils/labels';
import { Table as UITable, TableHeader } from '@/components/ui/table';
import { DataTableBody } from './DataTableBody';
import { DataTableHead } from './TableHead';
import { TablePagination } from './TablePagination';
import { defaultTableLabels, type TableLabels } from './labels';
import { useDataTableState } from './useDataTableState';
import { useTableRowClick } from './useTableRowClick';

export interface TableProps<TRow> {
  columns: ColumnDef<TRow, unknown>[];
  data: TRow[];
  loading?: boolean;
  skeletonRows?: number;
  /** From `useDataTable`. Leave it out for a table without pagination. */
  pagination?: TablePaginationState | null;
  limitOptions?: number[];
  clickable?: boolean;
  isFilteredEmpty?: boolean;
  isSearchEmpty?: boolean;
  isError?: boolean;
  /** Empty-state and pagination text; defaults are English. */
  labels?: Partial<TableLabels>;
  errorAction?: () => void;
  /** Replaces the empty message. */
  empty?: ReactNode;
  onSort?: (sorting: TableSort) => void;
  onPageChange?: (page: number) => void;
  onLimitChange?: (limit: number) => void;
  onNext?: () => void;
  onPrev?: () => void;
  onRowClick?: (row: TRow) => void;
}

/** A server-driven table: rows, sorting and pagination come from `useDataTable`. */
export function Table<TRow>({
  columns,
  data,
  loading,
  skeletonRows = 10,
  pagination,
  limitOptions,
  clickable = false,
  isFilteredEmpty,
  isSearchEmpty,
  isError = false,
  labels,
  errorAction,
  empty,
  onSort,
  onPageChange,
  onLimitChange,
  onNext,
  onPrev,
  onRowClick,
}: TableProps<TRow>) {
  const text = mergeLabels(defaultTableLabels, labels);
  const { isRowClickable, handleRowClick } = useTableRowClick(clickable, onRowClick);
  const { table } = useDataTableState({ data, columns, onSort });

  return (
    <UITable
      containerClass="rounded-md relative w-full"
      footer={
        !isError && (
          <TablePagination
            pagination={pagination}
            limitOptions={limitOptions}
            labels={text}
            onPageChange={onPageChange}
            onLimitChange={onLimitChange}
            onNext={onNext}
            onPrev={onPrev}
          />
        )
      }
    >
      <TableHeader>
        <DataTableHead table={table} />
      </TableHeader>

      <DataTableBody
        table={table}
        columnCount={columns.length}
        text={text}
        showError={isError}
        loading={loading}
        skeletonRows={skeletonRows}
        isSearchEmpty={isSearchEmpty}
        isFilteredEmpty={isFilteredEmpty}
        empty={empty}
        errorAction={errorAction}
        isRowClickable={isRowClickable}
        onRowClick={handleRowClick}
      />
    </UITable>
  );
}
