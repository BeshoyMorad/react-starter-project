import type { ExamplesPageContent } from '@/modules/doc/shared/ExamplesPage';

const ROW = `<div key={item.id} className="h-16">
  #{startIndex + index + 1} {item.name}
</div>`;

export const INFINITE_SCROLL_DOC: ExamplesPageContent = {
  title: 'Infinite Scroll',
  description:
    'A reusable scroll container that automatically loads more items when the user reaches the bottom. It also supports virtual scrolling for large datasets and can fit available parent-container height.',
  importCode: `import { InfiniteScroll } from '@/components';`,
  importDescription: 'Import the InfiniteScroll component from the shared components library.',
  examplesDescription:
    'Choose the standard infinite scroll for normal lists, or enable virtual scrolling when rendering large datasets.',
  examples: [
    {
      key: 'basic',
      title: 'Basic Infinite Scroll',
      description:
        'Load additional items automatically when the user reaches the bottom of the scroll container.',
      howToUse: 'Pass hasMore and loading states, then fetch the next batch of data in onLoadMore.',
      codeArr: [
        {
          header: 'State',
          code: `const [items, setItems] = useState<Item[]>([]);
const [loading, setLoading] = useState(false);
const [hasMore, setHasMore] = useState(true);

const fetchMoreItems = async () => {
  if (loading || !hasMore) return;
  setLoading(true);
  try {
    const next = await fetchItems();
    setItems((current) => [...current, ...next]);
    if (next.length === 0) setHasMore(false);
  } finally {
    setLoading(false);
  }
};`,
        },
        {
          header: 'TSX',
          code: `<InfiniteScroll
  maxHeight="400px"
  hasMore={hasMore}
  loading={loading}
  onLoadMore={fetchMoreItems}
>
  {items.map((item) => (
    <div key={item.id}>{item.name}</div>
  ))}
</InfiniteScroll>`,
        },
      ],
    },
    {
      key: 'virtual',
      title: 'Virtual Infinite Scroll',
      description:
        'Enable virtual scrolling to render only the items currently visible in the viewport instead of rendering the entire dataset.',
      howToUse:
        'Set virtual to true, provide the items array and define a fixed itemHeight. The children function receives the visible items and their starting index.',
      code: `<InfiniteScroll
  items={items}
  virtual
  itemHeight={64}
  overscan={5}
  maxHeight="400px"
  hasMore={hasMore}
  loading={loading}
  onLoadMore={fetchMoreItems}
>
  {({ items: visibleItems, startIndex }) =>
    visibleItems.map((item, index) => (
      ${ROW.replace(/\n/g, '\n      ')}
    ))
  }
</InfiniteScroll>`,
    },
    {
      key: 'fitHeight',
      title: 'Virtual Scroll with Fit Height',
      description:
        'Make the scroll container automatically fill the available height of its parent while keeping virtual scrolling enabled.',
      howToUse:
        'Use fitHeight inside a flex parent with a constrained height. The component uses the available parent space instead of a fixed height.',
      code: `<div className="flex h-80 min-h-0 flex-col">
  <InfiniteScroll
    items={items}
    virtual
    itemHeight={64}
    fitHeight
    hasMore={hasMore}
    loading={loading}
    onLoadMore={fetchMoreItems}
  >
    {({ items: visibleItems, startIndex }) => /* rows */}
  </InfiniteScroll>
</div>`,
    },
  ],
};
