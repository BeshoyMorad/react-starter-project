import { useState } from 'react';
import { resolvePagination } from '@/lib/table';
import { allUsers } from './table.doc';

/** Static rows paged by number: the backend would only report the total. */
export function useTablePagination() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(5);
  const users = allUsers.slice((page - 1) * limit, page * limit);

  // Static rows report only the total; resolvePagination works out the pages and the buttons.
  const pagination = resolvePagination(
    { total: allUsers.length },
    { kind: 'offset', page, limit, itemCount: users.length }
  );

  return {
    users,
    pagination,
    handlePageChange: setPage,
    handleLimitChange: (next: number) => {
      setLimit(next);
      setPage(1);
    },
  };
}

/** Static rows paged by cursor: the backend would only report the cursors. */
export function useTableCursorPagination() {
  const [pageIndex, setPageIndex] = useState(0);
  const [limit, setLimit] = useState(5);
  const users = allUsers.slice(pageIndex * limit, (pageIndex + 1) * limit);
  const lastPage = Math.ceil(allUsers.length / limit) - 1;

  // A cursor backend reports only the cursors; resolvePagination turns them into the buttons.
  const pagination = resolvePagination(
    {
      nextCursor: pageIndex < lastPage ? `cursor-${pageIndex + 1}` : null,
      prevCursor: pageIndex > 0 ? `cursor-${pageIndex - 1}` : null,
    },
    { kind: 'cursor', page: 1, limit, itemCount: users.length }
  );

  return {
    users,
    pagination,
    handleNext: () => pagination.hasNext && setPageIndex((index) => index + 1),
    handlePrevious: () => pagination.hasPrev && setPageIndex((index) => index - 1),
    handleLimitChange: (next: number) => {
      setLimit(next);
      setPageIndex(0);
    },
  };
}
