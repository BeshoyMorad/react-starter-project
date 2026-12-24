import type { ReactNode } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Field,
  InfiniteScroll,
  InfiniteScrollTable,
} from '@/components';
import { ExampleCard } from '@/components/card';
import { URL_STATE_BASIC_CODE, URL_STATE_SELECTION_CODE } from '@/modules/doc/hooks/urlStateCode';
import { useDataInfiniteScroll, type TableParams } from '@/hooks';
import { DocHeader } from '@/modules/doc/shared/DocHeader';
import type { MockUser, UserFilters } from './data';
import { getMockCursorUsers, getMockOffsetUsers } from './mockApi';
import {
  BASIC_CODE,
  BASIC_COMPONENT_CODE,
  COMPONENT_PROPS_CODE,
  CURSOR_CODE,
  CURSOR_COLUMNS_CODE,
  CURSOR_COMPONENT_CODE,
  FILTER_CODE,
  IMPORT_CODE,
  OFFSET_CODE,
  OFFSET_COMPONENT_CODE,
  PROPS_CODE,
  RENDER_PROPS_CODE,
  SEARCH_CODE,
  USE_DATA_INFINITE_SCROLL_DOM,
  VIRTUAL_CODE,
  VIRTUAL_PROPS_CODE,
} from './useInfiniteScroll.doc';

const columns: ColumnDef<MockUser, unknown>[] = [
  { accessorKey: 'id', header: 'ID' },
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'email', header: 'Email' },
  { accessorKey: 'role', header: 'Role' },
];

const filterOptions = [
  { label: 'All', value: 'all' },
  { label: 'Admin', value: 'Admin' },
  { label: 'User', value: 'User' },
  { label: 'Manager', value: 'Manager' },
];

/** The queries run on a local mock instead of the network: the last query key part is the params. */
const mock = (key: string, cursor = false) => ({
  queryKey: [key],
  endpoint: '/users',
  limit: 5,
  queryOptions: {
    queryFn: ({ pageParam, queryKey }: { pageParam: unknown; queryKey: unknown[] }) => {
      const params = queryKey.at(-1) as TableParams;
      return cursor
        ? getMockCursorUsers({
            ...params,
            cursor: typeof pageParam === 'string' ? pageParam : undefined,
          })
        : getMockOffsetUsers({ ...params, page: typeof pageParam === 'number' ? pageParam : 1 });
    },
  },
});

function UserCard({ user, showId = false }: { user: MockUser; showId?: boolean }) {
  return (
    <div className="border-border-primary/30 bg-primary-500/2 hover:bg-primary-500/10 hover:border-border-primary rounded-md border p-3 transition-all hover:scale-101">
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
        <div className="flex">
          {showId && <p className="rounded-full px-3 text-sm"># {user.id}</p>}
          <p className="bg-border-primary text-bg-surface rounded-full px-3 text-sm">{user.role}</p>
        </div>
      </div>
    </div>
  );
}

type List = ReturnType<typeof useDataInfiniteScroll<MockUser, UserFilters>>;

function UserList({ list, virtual = false }: { list: List; virtual?: boolean }) {
  return (
    <InfiniteScroll<MockUser>
      hideScrollbar={false}
      items={list.data}
      virtual={virtual}
      itemHeight={virtual ? 84 : undefined}
      maxHeight="300px"
      hasMore={list.hasMore}
      loading={list.isFetchingNextPage}
      onLoadMore={() => void list.fetchNextPage()}
    >
      {({ items }) => (
        <div className="grid w-full grid-cols-1 gap-2 p-2 md:grid-cols-2">
          {items.map((user) => (
            <UserCard key={user.id} user={user} showId={virtual} />
          ))}
        </div>
      )}
    </InfiniteScroll>
  );
}

const Frame = ({ children }: { children: ReactNode }) => (
  <div className="border-border-base/50 w-full space-y-4 rounded-lg border p-6">{children}</div>
);

function OffsetExample() {
  const list = useDataInfiniteScroll<MockUser, UserFilters>({
    ...mock('docs-inf-offset'),
    paginationType: 'offset',
  });
  return <UserList list={list} />;
}

function SearchExample() {
  const list = useDataInfiniteScroll<MockUser, UserFilters>({
    ...mock('docs-inf-search'),
    paginationType: 'offset',
  });
  return (
    <div className="space-y-4">
      <Field.Text
        testId="use-infinite-search"
        value={list.search}
        onValueChange={(value) => list.setSearch(String(value ?? ''))}
        placeholder="Search users..."
      />
      <UserList list={list} />
    </div>
  );
}

function FilterExample() {
  const list = useDataInfiniteScroll<MockUser, UserFilters>({
    ...mock('docs-inf-filter'),
    paginationType: 'offset',
  });
  return (
    <div className="space-y-4">
      <Field.Select<{ label: string; value: string }, string>
        testId="use-infinite-role-filter"
        showClear
        value={list.filters.role}
        onValueChange={(role) => list.setFilters({ role })}
        options={filterOptions}
        optionLabel="label"
        optionValue="value"
        placeholder="Role"
      />
      <UserList list={list} />
    </div>
  );
}

function VirtualExample() {
  const list = useDataInfiniteScroll<MockUser, UserFilters>({
    ...mock('docs-inf-virtual'),
    paginationType: 'offset',
  });
  return <UserList list={list} virtual />;
}

function TableExample() {
  const list = useDataInfiniteScroll<MockUser, UserFilters>({
    ...mock('docs-inf-table', true),
    paginationType: 'cursor',
    limit: 10,
  });
  return (
    <InfiniteScrollTable<MockUser>
      columns={columns}
      data={list.data}
      loading={list.isLoading}
      isFetchingNextPage={list.isFetchingNextPage}
      hasMore={list.hasMore}
      maxHeight="400px"
      onLoadMore={() => void list.fetchNextPage()}
      onSort={list.sort}
    />
  );
}

export default function UseInfiniteScrollDoc() {
  return (
    <div className="mx-auto w-full space-y-8 px-4 sm:px-6 lg:px-8">
      <DocHeader
        title={USE_DATA_INFINITE_SCROLL_DOM.title}
        description={USE_DATA_INFINITE_SCROLL_DOM.description}
      />

      <ExampleCard
        title="Import"
        description={USE_DATA_INFINITE_SCROLL_DOM.importDescription}
        code={IMPORT_CODE}
        header="Import"
      />
      <ExampleCard
        title="What is useDataInfiniteScroll?"
        description="The same options and return shape as useDataTable, but each page is appended to the list. Pair it with InfiniteScroll or InfiniteScrollTable."
        codeArr={[
          { code: BASIC_CODE, header: 'Hook' },
          { code: BASIC_COMPONENT_CODE, header: 'TSX' },
        ]}
      />

      <ExampleCard
        title="Offset Pagination"
        description="Load the next page when the user scrolls to the end of the list."
        howToUse="Set paginationType to offset. Offset lists ask for page 2, 3, ... by counting, so the backend does not have to report the current page."
        header="Usage"
        border={false}
        codeArr={[
          { code: OFFSET_CODE, header: 'Hook' },
          { code: OFFSET_COMPONENT_CODE, header: 'TSX' },
        ]}
        preview={
          <Frame>
            <OffsetExample />
          </Frame>
        }
      />
      <ExampleCard
        title="Search"
        description="Search the list on the server. The list starts over from the first page."
        howToUse="Bind an input to search and setSearch. The value is debounced before the request."
        header="Usage"
        border={false}
        code={SEARCH_CODE}
        preview={
          <Frame>
            <SearchExample />
          </Frame>
        }
      />
      <ExampleCard
        title="Filters"
        description="Filter the list with extra request parameters."
        howToUse="Use setFilters to update filters and clearFilters to remove them."
        header="Usage"
        border={false}
        code={FILTER_CODE}
        preview={
          <Frame>
            <FilterExample />
          </Frame>
        }
      />
      <ExampleCard
        title="Virtual Scrolling"
        description="Render only the items in view, for very long lists."
        howToUse="Set virtual on InfiniteScroll, give it the items and a fixed itemHeight."
        header="Usage"
        border={false}
        code={VIRTUAL_CODE}
        preview={
          <Frame>
            <VirtualExample />
          </Frame>
        }
      />
      <ExampleCard
        title="Infinite Scroll Table"
        description="Cursor pagination and sorting in a table that loads more rows as you scroll."
        howToUse="Infinite scroll table using the useDataInfiniteScroll hook. The table is rendered using the InfiniteScrollTable component."
        header="Usage"
        border={false}
        codeArr={[
          { code: CURSOR_COLUMNS_CODE, header: 'Columns' },
          { code: CURSOR_CODE, header: 'Hook' },
          { code: CURSOR_COMPONENT_CODE, header: 'TSX' },
        ]}
        preview={
          <Frame>
            <TableExample />
          </Frame>
        }
      />

      <ExampleCard
        title="Component props"
        description="Size, scrollbar and distance of the InfiniteScroll container."
        codeArr={[
          { code: COMPONENT_PROPS_CODE, header: 'Container' },
          { code: VIRTUAL_PROPS_CODE, header: 'Virtual' },
        ]}
      />
      <ExampleCard
        title="Children and loader"
        description="Children is a function that gets the items to render (only the visible ones when virtual) and the index of the first one."
        code={RENDER_PROPS_CODE}
        header="TSX"
      />
      <ExampleCard
        title="Props"
        description="Every prop of InfiniteScroll."
        code={PROPS_CODE}
        header="Types"
      />

      <section className="space-y-4">
        <div className="space-y-2">
          <h2 className="text-text-primary text-xl font-semibold">
            Share the list in a link (urlState)
          </h2>
          <p className="text-text-secondary text-sm">
            The same option as useDataTable, without the page: search, sort, filters and the chosen
            records of filters are kept in the URL. Opening the link starts the list from the top
            with those filters.
          </p>
        </div>
        <ExampleCard
          title="Turn it on"
          description="A list has no page, so the page is never written."
          code={URL_STATE_BASIC_CODE.replace('useDataTable', 'useDataInfiniteScroll')}
          header="TSX"
        />
        <ExampleCard
          title="Filters that pick a record"
          description="setSelection and selectionOf work the same as in useDataTable."
          code={URL_STATE_SELECTION_CODE.replace('useDataTable', 'useDataInfiniteScroll')}
          header="TSX"
        />
      </section>
    </div>
  );
}
