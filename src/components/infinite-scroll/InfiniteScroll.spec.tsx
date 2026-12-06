import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { scrollElement } from '@/tests/scroll';
import { InfiniteScroll, type InfiniteScrollProps } from './InfiniteScroll';

const items = Array.from({ length: 100 }, (_, i) => `Item ${i}`);

function renderList(props: Partial<InfiniteScrollProps<string>> = {}) {
  const onLoadMore = vi.fn();
  const view = render(
    <InfiniteScroll<string>
      hasMore
      loading={false}
      items={items}
      onLoadMore={onLoadMore}
      {...props}
    >
      {({ items: shown }) => shown.map((item) => <p key={item}>{item}</p>)}
    </InfiniteScroll>
  );
  const container = view.container.firstElementChild!;
  return { ...view, onLoadMore, container };
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('InfiniteScroll', () => {
  it('asks for more when scrolled near the end, not before', () => {
    const { onLoadMore, container } = renderList({ distance: 50 });

    scrollElement(container, { scrollHeight: 1000, clientHeight: 200, scrollTop: 500 });
    expect(onLoadMore).not.toHaveBeenCalled();

    scrollElement(container, { scrollHeight: 1000, clientHeight: 200, scrollTop: 760 });
    expect(onLoadMore).toHaveBeenCalledOnce();
  });

  it.each([
    ['loading', { loading: true }],
    ['there is nothing more', { hasMore: false }],
    ['disabled', { disabled: true }],
  ])('does not ask for more while %s', (_label, props) => {
    const { onLoadMore, container } = renderList(props);

    scrollElement(container, { scrollHeight: 1000, clientHeight: 200, scrollTop: 800 });

    expect(onLoadMore).not.toHaveBeenCalled();
  });

  it('asks for more on its own when the content does not fill it', () => {
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(300);
    vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(300);

    const { onLoadMore } = renderList();

    expect(onLoadMore).toHaveBeenCalledOnce();
  });

  it('shows the spinner, or the given loader, while loading', () => {
    const { container, rerender } = renderList({ loading: true });
    expect(container.querySelector('.animate-spin')).toBeInTheDocument();

    rerender(
      <InfiniteScroll hasMore loading loader={<span>Loading more</span>}>
        content
      </InfiniteScroll>
    );
    expect(screen.getByText('Loading more')).toBeInTheDocument();
  });

  it('renders only the items in view when virtual', () => {
    const { container } = renderList({ virtual: true, itemHeight: 50, overscan: 2 });

    // No measured height yet: ten rows plus the overscan below.
    expect(screen.getAllByText(/^Item /)).toHaveLength(14);

    scrollElement(container, { scrollHeight: 5000, clientHeight: 200, scrollTop: 1000 });

    expect(screen.queryByText('Item 0')).not.toBeInTheDocument();
    expect(screen.getByText('Item 20')).toBeInTheDocument();
  });
});
