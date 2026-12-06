import { TEST_IDS } from '@/constants/testIds';
import type { TablePagination as TablePaginationState } from '@/lib/table';
import { fillLabel, mergeLabels } from '@/utils/labels';
import { Icon } from '@/components/icon';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationFirst,
  PaginationItem,
  PaginationLast,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';
import { defaultTableLabels, type TableLabels } from './labels';

// The table footer. It shows the controls the backend can support:
// - numbered pages when the number of pages is known (`totalPages`, or `total`),
// - previous and next otherwise (cursor lists, or a backend that only says "there is more").
// The rows-per-page menu stays visible whenever there is pagination, so a bigger page that
// fits every row can be made smaller again.

export interface TablePaginationProps {
  /** From `useDataTable` (always complete), or built by hand for static rows. */
  pagination?: TablePaginationState | null;
  limitOptions?: number[];
  /** Button text; defaults are English. */
  labels?: Partial<TableLabels>;
  onPageChange?: (page: number) => void;
  onLimitChange?: (limit: number) => void;
  onNext?: () => void;
  onPrev?: () => void;
}

export function TablePagination({
  pagination = null,
  limitOptions = [10, 20, 30],
  labels,
  onPageChange,
  onLimitChange,
  onNext,
  onPrev,
}: TablePaginationProps) {
  if (!pagination) return null;
  const text = mergeLabels(defaultTableLabels, labels);

  const numbered = pagination.kind === 'offset' && pagination.totalPages !== undefined;
  const hasPages = pagination.hasNext || pagination.hasPrev || (pagination.totalPages ?? 1) > 1;

  return (
    <div className="mt-4 flex w-full items-center justify-between gap-4 p-3">
      {numbered && hasPages ? (
        <Pagination
          total={(pagination.totalPages ?? 1) * pagination.limit}
          itemsPerPage={pagination.limit}
          siblingCount={1}
          showEdges
          page={pagination.page}
          onPageChange={onPageChange}
        >
          <PaginationContent>
            {({ items }) => (
              <>
                <PaginationFirst aria-label={text.firstPage} />
                <PaginationPrevious aria-label={text.previousPage} />
                {items.map((item, index) =>
                  item.type === 'page' ? (
                    <PaginationItem
                      key={index}
                      value={item.value}
                      isActive={item.value === pagination.page}
                      aria-label={fillLabel(text.page, { page: item.value })}
                    >
                      {item.value}
                    </PaginationItem>
                  ) : (
                    <PaginationEllipsis key={`ellipsis-${index}`} />
                  )
                )}
                <PaginationNext aria-label={text.nextPage} />
                <PaginationLast aria-label={text.lastPage} />
              </>
            )}
          </PaginationContent>
        </Pagination>
      ) : hasPages ? (
        <div className="flex items-center gap-2">
          <Button
            testId={TEST_IDS.table.pagination.previous}
            variant="ghost"
            size="sm"
            disabled={!pagination.hasPrev}
            onClick={onPrev}
          >
            <Icon icon="hugeicons--arrow-left-01" className="me-1 size-4 rtl:rotate-180" />
            {text.previous}
          </Button>

          <Button
            testId={TEST_IDS.table.pagination.next}
            variant="ghost"
            size="sm"
            disabled={!pagination.hasNext}
            onClick={onNext}
          >
            {text.next}
            <Icon icon="hugeicons--arrow-right-01" className="ms-1 size-4 rtl:rotate-180" />
          </Button>
        </div>
      ) : null}

      <div className="text-text-default ms-auto flex items-center gap-2 text-sm">
        <span>{text.rowsPerPage}</span>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              testId={TEST_IDS.table.pagination.limit}
              variant="ghost"
              size="sm"
              className="flex items-center gap-1"
            >
              <span>{pagination.limit}</span>
              <Icon icon="hugeicons--arrow-down-01" className="size-4" />
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="start" className="min-w-0">
            {limitOptions.map((option) => (
              <DropdownMenuItem
                key={option}
                testId={`${TEST_IDS.table.pagination.limitOption}-${option}`}
                onSelect={() => onLimitChange?.(option)}
              >
                {option}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
