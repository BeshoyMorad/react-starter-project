import { flexRender, type Table } from '@tanstack/react-table';
import { cn } from '@/utils';
import { Icon } from '@/components/icon';
import { TableHead, TableRow } from '@/components/ui/table';
import './columnMeta';

/** The header rows: each sortable header toggles its sort when clicked. */
export function DataTableHead<TRow>({ table }: { table: Table<TRow> }) {
  return table.getHeaderGroups().map((headerGroup) => (
    <TableRow key={headerGroup.id}>
      {headerGroup.headers.map((header) => {
        if (header.isPlaceholder) return null;
        const { column } = header;
        const canSort = column.getCanSort();
        const sorted = column.getIsSorted();

        return (
          <TableHead
            key={header.id}
            colSpan={header.colSpan}
            style={{ width: column.columnDef.meta?.width }}
          >
            <div
              className={cn(
                canSort && 'flex cursor-pointer items-center gap-3 select-none',
                column.columnDef.meta?.align === 'center' && 'mx-auto justify-center text-center'
              )}
              onClick={column.getToggleSortingHandler()}
            >
              <span>{flexRender(column.columnDef.header, header.getContext())}</span>

              {canSort && (
                <span className="inline-flex flex-col items-center gap-1">
                  <Icon
                    testId="data-table-sort-asc"
                    icon="hugeicons--arrow-up-01"
                    size="xs"
                    className={sorted === 'asc' ? 'text-text-primary' : 'text-text-disabled'}
                  />
                  <Icon
                    testId="data-table-sort-desc"
                    icon="hugeicons--arrow-down-01"
                    size="xs"
                    className={sorted === 'desc' ? 'text-text-primary' : 'text-text-disabled'}
                  />
                </span>
              )}
            </div>
          </TableHead>
        );
      })}
    </TableRow>
  ));
}
