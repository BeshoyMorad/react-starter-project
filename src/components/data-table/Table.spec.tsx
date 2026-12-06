import { describe, it, expect, vi } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ColumnDef } from '@tanstack/react-table';
import { TEST_IDS } from '@/constants/testIds';
import { resolvePagination, type TableContract, type TablePagination } from '@/lib/table';
import { useDataTable } from '@/hooks/useDataTable';
import { fetchFetcher, lastUrl, nextEndpoint, serve, waitFor } from '@/tests/hookHarness';
import { renderWithProviders } from '@/tests/render';
import { Table, type TableProps } from './Table';

interface Row {
  id: number;
  name: string;
}

const columns: ColumnDef<Row, unknown>[] = [{ accessorKey: 'name', header: 'Name' }];
const rows: Row[] = [{ id: 1, name: 'Ann' }];
const ids = TEST_IDS.table.pagination;

const renderTable = (props: Partial<TableProps<Row>> = {}) =>
  renderWithProviders(<Table<Row> columns={columns} data={rows} {...props} />);

const isDisabled = (testId: string) => (screen.getByTestId(testId) as HTMLButtonElement).disabled;
const pageButtonNames = () =>
  screen
    .getAllByRole('button')
    .map((button) => button.getAttribute('aria-label'))
    .filter(Boolean);

describe('Table pagination labels', () => {
  const cursorPagination: TablePagination = {
    kind: 'cursor',
    hasNext: true,
    hasPrev: true,
    nextCursor: 'n',
    prevCursor: 'p',
    page: 1,
    limit: 25,
  };

  it('uses English text without labels', () => {
    const { container } = renderTable({ pagination: cursorPagination });
    expect(container).toHaveTextContent('Previous');
    expect(container).toHaveTextContent('Next');
    expect(container).toHaveTextContent('Rows per page:');
  });

  it('uses the given labels', () => {
    const { container } = renderTable({
      pagination: cursorPagination,
      labels: { previous: 'السابق', next: 'التالي', rowsPerPage: 'الصفوف:' },
    });
    expect(container).toHaveTextContent('السابق');
    expect(container).toHaveTextContent('التالي');
    expect(container).toHaveTextContent('الصفوف:');
    expect(container).not.toHaveTextContent('Previous');
  });
});

describe('Table pagination from normalized pagination', () => {
  const cursorPagination: TablePagination = {
    kind: 'cursor',
    hasNext: true,
    hasPrev: false,
    nextCursor: 'n',
    prevCursor: null,
    page: 1,
    limit: 25,
  };

  it('shows previous and next for cursor pagination and calls onNext', async () => {
    const onNext = vi.fn();
    renderTable({ pagination: cursorPagination, onNext });

    expect(isDisabled(ids.previous)).toBe(true);
    expect(isDisabled(ids.next)).toBe(false);

    await userEvent.click(screen.getByTestId(ids.next));

    expect(onNext).toHaveBeenCalledOnce();
  });

  it('shows the page size from the pagination', () => {
    renderTable({ pagination: { ...cursorPagination, limit: 25 } });

    expect(screen.getByTestId(ids.limit)).toHaveTextContent('25');
  });

  it('changes the page size from the rows-per-page menu', async () => {
    const onLimitChange = vi.fn();
    renderTable({ pagination: cursorPagination, onLimitChange });

    await userEvent.click(screen.getByTestId(ids.limit));
    await userEvent.click(await screen.findByTestId(`${ids.limitOption}-20`));

    expect(onLimitChange).toHaveBeenCalledWith(20);
  });

  it('keeps only the rows-per-page menu when there is one page', () => {
    renderTable({
      pagination: resolvePagination(
        { total: 3 },
        { kind: 'offset', page: 1, limit: 10, itemCount: 3 }
      ),
    });

    expect(screen.queryByTestId(ids.next)).not.toBeInTheDocument();
    expect(pageButtonNames()).toHaveLength(0);
    expect(screen.getByTestId(ids.limit)).toHaveTextContent('10');
  });

  it('shows numbered pages when the backend reports only totalPages', () => {
    const { container } = renderTable({
      pagination: resolvePagination(
        { totalPages: 4 },
        { kind: 'offset', page: 2, limit: 10, itemCount: 10 }
      ),
    });
    const pages = [...container.querySelectorAll('[data-slot="pagination-item"]')].map(
      (item) => item.textContent
    );

    expect(pages).toEqual(['1', '2', '3', '4']);
  });

  it('calls onPageChange with the clicked page', async () => {
    const onPageChange = vi.fn();
    renderTable({
      pagination: resolvePagination(
        { totalPages: 4 },
        { kind: 'offset', page: 1, limit: 10, itemCount: 10 }
      ),
      onPageChange,
    });

    await userEvent.click(screen.getByRole('button', { name: 'Page 3' }));

    expect(onPageChange).toHaveBeenCalledWith(3);
  });

  it('shows previous and next for an offset backend that reports no total', async () => {
    const onNext = vi.fn();
    renderTable({
      pagination: resolvePagination({}, { kind: 'offset', page: 2, limit: 10, itemCount: 10 }),
      onNext,
    });

    expect(isDisabled(ids.next)).toBe(false);
    expect(isDisabled(ids.previous)).toBe(false);
    await userEvent.click(screen.getByTestId(ids.next));
    expect(onNext).toHaveBeenCalledOnce();
  });

  it('disables next on a short last page when the backend reports no total', () => {
    renderTable({
      pagination: resolvePagination({}, { kind: 'offset', page: 3, limit: 10, itemCount: 4 }),
    });

    expect(isDisabled(ids.next)).toBe(true);
  });
});

// A backend that shares nothing with the starter: `size` and `after` instead of `limit` and
// `cursor`, `{ rows, next, prev }` instead of `{ data, meta }`, and no meta object at all.
describe('Table with a foreign backend contract', () => {
  interface Foreign {
    rows: Row[];
    next: string | null;
    prev: string | null;
  }

  const foreignContract: TableContract = {
    toParams: (state) => ({
      size: state.limit,
      after: state.cursor ?? undefined,
      q: state.search,
    }),
    fromResponse: <TItem,>(raw: unknown) => {
      const body = raw as Foreign;
      return {
        items: body.rows as unknown as TItem[],
        pagination: { nextCursor: body.next, prevCursor: body.prev, limit: 5 },
        payload: body,
      };
    },
  };

  const foreignResponse = (url: URL): Foreign =>
    url.searchParams.get('after') === 'c2'
      ? { rows: [{ id: 2, name: 'Bob' }], next: null, prev: 'c1' }
      : { rows: [{ id: 1, name: 'Ann' }], next: 'c2', prev: null };

  it('renders rows and pagination, pages with its own params, and never sends limit or page', async () => {
    const endpoint = nextEndpoint();
    const urls = serve(endpoint, foreignResponse);

    function Harness() {
      const table = useDataTable<Row>({
        endpoint,
        queryKey: [endpoint],
        fetcher: fetchFetcher,
        contract: foreignContract,
        paginationType: 'cursor',
        limit: 5,
      });
      return (
        <Table<Row>
          columns={columns}
          data={table.data}
          pagination={table.pagination}
          onNext={table.goToNext}
          onPrev={table.goToPrev}
        />
      );
    }
    renderWithProviders(<Harness />);

    expect(await screen.findByText('Ann')).toBeInTheDocument();
    const first = lastUrl(urls).searchParams;
    expect(first.get('size')).toBe('5');
    expect(first.has('limit')).toBe(false);
    expect(first.has('page')).toBe(false);
    expect(isDisabled(ids.next)).toBe(false);
    expect(isDisabled(ids.previous)).toBe(true);
    expect(screen.getByTestId(ids.limit)).toHaveTextContent('5');

    await userEvent.click(screen.getByTestId(ids.next));

    expect(await screen.findByText('Bob')).toBeInTheDocument();
    expect(lastUrl(urls).searchParams.get('after')).toBe('c2');
    await waitFor(() => expect(isDisabled(ids.next)).toBe(true));
    expect(isDisabled(ids.previous)).toBe(false);
  });
});

describe('Table states', () => {
  it('shows English error text and the retry action', async () => {
    const errorAction = vi.fn();
    const { container } = renderTable({ isError: true, errorAction });

    expect(container).toHaveTextContent('Failed to load data');
    await userEvent.click(screen.getByTestId(TEST_IDS.table.retry));
    expect(errorAction).toHaveBeenCalledOnce();
  });

  it('uses the given error labels', () => {
    const { container } = renderTable({
      isError: true,
      errorAction: () => {},
      labels: { errorTitle: 'تعذر التحميل', errorDescription: 'حاول مجددا', retry: 'إعادة' },
    });

    expect(container).toHaveTextContent('تعذر التحميل');
    expect(container).toHaveTextContent('حاول مجددا');
    expect(screen.getByTestId(TEST_IDS.table.retry)).toHaveTextContent('إعادة');
  });

  it('shows skeleton rows while loading', () => {
    const { container } = renderTable({ loading: true, skeletonRows: 3 });

    expect(container.querySelectorAll('tbody tr')).toHaveLength(3);
    expect(screen.queryByText('Ann')).not.toBeInTheDocument();
  });

  it('shows the search-empty message', () => {
    const { container } = renderTable({ data: [], isSearchEmpty: true });

    expect(container).toHaveTextContent('No data matches your current search.');
  });

  it('shows the filtered-empty message', () => {
    const { container } = renderTable({ data: [], isFilteredEmpty: true });

    expect(container).toHaveTextContent('No data matches your current filters.');
  });

  it('shows a custom empty state', () => {
    renderTable({ data: [], empty: <p>Nothing yet</p> });

    expect(screen.getByText('Nothing yet')).toBeInTheDocument();
  });
});

describe('Table rows', () => {
  const actionColumns: ColumnDef<Row, unknown>[] = [
    ...columns,
    { id: 'actions', header: '', cell: () => <button type="button">Edit</button> },
  ];

  it('calls onRowClick for a click on the row, but not on a button inside it', async () => {
    const onRowClick = vi.fn();
    renderTable({ columns: actionColumns, clickable: true, onRowClick });

    await userEvent.click(screen.getByRole('button', { name: 'Edit' }));
    expect(onRowClick).not.toHaveBeenCalled();

    await userEvent.click(screen.getByText('Ann'));
    expect(onRowClick).toHaveBeenCalledWith(rows[0]);
  });

  it('ignores row clicks unless clickable', async () => {
    const onRowClick = vi.fn();
    renderTable({ onRowClick });

    await userEvent.click(screen.getByText('Ann'));

    expect(onRowClick).not.toHaveBeenCalled();
  });

  it('reports sorting from a sortable header: ascending, descending, then none', async () => {
    const onSort = vi.fn();
    renderTable({ onSort });
    const header = screen.getByRole('columnheader', { name: /Name/ });
    const toggle = within(header).getByText('Name');

    await userEvent.click(toggle);
    expect(onSort).toHaveBeenLastCalledWith({ sortKey: 'name', order: 'ASC' });

    await userEvent.click(toggle);
    expect(onSort).toHaveBeenLastCalledWith({ sortKey: 'name', order: 'DESC' });

    await userEvent.click(toggle);
    expect(onSort).toHaveBeenLastCalledWith({ sortKey: undefined, order: undefined });
  });
});

describe('Table numbered pagination names', () => {
  const offsetPagination = resolvePagination(
    { total: 30 },
    { kind: 'offset', page: 1, limit: 10, itemCount: 10 }
  );

  it('are English by default', () => {
    renderTable({ pagination: offsetPagination });

    expect(pageButtonNames()).toEqual(
      expect.arrayContaining([
        'First Page',
        'Previous Page',
        'Page 1',
        'Page 2',
        'Next Page',
        'Last Page',
      ])
    );
  });

  it('use the given labels', () => {
    renderTable({
      pagination: offsetPagination,
      labels: {
        firstPage: 'الأولى',
        previousPage: 'السابقة',
        nextPage: 'التالية',
        lastPage: 'الأخيرة',
        page: 'صفحة {page}',
      },
    });
    const labels = pageButtonNames();

    expect(labels).toEqual(
      expect.arrayContaining(['الأولى', 'السابقة', 'صفحة 1', 'صفحة 2', 'التالية', 'الأخيرة'])
    );
    expect(labels).not.toContain('Next Page');
  });
});
