import { describe, it, expect } from 'vitest';
import { act } from '@testing-library/react';
import { lastUrl, nextEndpoint, serve, setupHook, waitFor } from '@/tests/hookHarness';
import { useDataTable } from './useDataTable';

interface Row {
  id: number;
}

const TOTAL_PAGES = 3;

const offsetResponse = (url: URL) => {
  const page = Number(url.searchParams.get('page') ?? 1);
  return {
    data: [{ id: page }],
    meta: {
      currentPage: page,
      itemsPerPage: Number(url.searchParams.get('limit') ?? 10),
      totalItems: 25,
      totalPages: TOTAL_PAGES,
      hasPreviousPage: page > 1,
      hasNextPage: page < TOTAL_PAGES,
    },
  };
};

const cursorResponse = (url: URL) => {
  const cursor = url.searchParams.get('cursor');
  return {
    data: [{ id: cursor === 'c2' ? 2 : 1 }],
    meta: {
      hasNextPage: cursor !== 'c2',
      hasPreviousPage: cursor === 'c2',
      nextCursor: cursor === 'c2' ? null : 'c2',
      previousCursor: cursor === 'c2' ? 'c1' : null,
      limit: 10,
    },
  };
};

const lastPage = (urls: URL[]) => lastUrl(urls).searchParams.get('page');

describe('useDataTable navigation', () => {
  describe('offset pagination', () => {
    const setup = () => {
      const endpoint = nextEndpoint();
      const urls = serve(endpoint, offsetResponse);
      const table = setupHook(() => useDataTable<Row>({ endpoint, queryKey: [endpoint] }));
      return { table, urls };
    };

    it('exposes complete pagination once loaded', async () => {
      const { table } = setup();
      expect(table().pagination).toBeNull();

      await waitFor(() =>
        expect(table().pagination).toMatchObject({ kind: 'offset', page: 1, hasNext: true })
      );
      expect(table().data).toEqual([{ id: 1 }]);
    });

    it('goToNext advances while the server reports a next page, then stops', async () => {
      const { table, urls } = setup();
      await waitFor(() => expect(table().tableState).toBe('success'));

      act(() => table().goToNext());
      await waitFor(() => expect(table().data).toEqual([{ id: 2 }]));
      expect(lastPage(urls)).toBe('2');

      act(() => table().goToNext());
      await waitFor(() => expect(table().data).toEqual([{ id: 3 }]));

      act(() => table().goToNext());
      expect(table().page).toBe(3);
    });

    it('goToPrev goes back one page but never below 1', async () => {
      const { table } = setup();
      await waitFor(() => expect(table().tableState).toBe('success'));

      act(() => table().goToPrev());
      expect(table().page).toBe(1);

      act(() => table().goToNext());
      await waitFor(() => expect(table().pagination).toMatchObject({ page: 2 }));
      act(() => table().goToPrev());

      expect(table().page).toBe(1);
    });

    it('goToPage jumps to the given page', async () => {
      const { table, urls } = setup();
      await waitFor(() => expect(table().tableState).toBe('success'));

      act(() => table().goToPage(3));

      await waitFor(() => expect(table().data).toEqual([{ id: 3 }]));
      expect(lastPage(urls)).toBe('3');
    });

    it('ignores navigation before the first response', () => {
      const { table } = setup();

      act(() => {
        table().goToNext();
        table().goToPrev();
      });

      expect(table().page).toBe(1);
    });

    it('changeLimit sends the new limit and returns to page 1', async () => {
      const { table, urls } = setup();
      await waitFor(() => expect(table().tableState).toBe('success'));
      act(() => table().goToPage(2));
      await waitFor(() => expect(table().data).toEqual([{ id: 2 }]));

      act(() => table().changeLimit(20));

      await waitFor(() => expect(lastUrl(urls).searchParams.get('limit')).toBe('20'));
      expect(table().page).toBe(1);
      expect(lastPage(urls)).toBe('1');
    });
  });

  describe('cursor pagination', () => {
    const setup = () => {
      const endpoint = nextEndpoint();
      const urls = serve(endpoint, cursorResponse);
      const table = setupHook(() =>
        useDataTable<Row>({ endpoint, queryKey: [endpoint], paginationType: 'cursor' })
      );
      return { table, urls };
    };

    it('goToNext sends the next cursor, and goToPrev the previous one', async () => {
      const { table, urls } = setup();
      await waitFor(() => expect(table().tableState).toBe('success'));

      act(() => table().goToNext());
      await waitFor(() => expect(table().data).toEqual([{ id: 2 }]));
      expect(lastUrl(urls).searchParams.get('cursor')).toBe('c2');

      act(() => table().goToPrev());
      expect(table().cursor).toBe('c1');
    });

    it('does not move when there is no next cursor', async () => {
      const { table } = setup();
      await waitFor(() => expect(table().tableState).toBe('success'));
      act(() => table().goToNext());
      await waitFor(() => expect(table().data).toEqual([{ id: 2 }]));

      act(() => table().goToNext());

      expect(table().cursor).toBe('c2');
    });

    it('ignores goToPage', async () => {
      const { table } = setup();
      await waitFor(() => expect(table().tableState).toBe('success'));

      act(() => table().goToPage(3));

      expect(table().page).toBe(1);
    });
  });
});
