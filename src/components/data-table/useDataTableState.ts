import { useState } from 'react';
import {
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
  type Updater,
} from '@tanstack/react-table';
import type { TableSort } from '@/hooks/types';

interface DataTableStateOptions<TRow> {
  data: TRow[];
  columns: ColumnDef<TRow, unknown>[];
  onSort?: (sorting: TableSort) => void;
}

/** The TanStack table behind `Table` and `InfiniteScrollTable`: sorting is reported, not applied. */
export function useDataTableState<TRow>({ data, columns, onSort }: DataTableStateOptions<TRow>) {
  const [sorting, setSorting] = useState<SortingState>([]);

  const onSortingChange = (updater: Updater<SortingState>) => {
    const next = typeof updater === 'function' ? updater(sorting) : updater;
    setSorting(next);

    const currentSort = next[0];
    onSort?.({
      sortKey: currentSort?.id,
      order: currentSort ? (currentSort.desc ? 'DESC' : 'ASC') : undefined,
    });
  };

  // eslint-disable-next-line react-hooks/incompatible-library -- the table object is read fresh each render
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualSorting: true,
    state: { sorting },
    onSortingChange,
  });

  return { sorting, table };
}
