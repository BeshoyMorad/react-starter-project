import { useEffect, useState } from 'react';

export interface UseVirtualScrollOptions<T> {
  /** The scrolling element (hold it in state: `ref={setContainer}`). */
  container: HTMLElement | null;
  items: T[];
  /** Fixed height of each item, in px. */
  itemHeight?: number;
  /** Items rendered above and below the visible area. */
  overscan?: number;
  enabled?: boolean;
}

export interface UseVirtualScrollReturn<T> {
  scrollTop: number;
  containerHeight: number;
  totalItems: number;
  totalHeight: number;
  startIndex: number;
  endIndex: number;
  visibleItems: T[];
  offsetTop: number;
}

function useContainerDimensions(container: HTMLElement | null) {
  const [scrollTop, setScrollTop] = useState(0);
  const [containerHeight, setContainerHeight] = useState(0);

  useEffect(() => {
    if (!container) return;
    const handleScroll = () => setScrollTop(container.scrollTop);
    const updateHeight = () => setContainerHeight(container.clientHeight);

    container.addEventListener('scroll', handleScroll, { passive: true });
    const resizeObserver = new ResizeObserver(updateHeight);
    resizeObserver.observe(container);
    updateHeight();

    return () => {
      container.removeEventListener('scroll', handleScroll);
      resizeObserver.disconnect();
    };
  }, [container]);

  return { scrollTop, containerHeight };
}

/** Renders only the rows in view (plus `overscan`) of a long list of fixed-height items. */
export function useVirtualScroll<T>(
  options: UseVirtualScrollOptions<T>
): UseVirtualScrollReturn<T> {
  const { container, items, itemHeight = 50, overscan = 5, enabled = true } = options;
  const { scrollTop, containerHeight } = useContainerDimensions(container);

  const totalItems = items.length;
  const totalHeight = totalItems * itemHeight;

  if (!enabled) {
    return {
      scrollTop,
      containerHeight,
      totalItems,
      totalHeight,
      startIndex: 0,
      endIndex: totalItems,
      visibleItems: items,
      offsetTop: 0,
    };
  }

  const visibleCount =
    !containerHeight || !itemHeight ? 10 : Math.ceil(containerHeight / itemHeight);
  const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
  const endIndex = Math.min(totalItems, startIndex + visibleCount + overscan * 2);

  return {
    scrollTop,
    containerHeight,
    totalItems,
    totalHeight,
    startIndex,
    endIndex,
    visibleItems: items.slice(startIndex, endIndex),
    offsetTop: startIndex * itemHeight,
  };
}
