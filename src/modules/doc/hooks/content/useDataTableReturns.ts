import type { DocSection } from '@/modules/doc/shared/types';

export const TABLE_GUIDE_RETURN_SECTIONS: DocSection[] = [
  {
    title: 'What it returns: data',
    description: 'Server state from TanStack Query plus derived helpers.',
    items: [
      { name: 'data', description: 'Rows (TData[]). Empty array while loading.' },
      {
        name: 'pagination',
        description:
          'Complete pagination for Table: kind, page, limit, hasNext, hasPrev, cursors, and total / totalPages when the backend sends them. Null before the first response. Whatever subset the backend reports, the gaps are filled in (resolvePagination).',
      },
      {
        name: 'extraData',
        description: 'The response payload the rows came from, for extra fields next to the rows.',
      },
      {
        name: 'isLoading / isError / isFetching / refetch',
        description:
          'All useQuery fields are spread in. isLoading is only the first load; isFetching also covers page changes.',
      },
      {
        name: 'tableState',
        description:
          '"loading" | "error" | "empty" | "search-empty" | "filtered-empty" | "success".',
      },
      {
        name: 'isEmpty / isSearchEmpty / isFilteredEmpty',
        description: 'No data and no search or filter / because of search / because of filters.',
      },
      {
        name: 'dynamicQueryKey',
        description: 'The full key with params, for setQueryData on one page.',
      },
    ],
  },
  {
    title: 'What it returns: controls',
    description: 'Bind these to the Table callbacks and toolbar.',
    items: [
      {
        name: 'search / setSearch / debouncedSearch / isDebouncing',
        description:
          'Bind the search field with search and setSearch. The request uses debouncedSearch (500 ms).',
      },
      {
        name: 'filters / setFilters / clearFilters',
        description: 'The filter object, a merge setter, and a reset.',
      },
      {
        name: 'hasSearch / hasFilters / hasActiveFilters',
        description: 'Booleans for badges and clear buttons.',
      },
      {
        name: 'page / setPage / goToPage / goToNext / goToPrev',
        description:
          'Offset navigation. goToNext and goToPrev do nothing when pagination says there is no next or previous page.',
      },
      {
        name: 'cursor / setCursor',
        description:
          'Current cursor in cursor mode. goToNext and goToPrev follow pagination.nextCursor and prevCursor.',
      },
      {
        name: 'itemsPerPage / setItemsPerPage / changeLimit',
        description: 'Page size. Changing it resets to page 1.',
      },
      {
        name: 'sortKey / order / sort({ sortKey, order })',
        description: 'Pass sort to the Table onSort prop. Enabled per column with enableSorting.',
      },
      {
        name: 'baseParams',
        description:
          'The cleaned params object that is sent, handy for debugging and export links.',
      },
    ],
  },
];
