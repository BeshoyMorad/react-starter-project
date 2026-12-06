import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import type { ColumnDef } from '@tanstack/react-table';
import { scrollElement } from '@/tests/scroll';
import { InfiniteScrollTable, type InfiniteScrollTableProps } from './InfiniteScrollTable';

interface Row {
  id: number;
  name: string;
}

const columns: ColumnDef<Row, unknown>[] = [{ accessorKey: 'name', header: 'Name' }];
const rows: Row[] = [
  { id: 1, name: 'Ann' },
  { id: 2, name: 'Bob' },
];

function renderTable(props: Partial<InfiniteScrollTableProps<Row>> = {}) {
  const onLoadMore = vi.fn();
  const view = render(
    <InfiniteScrollTable<Row>
      columns={columns}
      data={rows}
      hasMore
      maxHeight="300px"
      onLoadMore={onLoadMore}
      {...props}
    />
  );
  const container = view.container.querySelector('[data-slot="table-container"]')!;
  return { ...view, onLoadMore, container };
}

describe('InfiniteScrollTable', () => {
  it('loads more when scrolled to the end', () => {
    const { onLoadMore, container } = renderTable();

    scrollElement(container, { scrollHeight: 1000, clientHeight: 300, scrollTop: 690 });

    expect(onLoadMore).toHaveBeenCalledOnce();
  });

  it('does not load more while the next page is loading', () => {
    const { onLoadMore, container } = renderTable({ isFetchingNextPage: true });

    scrollElement(container, { scrollHeight: 1000, clientHeight: 300, scrollTop: 700 });

    expect(onLoadMore).not.toHaveBeenCalled();
    expect(screen.getByTestId('loading-icon')).toBeInTheDocument();
  });

  it('keeps the loaded rows when a later page fails', () => {
    renderTable({ isError: true });

    expect(screen.getByText('Ann')).toBeInTheDocument();
    expect(screen.queryByText('Failed to load data')).not.toBeInTheDocument();
  });

  it('shows the error when nothing has loaded', () => {
    renderTable({ isError: true, data: [] });

    expect(screen.getByText('Failed to load data')).toBeInTheDocument();
  });

  it('sizes the scroll container from height and maxHeight', () => {
    const { container } = renderTable({ height: '200px', maxHeight: '400px' });

    expect(container).toHaveStyle({ height: '200px', maxHeight: '400px' });
  });
});
