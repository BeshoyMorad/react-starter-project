import { useEffect, useRef } from 'react';

export interface UseInfiniteScrollOptions {
  /** How close to the bottom (px) counts as the end. */
  distance?: number;
  /** False while a page is loading, or when there is nothing more. */
  canLoadMore?: boolean;
}

/**
 * Calls `onLoadMore` when `element` is scrolled to its end. It also checks whenever loading is
 * allowed again, so a page too short to scroll keeps loading until it fills the element.
 */
export function useInfiniteScroll(
  element: HTMLElement | null,
  onLoadMore: () => void,
  { distance = 0, canLoadMore = true }: UseInfiniteScrollOptions = {}
): void {
  const latest = useRef(onLoadMore);
  useEffect(() => {
    latest.current = onLoadMore;
  });

  useEffect(() => {
    if (!element || !canLoadMore) return;
    const check = () => {
      // A hidden element (closed popover, display: none) has no height: nothing is in view.
      if (element.clientHeight === 0) return;
      if (element.scrollHeight - element.scrollTop - element.clientHeight <= distance) {
        latest.current();
      }
    };

    check();
    element.addEventListener('scroll', check, { passive: true });
    return () => element.removeEventListener('scroll', check);
  }, [element, canLoadMore, distance]);
}
