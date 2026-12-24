import type { ReactNode } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { Button, Field, Table } from '@/components';
import { ExampleCard } from '@/components/card';
import {
  URL_STATE_BASIC_CODE,
  URL_STATE_FORMAT_CODE,
  URL_STATE_OPTIONS_CODE,
  URL_STATE_SELECTION_CODE,
} from '@/modules/doc/hooks/urlStateCode';
import { useDataTable, useTableLabels, type TableParams } from '@/hooks';
import { DocHeader } from '@/modules/doc/shared/DocHeader';
import type { MockUser, UserFilters } from './data';
import { getMockCursorUsers, getMockOffsetUsers } from './mockApi';
import {
  CURSOR_CODE,
  CURSOR_TABLE_CODE,
  FILTER_CODE,
  FILTER_CODE_SCRIPT,
  INITIAL_SORT_CODE,
  OFFSET_CODE,
  OFFSET_TABLE_CODE,
  SEARCH_CODE,
  SORT_CODE,
  USE_DATA_TABLE_BASIC_CODE,
  USE_DATA_TABLE_COLUMNS_CODE,
  USE_DATA_TABLE_DOM,
  USE_DATA_TABLE_IMPORT_CODE,
} from './useDataTable.doc';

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
    queryFn: ({ queryKey }: { queryKey: unknown[] }) =>
      (cursor ? getMockCursorUsers : getMockOffsetUsers)(queryKey.at(-1) as TableParams),
  },
});

type Users = ReturnType<typeof useDataTable<MockUser, UserFilters>>;

function UsersTable({ table, offset = true }: { table: Users; offset?: boolean }) {
  const labels = useTableLabels();
  return (
    <Table<MockUser>
      labels={labels}
      columns={columns}
      data={table.data}
      pagination={table.pagination}
      loading={table.isLoading}
      isSearchEmpty={table.isSearchEmpty}
      isFilteredEmpty={table.isFilteredEmpty}
      limitOptions={offset ? [5, 10, 20] : undefined}
      onNext={table.goToNext}
      onPrev={table.goToPrev}
      onPageChange={table.goToPage}
      onLimitChange={table.changeLimit}
      onSort={table.sort}
    />
  );
}

const Frame = ({ children }: { children: ReactNode }) => (
  <div className="border-border-base/50 w-full space-y-4 rounded-lg border p-6">{children}</div>
);

function OffsetExample() {
  const table = useDataTable<MockUser, UserFilters>({
    ...mock('docs-offset-users'),
    paginationType: 'offset',
  });
  return <UsersTable table={table} />;
}

function CursorExample() {
  const table = useDataTable<MockUser, UserFilters>({
    ...mock('docs-cursor-users', true),
    paginationType: 'cursor',
  });
  return <UsersTable table={table} offset={false} />;
}

function SearchExample() {
  const table = useDataTable<MockUser, UserFilters>({
    ...mock('docs-search-users'),
    paginationType: 'offset',
  });
  return (
    <div className="space-y-4">
      <Field.Text
        testId="use-data-table-search"
        value={table.search}
        onValueChange={(value) => table.setSearch(String(value ?? ''))}
        placeholder="Search users..."
      />
      <UsersTable table={table} />
    </div>
  );
}

function FilterExample() {
  const table = useDataTable<MockUser, UserFilters>({
    ...mock('docs-filter-users'),
    paginationType: 'offset',
  });
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <Field.Select<{ label: string; value: string }, string>
          testId="select-role-filter"
          showClear
          value={table.filters.role}
          onValueChange={(role) => table.setFilters({ role })}
          options={filterOptions}
          optionLabel="label"
          optionValue="value"
          placeholder="Role"
        />
        <Button testId="use-data-table-clear-filters" onClick={table.clearFilters}>
          Clear Filters
        </Button>
      </div>
      <UsersTable table={table} />
    </div>
  );
}

function SortExample() {
  const table = useDataTable<MockUser, UserFilters>({
    ...mock('docs-sort-users'),
    paginationType: 'offset',
    initialSort: { sortKey: 'id', order: 'ASC' },
  });
  return <UsersTable table={table} />;
}

export default function UseDataTableDoc() {
  return (
    <div className="mx-auto w-full space-y-8 px-4 sm:px-6 lg:px-8">
      <DocHeader title={USE_DATA_TABLE_DOM.title} description={USE_DATA_TABLE_DOM.description} />

      <ExampleCard
        title="Import"
        description={USE_DATA_TABLE_DOM.importDescription}
        code={USE_DATA_TABLE_IMPORT_CODE}
        header="Import"
      />
      <ExampleCard
        title="What is useDataTable?"
        description="Use useDataTable when a table needs data from an API together with pagination, search, filters, sorting, and loading or empty states."
        code={USE_DATA_TABLE_BASIC_CODE}
        header="Definition"
      />
      <ExampleCard
        title="Define Columns"
        description="Define the columns that Table will use to display your data."
        code={USE_DATA_TABLE_COLUMNS_CODE}
        header="Definition"
      />

      <section className="space-y-4">
        <div>
          <h2 className="text-text-primary text-xl font-semibold">Pagination</h2>
          <p className="text-text-secondary mt-1 text-sm">
            useDataTable supports offset and cursor pagination. Choose the type that matches your
            API.
          </p>
        </div>
        <ExampleCard
          title="Offset Pagination"
          description="Use offset pagination when the API uses page numbers and limits."
          howToUse="Set paginationType to offset. useDataTable manages the current page and provides the pagination to Table."
          header="Usage"
          border={false}
          codeArr={[
            { code: OFFSET_CODE, header: 'Hook' },
            { code: OFFSET_TABLE_CODE, header: 'TSX' },
          ]}
          preview={
            <Frame>
              <OffsetExample />
            </Frame>
          }
        />
        <ExampleCard
          title="Cursor Pagination"
          description="Use cursor pagination when the API uses cursors instead of page numbers. The table shows previous and next buttons for it."
          howToUse="Set paginationType to cursor. useDataTable manages the current cursor and uses nextCursor or previousCursor for navigation."
          header="Usage"
          border={false}
          codeArr={[
            { code: CURSOR_CODE, header: 'Hook' },
            { code: CURSOR_TABLE_CODE, header: 'TSX' },
          ]}
          preview={
            <Frame>
              <CursorExample />
            </Frame>
          }
        />
      </section>

      <ExampleCard
        title="Search"
        description="Use search to filter table data by a text value."
        howToUse="Bind an input to search and setSearch returned by useDataTable. The search value is automatically debounced before the API request."
        header="Usage"
        border={false}
        code={SEARCH_CODE}
        preview={
          <Frame>
            <SearchExample />
          </Frame>
        }
      />

      <section className="space-y-4">
        <div>
          <h2 className="text-text-primary text-xl font-semibold">Filters &amp; Sorting</h2>
          <p className="text-text-secondary mt-1 text-sm">
            useDataTable also provides methods for updating filters and sorting. Changes
            automatically trigger a new request and reset pagination.
          </p>
        </div>
        <ExampleCard
          title="Filters"
          description="Use filters when the API needs additional parameters to narrow the table results."
          howToUse="Use setFilters to update filters and clearFilters to remove them."
          header="Usage"
          border={false}
          codeArr={[
            { code: FILTER_CODE_SCRIPT, header: 'Options' },
            { code: FILTER_CODE, header: 'TSX' },
          ]}
          preview={
            <Frame>
              <FilterExample />
            </Frame>
          }
        />
        <ExampleCard
          title="Sorting"
          description="Use sort with Table to sort data by a column."
          howToUse="Pass sort to the Table onSort prop. Use initialSort to start sorted. Sorting is on for every column unless a column sets enableSorting: false."
          header="Usage"
          border={false}
          codeArr={[
            { code: INITIAL_SORT_CODE, header: 'Hook' },
            { code: SORT_CODE, header: 'TSX' },
          ]}
          preview={
            <Frame>
              <SortExample />
            </Frame>
          }
        />
      </section>

      <section className="space-y-4">
        <div className="space-y-2">
          <h2 className="text-text-primary text-xl font-semibold">
            Share the table in a link (urlState)
          </h2>
          <p className="text-text-secondary text-sm">
            Turn on urlState and the table keeps its page, limit, search, sort and filters in the
            URL. Reload the page or send the link and the same results open.
          </p>
        </div>
        <ExampleCard
          title="Turn it on"
          description="One option. The URL wins over initialPage, initialLimit and the other initial values."
          howToUse="Pass urlState: true. It uses the History API, so it works with any router."
          code={URL_STATE_BASIC_CODE}
          header="TSX"
        />
        <ExampleCard
          title="Options"
          description="A prefix for several tables on one page, a limit ceiling and an adapter for a router."
          howToUse="urlState also takes { prefix, maxLimit, adapter }."
          code={URL_STATE_OPTIONS_CODE}
          header="TSX"
        />
        <ExampleCard
          title="Filters that pick a record"
          description="Filter by a company, a user or a tag from a paginated endpoint and the link still fills the select."
          howToUse="Save the chosen option with setSelection and give selectionOf to initialOptions."
          code={URL_STATE_SELECTION_CODE}
          header="TSX"
        />
        <ExampleCard
          title="What the link holds"
          description="Plain params for the simple values, compressed JSON for filters and chosen records."
          code={URL_STATE_FORMAT_CODE}
          header="TSX"
        />
      </section>
    </div>
  );
}
