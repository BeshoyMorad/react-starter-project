import { createContext, use, useState, type ComponentProps, type ReactNode } from 'react';
import { cn } from '@/utils';
import { Icon } from '@/components/icon';
import { buttonVariants, type ButtonVariants } from '@/components/ui/button';
import { getPaginationItems, type PaginationRangeItem as RangeItem } from './range';

interface PaginationState {
  page: number;
  pageCount: number;
  disabled: boolean;
  items: RangeItem[];
  setPage: (page: number) => void;
}

const PaginationContext = createContext<PaginationState | null>(null);

function usePagination(): PaginationState {
  const context = use(PaginationContext);
  if (!context) throw new Error('Pagination parts must be used inside <Pagination>.');
  return context;
}

export interface PaginationProps extends Omit<ComponentProps<'nav'>, 'children'> {
  /** How many items there are in total. */
  total: number;
  itemsPerPage: number;
  /** The current page (1-based). Leave it out to let the pagination keep its own. */
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  /** Pages shown on each side of the current one. */
  siblingCount?: number;
  /** Always show the first and last page. */
  showEdges?: boolean;
  disabled?: boolean;
  /** The navigation's spoken name. */
  label?: string;
  children?: ReactNode | ((state: { page: number; pageCount: number }) => ReactNode);
}

export function Pagination({
  total,
  itemsPerPage,
  page: controlledPage,
  defaultPage = 1,
  onPageChange,
  siblingCount = 2,
  showEdges = false,
  disabled = false,
  label = 'pagination',
  className,
  children,
  ...props
}: PaginationProps) {
  const [ownPage, setOwnPage] = useState(defaultPage);
  const page = controlledPage ?? ownPage;
  const pageCount = Math.max(1, Math.ceil(total / itemsPerPage));

  const setPage = (next: number) => {
    const clamped = Math.min(Math.max(next, 1), pageCount);
    if (clamped === page) return;
    setOwnPage(clamped);
    onPageChange?.(clamped);
  };

  const state: PaginationState = {
    page,
    pageCount,
    disabled,
    items: getPaginationItems(page, pageCount, siblingCount, showEdges),
    setPage,
  };

  return (
    <PaginationContext value={state}>
      <nav
        data-slot="pagination"
        aria-label={label}
        className={cn('mx-auto flex w-full justify-center', className)}
        {...props}
      >
        {typeof children === 'function' ? children({ page, pageCount }) : children}
      </nav>
    </PaginationContext>
  );
}

export interface PaginationContentProps extends Omit<ComponentProps<'ul'>, 'children'> {
  children?: ReactNode | ((state: { items: RangeItem[] }) => ReactNode);
}

export function PaginationContent({ className, children, ...props }: PaginationContentProps) {
  const { items } = usePagination();
  return (
    <ul
      data-slot="pagination-content"
      className={cn('flex flex-row items-center gap-1', className)}
      {...props}
    >
      {typeof children === 'function' ? children({ items }) : children}
    </ul>
  );
}

interface PaginationButtonProps extends Omit<ComponentProps<'button'>, 'value'> {
  size?: ButtonVariants['size'];
}

export interface PaginationItemProps extends PaginationButtonProps {
  value: number;
  isActive?: boolean;
}

export function PaginationItem({
  value,
  isActive,
  size = 'icon',
  className,
  ...props
}: PaginationItemProps) {
  const { page, disabled, setPage } = usePagination();
  const active = isActive ?? value === page;
  return (
    <li>
      <button
        type="button"
        data-slot="pagination-item"
        data-selected={active ? 'true' : undefined}
        aria-current={active ? 'page' : undefined}
        disabled={disabled}
        className={cn(
          buttonVariants({ variant: active ? 'default' : 'ghost', outline: active, size }),
          className
        )}
        onClick={() => setPage(value)}
        {...props}
      />
    </li>
  );
}

export function PaginationEllipsis({
  className,
  label = 'More pages',
  children,
  ...props
}: ComponentProps<'li'> & { label?: string }) {
  return (
    <li
      data-slot="pagination-ellipsis"
      className={cn('flex size-9 items-center justify-center', className)}
      {...props}
    >
      {children ?? (
        <>
          <Icon icon="hugeicons--more-horizontal" />
          <span className="sr-only">{label}</span>
        </>
      )}
    </li>
  );
}

type Step = 'first' | 'previous' | 'next' | 'last';

// Every step arrow flips in RTL, where the first page is on the right.
const STEPS: Record<Step, { icon: string; label: string }> = {
  first: { icon: 'hugeicons--arrow-left-double rtl:rotate-180', label: 'First Page' },
  previous: { icon: 'hugeicons--arrow-left-01 rtl:rotate-180', label: 'Previous Page' },
  next: { icon: 'hugeicons--arrow-right-01 rtl:rotate-180', label: 'Next Page' },
  last: { icon: 'hugeicons--arrow-right-double rtl:rotate-180', label: 'Last Page' },
};

function PaginationStep({
  step,
  size = 'default',
  className,
  children,
  ...props
}: PaginationButtonProps & { step: Step }) {
  const { page, pageCount, disabled, setPage } = usePagination();
  const target = { first: 1, previous: page - 1, next: page + 1, last: pageCount }[step];
  const atEdge = step === 'first' || step === 'previous' ? page <= 1 : page >= pageCount;
  const look = STEPS[step];

  return (
    <li>
      <button
        type="button"
        data-slot={`pagination-${step}`}
        aria-label={look.label}
        disabled={disabled || atEdge}
        className={cn(
          buttonVariants({ variant: 'ghost', size }),
          'gap-1 px-2.5 sm:pe-2.5',
          className
        )}
        onClick={() => setPage(target)}
        {...props}
      >
        {children ?? <Icon icon={look.icon} />}
      </button>
    </li>
  );
}

export const PaginationFirst = (props: PaginationButtonProps) => (
  <PaginationStep step="first" {...props} />
);
export const PaginationPrevious = (props: PaginationButtonProps) => (
  <PaginationStep step="previous" {...props} />
);
export const PaginationNext = (props: PaginationButtonProps) => (
  <PaginationStep step="next" {...props} />
);
export const PaginationLast = (props: PaginationButtonProps) => (
  <PaginationStep step="last" {...props} />
);
