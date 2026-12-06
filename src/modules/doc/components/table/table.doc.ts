import type { ColumnDef } from '@tanstack/react-table';

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

export const TABLE_IMPORT_CODE = `import { Table } from '@/components';`;

export const TABLE_PAGINATION = {
  code: `<Table
  columns={columns}
  data={users}
  pagination={pagination}
  limitOptions={[5, 10, 20]}
  onPageChange={handlePageChange}
  onLimitChange={handleLimitChange}
/>`,
};

export const TABLE_CURSOR_PAGINATION = {
  code: `<Table
  columns={columns}
  data={users}
  pagination={pagination}
  limitOptions={[5, 10, 20]}
  onNext={handleNext}
  onPrev={handlePrevious}
  onLimitChange={handleLimitChange}
/>`,
};

export const TABLE_PROPS = [
  { name: 'columns', type: 'ColumnDef<TRow, unknown>[]', descriptionKey: 'table.props.columns' },
  { name: 'data', type: 'TRow[]', descriptionKey: 'table.props.value' },
  { name: 'loading', type: 'boolean', descriptionKey: 'table.props.loading' },
  { name: 'pagination', type: 'TablePagination | null', descriptionKey: 'table.props.pagination' },
  { name: 'limitOptions', type: 'number[]', descriptionKey: 'table.props.limitOptions' },
  { name: 'clickable', type: 'boolean', descriptionKey: 'table.props.clickable' },
  { name: 'isFilteredEmpty', type: 'boolean', descriptionKey: 'table.props.isFilteredEmpty' },
  { name: 'isSearchEmpty', type: 'boolean', descriptionKey: 'table.props.isSearchEmpty' },
] as const;

export const TABLE_EVENTS = [
  {
    name: 'onSort',
    payload: "{ sortKey?: string; order?: 'ASC' | 'DESC' }",
    descriptionKey: 'table.events.sort',
  },
  { name: 'onPageChange', payload: 'number', descriptionKey: 'table.events.pageChange' },
  { name: 'onLimitChange', payload: 'number', descriptionKey: 'table.events.limitChange' },
  { name: 'onNext', payload: 'void', descriptionKey: 'table.events.next' },
  { name: 'onPrev', payload: 'void', descriptionKey: 'table.events.prev' },
  { name: 'onRowClick', payload: 'TRow', descriptionKey: 'table.events.rowClick' },
] as const;

export const TABLE_DEFINITION_CODE = {
  value: `const users = [
  { id: 1, name: 'John Doe', email: 'john@example.com', role: 'Admin' },
];`,
  columns: `const columns: ColumnDef<User, unknown>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'email', header: 'Email' },
  { accessorKey: 'role', header: 'Role' },
];`,
  template: `// passing the columns and data as props
<Table columns={columns} data={users} />`,
};

export const PAGINATION_FACTS_CODE = `// src/main.tsx: map only what your backend sends
configureTable({
  fetcher: fetchTableData,
  contract: createContract({
    response: { items: 'results', total: 'count', hasNext: 'next' },
  }),
});

// Static rows: build the pagination yourself from what you know
const pagination = resolvePagination(
  { total: users.length },
  { kind: 'offset', page, limit, itemCount: rows.length }
);`;

export const TABLE_COLUMNS: ColumnDef<User, unknown>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'email', header: 'Email' },
  { accessorKey: 'role', header: 'Role' },
];

export const allUsers: User[] = [
  {
    id: 1,
    name: 'John Doe',
    email: 'john@example.com',
    role: 'Admin',
  },
  {
    id: 2,
    name: 'Jane Smith',
    email: 'jane@example.com',
    role: 'User',
  },
  {
    id: 3,
    name: 'Mike Johnson',
    email: 'mike@example.com',
    role: 'Editor',
  },
  {
    id: 4,
    name: 'Sarah Wilson',
    email: 'sarah@example.com',
    role: 'User',
  },
  {
    id: 5,
    name: 'David Brown',
    email: 'david@example.com',
    role: 'Admin',
  },
  {
    id: 6,
    name: 'Emily Davis',
    email: 'emily@example.com',
    role: 'User',
  },
  {
    id: 7,
    name: 'Chris Miller',
    email: 'chris@example.com',
    role: 'Editor',
  },
  {
    id: 8,
    name: 'Olivia Taylor',
    email: 'olivia@example.com',
    role: 'User',
  },
  {
    id: 9,
    name: 'Daniel Anderson',
    email: 'daniel@example.com',
    role: 'Admin',
  },
  {
    id: 10,
    name: 'Sophia Thomas',
    email: 'sophia@example.com',
    role: 'User',
  },
  {
    id: 11,
    name: 'James Jackson',
    email: 'james@example.com',
    role: 'Editor',
  },
  {
    id: 12,
    name: 'Isabella White',
    email: 'isabella@example.com',
    role: 'User',
  },
  {
    id: 13,
    name: 'Robert Harris',
    email: 'robert@example.com',
    role: 'Admin',
  },
  {
    id: 14,
    name: 'Mia Martin',
    email: 'mia@example.com',
    role: 'User',
  },
  {
    id: 15,
    name: 'William Thompson',
    email: 'william@example.com',
    role: 'Editor',
  },
  {
    id: 16,
    name: 'Charlotte Garcia',
    email: 'charlotte@example.com',
    role: 'User',
  },
  {
    id: 17,
    name: 'Thomas Martinez',
    email: 'thomas@example.com',
    role: 'Admin',
  },
  {
    id: 18,
    name: 'Amelia Robinson',
    email: 'amelia@example.com',
    role: 'User',
  },
  {
    id: 19,
    name: 'Henry Clark',
    email: 'henry@example.com',
    role: 'Editor',
  },
  {
    id: 20,
    name: 'Harper Lewis',
    email: 'harper@example.com',
    role: 'User',
  },
];
