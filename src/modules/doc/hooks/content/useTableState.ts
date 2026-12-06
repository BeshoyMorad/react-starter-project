import type { DocPageContent, DocSection } from '@/modules/doc/shared/types';

const USAGE_CODE = `// Normally you never call it: useDataTable and useDataInfiniteScroll spread its result.
// Call it directly for a custom list, an export button, or a client side table
// that still needs search / filters / sort / paging state.
const state = useTableState<AssetFilter>({
  limit: 20,
  searchDebounce: 300,
  initialSort: { sortKey: 'createdAt', order: 'DESC' },
  paginationType: 'offset',
});

const { data } = useQuery({
  queryKey: [...queryKeys.assets.list.queryKey, state.baseParams],
  queryFn: () =>
    fetchTableData<OffsetPaginatedResponse<Asset>>(apiRoute('assets.list'), state.baseParams),
});`;

const PARAMS_CODE = `baseParams = {
  search:   debouncedSearch || undefined,
  limit:    itemsPerPage,
  sortKey, order,
  ...query,                            // the "query" option: extra params
  'filters[status]': 'ACTIVE',         // or status: 'ACTIVE' with a flat contract
  page: 1,                             // offset      |  cursor: 'abc' (only when not null)
}
// false and 0 are kept. null, undefined and '' filter values are dropped.`;

const RESET_CODE = `// The setters reset page = 1 and cursor = null when any of these change:
setFilters / clearFilters, setItemsPerPage, sort, and the debounced search settling
// so a user on page 5 who searches always sees page 1 of the results.`;

const SECTIONS: readonly DocSection[] = [
  {
    title: 'What it is',
    description:
      'useTableState holds the state of a list: search with debounce, filters, sort, page or cursor, and page size. It builds the cleaned params object. It does no fetching.',
    code: USAGE_CODE,
    header: 'useTableState',
  },
  {
    title: 'baseParams',
    description: 'The single object the fetch functions send, rebuilt on every render.',
    code: PARAMS_CODE,
    header: 'params',
  },
  {
    title: 'Automatic page reset',
    description: 'Why you never reset the page manually.',
    code: RESET_CODE,
    header: 'reset',
  },
  {
    title: 'Returned values',
    description: 'Same names you see on useDataTable. State comes with its setter.',
    items: [
      {
        name: 'search, setSearch, debouncedSearch, isDebouncing',
        description:
          'Bind search to the input with setSearch; isDebouncing is true while the user is typing.',
      },
      { name: 'filters, setFilters, clearFilters', description: 'Merge or reset filters.' },
      {
        name: 'hasSearch, hasFilters, hasActiveFilters',
        description: 'Empty arrays, empty objects and blank values do not count as a filter.',
      },
      {
        name: 'page, setPage, cursor, setCursor, itemsPerPage, setItemsPerPage',
        description: 'Pagination state and its setters.',
      },
      { name: 'sortKey, order, sort()', description: 'Sort state and its setter.' },
      {
        name: 'baseParams, buildParams()',
        description: 'The request params, and a builder with overrides.',
      },
    ],
  },
];

export const DOC_CONTENT: DocPageContent = {
  title: 'useTableState',
  description:
    'The state engine under useDataTable and useDataInfiniteScroll. Know it to understand the request parameters and to build custom list screens.',
  sections: SECTIONS,
};
