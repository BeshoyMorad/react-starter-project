export const USE_DATA_INFINITE_SCROLL_DOM = {
  title: 'useDataInfiniteScroll',
  description:
    'A hook for managing infinite scrolling data with pagination, loading states, and API requests.',
  importDescription:
    'Import useDataInfiniteScroll and InfiniteScroll from the hooks and components modules.',
};

export const IMPORT_CODE = `import { useDataInfiniteScroll } from '@/hooks';
import { InfiniteScroll } from '@/components';`;

export const BASIC_CODE = `const {
  data,                 // Get the accumulated data from all loaded pages
  isFetchingNextPage,   // Check if the next page is currently loading
  hasMore,              // Check if more data is available
  fetchNextPage,        // Load the next page
  filters, setFilters,  // Access and update the current filters
  search, setSearch,    // Access and update the current search query
} = useDataInfiniteScroll<User, UserFilters>({
  queryKey: ['users'],
  endpoint: '/users',
  paginationType: 'offset',  // Use pagination type 'offset' or 'cursor'
  limit: 10,
});`;

export const BASIC_COMPONENT_CODE = `<InfiniteScroll
  items={data}
  hasMore={hasMore}
  loading={isFetchingNextPage}
  onLoadMore={() => fetchNextPage()}
>
  {({ items }) => items.map((user) => <div key={user.id}>{user.name}</div>)}
</InfiniteScroll>`;

export const OFFSET_CODE = `const { data, isFetchingNextPage, hasMore, fetchNextPage } = useDataInfiniteScroll<User, UserFilters>({
  queryKey: ['users'],
  endpoint: '/users',
  paginationType: 'offset',
  limit: 5,
});`;

const LIST_OPEN = `<InfiniteScroll
  items={data}
  hasMore={hasMore}
  loading={isFetchingNextPage}
  onLoadMore={() => fetchNextPage()}
>
  {({ items }) => (
    <div className="grid w-full grid-cols-1 gap-2 p-2 md:grid-cols-2">
      {items.map((user) => (
        <div
          key={user.id}
          className="border-border-primary/30 bg-primary-500/2 hover:bg-primary-500/10 hover:border-border-primary rounded-md border p-3 transition-all hover:scale-101"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex gap-2">
              <Avatar className="size-12">
                <AvatarImage src={user.avatar} alt="User avatar" />
                <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium">{user.name}</p>
                <p className="text-text-secondary text-sm">{user.email}</p>
              </div>
            </div>
            <p className="bg-border-primary text-bg-surface rounded-full px-3 text-sm">{user.role}</p>
          </div>
        </div>
      ))}
    </div>
  )}
</InfiniteScroll>`;

export const OFFSET_COMPONENT_CODE = LIST_OPEN.replace(
  'items={data}',
  'hideScrollbar={false}\n  items={data}'
);

export const SEARCH_CODE = `<Field.Text
  testId="search"
  value={search}
  onValueChange={(value) => setSearch(String(value ?? ''))}
  placeholder="Search users..."
/>
${LIST_OPEN}`;

export const FILTER_CODE = `<Field.Select
  testId="role-filter"
  showClear
  value={filters.role}
  onValueChange={(role) => setFilters({ role })}
  options={filterOptions}
  optionLabel="label"
  optionValue="value"
/>
${LIST_OPEN}`;

export const VIRTUAL_CODE = `<InfiniteScroll
  items={data}       // Array of items
  virtual             // Use virtual scroll
  itemHeight={54}    // Height of each item
  maxHeight="400px"   // Max height of the scrollable area
  hasMore={hasMore}
  loading={isFetchingNextPage}
  onLoadMore={() => fetchNextPage()}
>
  {({ items }) => items.map((user) => <UserRow key={user.id} user={user} />)}
</InfiniteScroll>`;

export const CURSOR_COLUMNS_CODE = `const columns: ColumnDef<MockUser, unknown>[] = [
  { accessorKey: 'id', header: 'ID' },
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'email', header: 'Email' },
  { accessorKey: 'role', header: 'Role' },
];`;

export const CURSOR_CODE = `const { data, isFetchingNextPage, hasMore, isLoading, fetchNextPage, sort } =
  useDataInfiniteScroll<User, UserFilters>({
    queryKey: ['users'],
    endpoint: '/users',
    paginationType: 'cursor',
    limit: 10,
    initialSort: {
      sortKey: 'id', // accessorKey of the column you want to be initial sort
      order: 'ASC',  // 'ASC' or 'DESC' for ascending or descending order
    },
  });`;

export const CURSOR_COMPONENT_CODE = `<InfiniteScrollTable
  columns={columns}                          // Array of column definitions
  data={data}                                // Array of data
  loading={isLoading}                        // state of loading
  isFetchingNextPage={isFetchingNextPage}
  hasMore={hasMore}
  maxHeight="400px"                           // Max height of the scrollable area
  onLoadMore={() => fetchNextPage()}
  onSort={sort}                              // Callback for sorting
/>`;

export const COMPONENT_PROPS_CODE = `<InfiniteScroll
  items={data}
  hasMore={hasMore}
  loading={isFetchingNextPage}
  distance={120}
  height="400px"
  maxHeight="600px"
  hideScrollbar
  onLoadMore={() => fetchNextPage()}
/>`;

export const VIRTUAL_PROPS_CODE = `<InfiniteScroll
  items={data}
  hasMore={hasMore}
  loading={isFetchingNextPage}
  virtual
  itemHeight={140}
  overscan={5}
  fitHeight
  onLoadMore={() => fetchNextPage()}
/>`;

export const RENDER_PROPS_CODE = `<InfiniteScroll
  items={data}
  hasMore={hasMore}
  loading={isFetchingNextPage}
  onLoadMore={() => fetchNextPage()}
  loader={<span>Loading more users...</span>}   // replaces the spinner
>
  {({ items, startIndex }) =>
    items.map((item, index) => (
      <div key={item.id}>
        {startIndex + index + 1}. {item.name}
      </div>
    ))
  }
</InfiniteScroll>`;

export const PROPS_CODE = `interface InfiniteScrollProps<T> {
  hasMore: boolean;
  loading: boolean;
  disabled?: boolean;
  distance?: number;          // px from the end that loads more, default 120
  height?: string;            // default 'auto'
  maxHeight?: string;         // default '400px'
  className?: string;
  hideScrollbar?: boolean;    // default true
  virtual?: boolean;          // render only the visible items
  items?: T[];                // required when virtual
  itemHeight?: number;        // fixed px height of each item, default 140
  overscan?: number;          // extra items above and below, default 5
  fitHeight?: boolean;        // fill the parent's height
  onLoadMore?: () => void;
  children?: ReactNode | (({ items, startIndex }) => ReactNode);
  loader?: ReactNode;
}`;
