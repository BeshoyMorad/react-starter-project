import { describe, it, expect } from 'vitest';
import { act } from '@testing-library/react';
import { lastUrl, nextEndpoint, serve, setupHook, waitFor } from '@/tests/hookHarness';
import { useDataInfiniteScroll } from './useDataInfiniteScroll';

interface Row {
  id: number;
}

const LAST_PAGE = 2;

const offsetResponse = (url: URL) => {
  const page = Number(url.searchParams.get('page') ?? 1);
  return {
    data: [{ id: page }],
    meta: {
      currentPage: page,
      itemsPerPage: 10,
      totalItems: 20,
      totalPages: LAST_PAGE,
      hasPreviousPage: page > 1,
      hasNextPage: page < LAST_PAGE,
    },
  };
};

const nextPage = (list: () => { fetchNextPage: () => Promise<unknown> }) =>
  act(async () => {
    await list().fetchNextPage();
  });

describe('useDataInfiniteScroll paging', () => {
  it('appends each page and stops when the server has no next page', async () => {
    const endpoint = nextEndpoint();
    const urls = serve(endpoint, offsetResponse);
    const list = setupHook(() => useDataInfiniteScroll<Row>({ endpoint, queryKey: [endpoint] }));

    await waitFor(() => expect(list().data).toEqual([{ id: 1 }]));
    expect(list().hasMore).toBe(true);

    await nextPage(list);

    await waitFor(() => expect(list().data).toEqual([{ id: 1 }, { id: 2 }]));
    expect(lastUrl(urls).searchParams.get('page')).toBe('2');
    expect(list().hasMore).toBe(false);
  });

  it('exposes the normalized pagination of the latest page', async () => {
    const endpoint = nextEndpoint();
    serve(endpoint, offsetResponse);
    const list = setupHook(() => useDataInfiniteScroll<Row>({ endpoint, queryKey: [endpoint] }));
    await waitFor(() => expect(list().pagination).toMatchObject({ page: 1, hasNext: true }));

    await nextPage(list);

    await waitFor(() => expect(list().pagination).toMatchObject({ page: 2, hasNext: false }));
  });

  it('keeps loading pages from a backend that never reports the current page', async () => {
    const endpoint = nextEndpoint();
    const urls = serve(endpoint, (url) => {
      const page = Number(url.searchParams.get('page'));
      // Only "is there more": no page number, no total.
      return { data: [{ id: page }], meta: { hasNextPage: page < 3 } };
    });
    const list = setupHook(() => useDataInfiniteScroll<Row>({ endpoint, queryKey: [endpoint] }));
    await waitFor(() => expect(list().data).toEqual([{ id: 1 }]));

    await nextPage(list);
    await waitFor(() => expect(list().data).toHaveLength(2));
    await nextPage(list);
    await waitFor(() => expect(list().data).toHaveLength(3));

    expect(lastUrl(urls).searchParams.get('page')).toBe('3');
    expect(list().hasMore).toBe(false);
  });

  it('follows next cursors for cursor pagination', async () => {
    const endpoint = nextEndpoint();
    const urls = serve(endpoint, (url) => {
      const cursor = url.searchParams.get('cursor');
      return {
        data: [{ id: cursor === 'c2' ? 2 : 1 }],
        meta: {
          hasNextPage: cursor !== 'c2',
          hasPreviousPage: false,
          nextCursor: cursor === 'c2' ? null : 'c2',
          previousCursor: null,
          limit: 10,
        },
      };
    });
    const list = setupHook(() =>
      useDataInfiniteScroll<Row>({ endpoint, queryKey: [endpoint], paginationType: 'cursor' })
    );
    await waitFor(() => expect(list().data).toEqual([{ id: 1 }]));

    await nextPage(list);

    await waitFor(() => expect(list().data).toEqual([{ id: 1 }, { id: 2 }]));
    expect(lastUrl(urls).searchParams.get('cursor')).toBe('c2');
    expect(list().hasMore).toBe(false);
  });

  it('reads rows through extractData when the payload is wrapped', async () => {
    const endpoint = nextEndpoint();
    serve(endpoint, () => ({
      data: { items: [{ id: 7 }] },
      meta: { ...offsetResponse(new URL('http://x/?page=2')).meta },
    }));
    const list = setupHook(() =>
      useDataInfiniteScroll<Row>({
        endpoint,
        queryKey: [endpoint],
        extractData: (payload) => (payload as { items: Row[] }).items,
      })
    );

    await waitFor(() => expect(list().data).toEqual([{ id: 7 }]));
  });

  it('starts over from page 1 when the search settles', async () => {
    const endpoint = nextEndpoint();
    const urls = serve(endpoint, offsetResponse);
    const list = setupHook(() =>
      useDataInfiniteScroll<Row>({ endpoint, queryKey: [endpoint], searchDebounce: 10 })
    );
    await waitFor(() => expect(list().data).toEqual([{ id: 1 }]));
    await nextPage(list);
    await waitFor(() => expect(list().data).toHaveLength(2));

    act(() => list().setSearch('ann'));

    await waitFor(() => expect(lastUrl(urls).searchParams.get('search')).toBe('ann'));
    expect(lastUrl(urls).searchParams.get('page')).toBe('1');
    await waitFor(() => expect(list().data).toEqual([{ id: 1 }]));
  });
});
