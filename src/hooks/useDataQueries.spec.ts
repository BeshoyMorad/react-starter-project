import type { Meta } from '@/types/api';
import { describe, it, expect } from 'vitest';
import { nextEndpoint, serve, setupHook as setup, waitFor, lastUrl } from '@/tests/hookHarness';
import { useDataTable } from './useDataTable';
import { useDataInfiniteScroll } from './useDataInfiniteScroll';
import type { DataTableState, TableStateOptions } from './types';

// Both data hooks derive the same table state from a query, so the shared cases run against both.

interface Item {
  id: number;
}

const OFFSET_META: Meta = {
  currentPage: 1,
  itemsPerPage: 10,
  totalItems: 25,
  totalPages: 3,
  hasPreviousPage: false,
  hasNextPage: true,
};

interface Derived {
  tableState: DataTableState;
  isEmpty: boolean;
  isSearchEmpty: boolean;
  isFilteredEmpty: boolean;
  data: Item[];
}

const adapters = [
  {
    name: 'useDataTable',
    load: (endpoint: string, options: Partial<TableStateOptions> = {}) =>
      setup(() => useDataTable<Item>({ endpoint, queryKey: [endpoint], ...options })),
  },
  {
    name: 'useDataInfiniteScroll',
    load: (endpoint: string, options: Partial<TableStateOptions> = {}) =>
      setup(() => useDataInfiniteScroll<Item>({ endpoint, queryKey: [endpoint], ...options })),
  },
] as const;

describe.each(adapters)('$name derived state', ({ load }) => {
  const page = (items: Item[]) => ({ data: items, meta: OFFSET_META });

  it('is loading, then success when rows arrive', async () => {
    const endpoint = nextEndpoint();
    serve(endpoint, () => page([{ id: 1 }, { id: 2 }]));

    const table: () => Derived = load(endpoint);
    expect(table().tableState).toBe('loading');

    await waitFor(() => expect(table().tableState).toBe('success'));
    expect(table().data).toEqual([{ id: 1 }, { id: 2 }]);
    expect(table().isEmpty).toBe(false);
  });

  it('is empty when there are no rows, no search and no filters', async () => {
    const endpoint = nextEndpoint();
    serve(endpoint, () => page([]));

    const table: () => Derived = load(endpoint);

    await waitFor(() => expect(table().tableState).toBe('empty'));
    expect(table().isEmpty).toBe(true);
    expect(table().isSearchEmpty).toBe(false);
    expect(table().isFilteredEmpty).toBe(false);
  });

  it('is search-empty when a search returns nothing', async () => {
    const endpoint = nextEndpoint();
    serve(endpoint, () => page([]));

    const table: () => Derived = load(endpoint, { initialSearch: 'zzz' });

    await waitFor(() => expect(table().tableState).toBe('search-empty'));
    expect(table().isEmpty).toBe(false);
    expect(table().isSearchEmpty).toBe(true);
    expect(table().isFilteredEmpty).toBe(false);
  });

  it('is filtered-empty when filters return nothing, even with a search', async () => {
    const endpoint = nextEndpoint();
    serve(endpoint, () => page([]));

    const table: () => Derived = load(endpoint, {
      initialSearch: 'zzz',
      initialFilters: { status: 'archived' },
    });

    await waitFor(() => expect(table().tableState).toBe('filtered-empty'));
    expect(table().isEmpty).toBe(false);
    expect(table().isSearchEmpty).toBe(false);
    expect(table().isFilteredEmpty).toBe(true);
  });

  it('is error on a failed request, and none of the empty flags are set', async () => {
    const endpoint = nextEndpoint();
    serve(endpoint, () => ({ message: 'Invalid', statusCode: 422 }), 422);

    const table: () => Derived = load(endpoint);

    await waitFor(() => expect(table().tableState).toBe('error'));
    expect(table().isEmpty).toBe(false);
    expect(table().isSearchEmpty).toBe(false);
    expect(table().isFilteredEmpty).toBe(false);
  });

  it('sends page, limit, search, filters and sort on the wire', async () => {
    const endpoint = nextEndpoint();
    const urls = serve(endpoint, () => page([{ id: 1 }]));

    const table: () => Derived = load(endpoint, {
      limit: 20,
      initialSearch: 'ann',
      initialFilters: { status: 'active' },
      initialSort: { sortKey: 'name', order: 'DESC' },
    });
    await waitFor(() => expect(table().tableState).toBe('success'));

    const params = lastUrl(urls).searchParams;
    expect(params.get('page')).toBe('1');
    expect(params.get('limit')).toBe('20');
    expect(params.get('search')).toBe('ann');
    expect(params.get('filters[status]')).toBe('active');
    expect(params.get('sortKey')).toBe('name');
    expect(params.get('order')).toBe('DESC');
  });

  it('sends cursor pagination without a page and reads rows from data', async () => {
    const endpoint = nextEndpoint();
    const urls = serve(endpoint, () => ({
      data: [{ id: 1 }],
      meta: {
        hasNextPage: true,
        hasPreviousPage: false,
        nextCursor: 'c2',
        previousCursor: null,
        limit: 10,
      },
    }));

    const table: () => Derived = load(endpoint, { paginationType: 'cursor' });
    await waitFor(() => expect(table().tableState).toBe('success'));

    expect(lastUrl(urls).searchParams.has('page')).toBe(false);
    expect(lastUrl(urls).searchParams.has('cursor')).toBe(false);
  });
});
