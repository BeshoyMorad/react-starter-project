import { Button, Icon, InfiniteScroll } from '@/components';
import { ExamplesPage } from '@/modules/doc/shared/ExamplesPage';
import { INFINITE_SCROLL_DOC } from './infinite-scroll.doc';
import { DEMO_TOTAL, useDemoUsers, type UserItem } from './useDemoUsers';

const Person = ({ item }: { item: UserItem }) => (
  <div>
    <p className="text-text-default text-sm font-medium">{item.name}</p>
    <p className="text-text-placeholder text-xs">{item.email}</p>
  </div>
);

const VirtualRow = ({ item, position }: { item: UserItem; position: number }) => (
  <div className="flex h-14 items-center justify-between border-b px-4">
    <Person item={item} />
    <span className="text-text-placeholder font-mono text-xs">#{position}</span>
  </div>
);

export default function InfiniteScrollDoc() {
  const { items, loading, hasMore, loadMore, reset } = useDemoUsers();
  const list = { hasMore, loading, onLoadMore: loadMore };

  return (
    <ExamplesPage
      content={INFINITE_SCROLL_DOC}
      previews={{
        basic: (
          <div className="w-full max-w-2xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-text-placeholder text-sm">
                Loaded: {items.length} / {DEMO_TOTAL}
              </span>
              <Button
                kind="outline"
                testId="infinite-scroll-reset"
                size="sm"
                disabled={loading}
                onClick={reset}
              >
                <Icon icon="hugeicons--rotate-left" className="me-1 size-4" />
                Reset
              </Button>
            </div>
            <InfiniteScroll maxHeight="300px" className="bg-background rounded-md border" {...list}>
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between border-b px-4 py-3 last:border-b-0"
                >
                  <Person item={item} />
                  <span className="text-text-placeholder font-mono text-xs">#{item.id}</span>
                </div>
              ))}
            </InfiniteScroll>
          </div>
        ),
        virtual: (
          <div className="w-full max-w-2xl">
            <InfiniteScroll
              items={items}
              virtual
              hideScrollbar={false}
              itemHeight={56}
              maxHeight="300px"
              className="bg-background rounded-md border"
              {...list}
            >
              {({ items: visible, startIndex }) =>
                visible.map((item, index) => (
                  <VirtualRow key={item.id} item={item} position={startIndex + index + 1} />
                ))
              }
            </InfiniteScroll>
          </div>
        ),
        fitHeight: (
          <div className="flex h-80 min-h-0 w-full max-w-2xl flex-col">
            <InfiniteScroll
              items={items}
              virtual
              itemHeight={56}
              fitHeight
              className="bg-background rounded-md border"
              {...list}
            >
              {({ items: visible, startIndex }) =>
                visible.map((item, index) => (
                  <VirtualRow key={item.id} item={item} position={startIndex + index + 1} />
                ))
              }
            </InfiniteScroll>
          </div>
        ),
      }}
    />
  );
}
