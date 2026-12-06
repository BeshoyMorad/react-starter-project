import { useState, type CSSProperties, type ReactNode } from 'react';
import { useInfiniteScroll } from '@/hooks/useInfiniteScroll';
import { useVirtualScroll } from '@/hooks/useVirtualScroll';
import { cn } from '@/utils';
import { Icon } from '@/components/icon';

export interface InfiniteScrollProps<T> {
  hasMore: boolean;
  loading: boolean;
  disabled?: boolean;
  /** How close to the bottom (px) loads the next page. */
  distance?: number;
  height?: string;
  maxHeight?: string;
  className?: string;
  hideScrollbar?: boolean;
  /** Enable virtual scrolling for large datasets. */
  virtual?: boolean;
  /** The items, required when `virtual` is true. */
  items?: T[];
  /** Fixed height in px of each item (required for virtual scroll). */
  itemHeight?: number;
  /** Buffer of items rendered above and below the visible area. */
  overscan?: number;
  /** Fill the parent's remaining height instead of `height` and `maxHeight`. */
  fitHeight?: boolean;
  onLoadMore?: () => void;
  /** The content; as a function it gets the items to render (only the visible ones when virtual). */
  children?: ReactNode | ((state: { items: T[]; startIndex: number }) => ReactNode);
  /** Replaces the loading spinner. */
  loader?: ReactNode;
}

/** A scroll container that asks for more when scrolled to its end. */
export function InfiniteScroll<T = unknown>({
  hasMore,
  loading,
  disabled = false,
  distance = 120,
  height = 'auto',
  maxHeight = '400px',
  className,
  hideScrollbar = true,
  virtual = false,
  items = [],
  itemHeight = 140,
  overscan = 5,
  fitHeight = false,
  onLoadMore,
  children,
  loader,
}: InfiniteScrollProps<T>) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);

  useInfiniteScroll(container, () => onLoadMore?.(), {
    distance,
    canLoadMore: !disabled && !loading && hasMore,
  });

  const { totalHeight, startIndex, visibleItems, offsetTop } = useVirtualScroll({
    container,
    items,
    itemHeight,
    overscan,
    enabled: virtual,
  });

  const style: CSSProperties = fitHeight ? { flex: '1 1 0%', minHeight: 0 } : { height, maxHeight };
  const render = (state: { items: T[]; startIndex: number }) =>
    typeof children === 'function' ? children(state) : children;

  return (
    <div
      ref={setContainer}
      className={cn(
        'w-full overflow-y-auto',
        hideScrollbar && 'hide-scrollbar',
        fitHeight && 'min-h-0 flex-1',
        className
      )}
      style={style}
    >
      {virtual ? (
        <div style={{ height: `${totalHeight}px`, position: 'relative', width: '100%' }}>
          <div style={{ transform: `translateY(${offsetTop}px)` }}>
            {render({ items: visibleItems, startIndex })}
          </div>
        </div>
      ) : (
        render({ items, startIndex: 0 })
      )}

      {loading && (
        <div className="text-text-placeholder flex shrink-0 items-center justify-center py-4 text-sm">
          {loader ?? <Icon icon="hugeicons--loading-03" className="size-5 animate-spin" />}
        </div>
      )}
    </div>
  );
}
