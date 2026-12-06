export const USE_DATA_TABLE_DOM = {
  title: 'useDataTable',
  description:
    'A hook for managing table data, pagination, search, filters, sorting, and table states.',
  importDescription: 'Import useDataTable from the hooks module.',
};

export const USE_DATA_TABLE_IMPORT_CODE = `import { useDataTable } from '@/hooks';
import { Table } from '@/components';`;

export const USE_DATA_TABLE_BASIC_CODE = `const {
  data,              // Get the current table data
  pagination,        // Complete pagination, ready for Table
  isEmpty,           // Check if data is empty without search or filters
  isSearchEmpty,     // Check if data is empty after searching
  isFilteredEmpty,   // Check if data is empty after filtering
  goToNext,          // Go to the next page
  goToPrev,          // Go to the previous page
  goToPage,          // Go to a specific page
  changeLimit,       // Change the items per page
  sort,              // Sort table data
  search, setSearch, // Search table data
  filters,           // Get the current table filters
  setFilters,        // Merge filters
  clearFilters,      // Clear all table filters
} = useDataTable<User>({
  queryKey: ['users'],
  endpoint: '/users',
  paginationType: 'offset',
  limit: 5,
});`;

export const USE_DATA_TABLE_COLUMNS_CODE = `const columns: ColumnDef<User, unknown>[] = [
  { accessorKey: 'id', header: 'ID' },
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'email', header: 'Email' },
  { accessorKey: 'role', header: 'Role' },
];`;

const TABLE_PROPS = `  columns={columns}
  data={data}
  pagination={pagination}
  loading={isLoading}
  isSearchEmpty={isSearchEmpty}
  isFilteredEmpty={isFilteredEmpty}`;

export const OFFSET_CODE = `const { data, pagination, isLoading, isSearchEmpty, isFilteredEmpty,
        goToNext, goToPrev, goToPage, changeLimit } = useDataTable<User>({
  queryKey: ['users'],
  endpoint: '/users',
  paginationType: 'offset', // --> Pagination type can be 'offset' or 'cursor'
  limit: 5,
});`;

export const OFFSET_TABLE_CODE = `<Table
${TABLE_PROPS}
  limitOptions={[5, 10, 20]}
  onNext={goToNext}
  onPrev={goToPrev}
  onPageChange={goToPage}
  onLimitChange={changeLimit}
/>`;

export const CURSOR_CODE = `const { data, pagination, isLoading, isSearchEmpty, isFilteredEmpty,
        goToNext, goToPrev, changeLimit } = useDataTable<User>({
  queryKey: ['users'],
  endpoint: '/users',
  paginationType: 'cursor',
  limit: 5,
});`;

export const CURSOR_TABLE_CODE = `<Table
${TABLE_PROPS}
  onNext={goToNext}
  onPrev={goToPrev}
  onLimitChange={changeLimit}
/>`;

export const SEARCH_CODE = `<Field.Text
  testId="search"
  value={search}                          // --> Bind an input to search and setSearch
  onValueChange={(value) => setSearch(String(value ?? ''))}
  placeholder="Search users..."
/>
<Table
${TABLE_PROPS}
  onNext={goToNext}
  onPrev={goToPrev}
  onPageChange={goToPage}
  onLimitChange={changeLimit}
/>`;

export const FILTER_CODE_SCRIPT = `const filterOptions = [
  { label: 'All', value: 'all' },
  { label: 'Admin', value: 'Admin' },
  { label: 'User', value: 'User' },
  { label: 'Manager', value: 'Manager' },
];
// { label, value } are read by the optionLabel and optionValue props`;

export const FILTER_CODE = `<div className="flex flex-wrap gap-3">
  <Field.Select
    testId="role-filter"
    showClear
    value={filters.role}                   // --> Read filters returned by useDataTable
    onValueChange={(role) => setFilters({ role })}
    options={filterOptions}
    optionLabel="label"
    optionValue="value"
  />
  <Button testId="clear" onClick={clearFilters}>Clear Filters</Button>
</div>
<Table
${TABLE_PROPS}
  onNext={goToNext}
  onPrev={goToPrev}
  onPageChange={goToPage}
  onLimitChange={changeLimit}
/>`;

export const INITIAL_SORT_CODE = `const { data, pagination, isLoading, sort, goToNext, goToPrev, goToPage, changeLimit } =
  useDataTable<User>({
    queryKey: ['users'],
    endpoint: '/users',
    paginationType: 'offset',
    limit: 5,
    // initial sort declared with sortKey and order
    initialSort: {
      sortKey: 'id',  // accessorKey of the column you want to be initial sort
      order: 'ASC',   // 'ASC' or 'DESC' for ascending or descending order
    },
  });`;

export const SORT_CODE = `<Table
${TABLE_PROPS}
  onSort={sort}   // Pass the sort function to the table component
  onNext={goToNext}
  onPrev={goToPrev}
  onPageChange={goToPage}
  onLimitChange={changeLimit}
/>`;

export const INFINITE_CODE = `import { useDataInfiniteScroll } from '@/hooks';

const { data, isLoading, isFetchingNextPage, hasMore, fetchNextPage } =
  useDataInfiniteScroll<User>({
    queryKey: ['users'],
    endpoint: '/users',
    paginationType: 'cursor',
    limit: 5,
  });

<InfiniteScrollTable
  columns={columns}
  data={data}
  loading={isLoading}
  isFetchingNextPage={isFetchingNextPage}
  hasMore={hasMore}
  onLoadMore={() => fetchNextPage()}
/>`;
