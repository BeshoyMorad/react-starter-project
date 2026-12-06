export type PaginationRangeItem = { type: 'page'; value: number } | { type: 'ellipsis' };

const pages = (start: number, end: number): PaginationRangeItem[] =>
  Array.from({ length: Math.max(end - start + 1, 0) }, (_, i) => ({
    type: 'page',
    value: start + i,
  }));

const ELLIPSIS: PaginationRangeItem = { type: 'ellipsis' };

/**
 * The page buttons to show around `page`: `siblingCount` on each side, and with `showEdges`
 * the first and last page too, with an ellipsis where pages are skipped.
 */
export function getPaginationItems(
  page: number,
  pageCount: number,
  siblingCount = 1,
  showEdges = false
): PaginationRangeItem[] {
  const first = 1;
  const last = pageCount;
  const leftSibling = Math.max(page - siblingCount, first);
  const rightSibling = Math.min(page + siblingCount, last);

  if (!showEdges) {
    const itemCount = siblingCount * 2 + 1;
    if (pageCount < itemCount) return pages(first, last);
    if (page <= siblingCount + 1) return pages(first, itemCount);
    if (pageCount - page <= siblingCount) return pages(pageCount - itemCount + 1, last);
    return pages(leftSibling, rightSibling);
  }

  const totalNumbers = Math.min(2 * siblingCount + 5, pageCount);
  const itemCount = totalNumbers - 2;
  const showLeftEllipsis =
    leftSibling > first + 2 &&
    Math.abs(last - itemCount - first + 1) > 2 &&
    Math.abs(leftSibling - first) > 2;
  const showRightEllipsis =
    rightSibling < last - 2 && Math.abs(last - itemCount) > 2 && Math.abs(last - rightSibling) > 2;

  if (!showLeftEllipsis && showRightEllipsis) {
    return [...pages(first, itemCount), ELLIPSIS, { type: 'page', value: last }];
  }
  if (showLeftEllipsis && !showRightEllipsis) {
    return [{ type: 'page', value: first }, ELLIPSIS, ...pages(last - itemCount + 1, last)];
  }
  if (showLeftEllipsis && showRightEllipsis) {
    return [
      { type: 'page', value: first },
      ELLIPSIS,
      ...pages(leftSibling, rightSibling),
      ELLIPSIS,
      { type: 'page', value: last },
    ];
  }
  return pages(first, last);
}
