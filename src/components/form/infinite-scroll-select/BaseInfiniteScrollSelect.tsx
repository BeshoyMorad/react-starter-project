import { useDataInfiniteScroll } from '@/hooks/useDataInfiniteScroll';
import { cn } from '@/utils';
import { Icon } from '@/components/icon';
import { InfiniteScroll } from '@/components/infinite-scroll';
import {
  Combobox,
  ComboboxItem,
  ComboboxItemIndicator,
  type ComboboxProps,
} from '@/components/ui/combobox';
import type { BaseInfiniteScrollSelectProps } from './types';

const MAX_HEIGHT = 250;

/** A combobox whose options load page by page from an endpoint, searched on the server. */
export function BaseInfiniteScrollSelect<Option extends Record<string, unknown>, Value = unknown>(
  props: BaseInfiniteScrollSelectProps<Option, Value>
) {
  const {
    endpoint,
    queryKey,
    paginationType = 'offset',
    limit = 10,
    initialFilters,
    query,
    optionLabel = 'name' as keyof Option & string,
    initialOptions = [],
    excludeValues = [],
    renderOption,
    disabled = false,
    ...comboboxProps
  } = props;
  const multiple = props.multiple === true;

  const list = useDataInfiniteScroll<Option>({
    endpoint,
    queryKey,
    limit,
    initialFilters,
    query,
    queryOptions: { enabled: !disabled },
    paginationType,
  });

  const getOptionKey = (option: Option): unknown =>
    typeof props.optionValue === 'function'
      ? props.optionValue(option)
      : option[(props.optionValue ?? 'id') as keyof Option];

  const initial = [initialOptions].flat().filter(Boolean) as Option[];
  const unique = [
    ...new Map([...initial, ...list.data].map((option) => [getOptionKey(option), option])).values(),
  ];
  const options = excludeValues.length
    ? unique.filter((option) => !excludeValues.includes(getOptionKey(option) as Value))
    : unique;

  // `InfiniteScroll` only asks for more once the list end is reached.
  const loadMore = () => {
    if (list.hasMore && !list.isFetchingNextPage) void list.fetchNextPage();
  };

  return (
    <Combobox<Option, Value>
      {...(comboboxProps as ComboboxProps<Option, Value>)}
      options={options}
      optionLabel={optionLabel}
      disabled={disabled}
      loading={list.isPending}
      search={list.search}
      onSearchChange={list.setSearch}
      ignoreFilter
      renderOptions={({ isLocked, getOptionValue, getOptionLabel }) => (
        <InfiniteScroll
          hasMore={list.hasMore}
          loading={list.isFetchingNextPage}
          disabled={disabled}
          maxHeight={`${MAX_HEIGHT}px`}
          hideScrollbar={false}
          onLoadMore={loadMore}
        >
          {options.map((option) => (
            <ComboboxItem
              key={String(getOptionValue(option))}
              value={getOptionValue(option) ?? ''}
              textValue={getOptionLabel(option)}
              className={cn(multiple && 'group gap-2')}
              disabled={isLocked}
            >
              {multiple && (
                <span
                  className="border-border-default bg-bg-surface group-data-[state=checked]:border-bg-primary-default group-data-[state=checked]:bg-bg-primary-default relative flex size-4 shrink-0 items-center justify-center rounded border transition-colors"
                  aria-hidden="true"
                >
                  <ComboboxItemIndicator className="flex items-center justify-center">
                    <Icon
                      testId="combobox-item-check-icon"
                      icon="hugeicons--tick-02"
                      size="xs"
                      className="text-text-base"
                    />
                  </ComboboxItemIndicator>
                </span>
              )}

              {renderOption?.(option) ?? (
                <span className="flex-1 truncate">{getOptionLabel(option)}</span>
              )}

              {!multiple && (
                <ComboboxItemIndicator className="shrink-0">
                  <Icon
                    testId="combobox-item-check-icon"
                    icon="hugeicons--tick-02"
                    className="text-text-default"
                  />
                </ComboboxItemIndicator>
              )}
            </ComboboxItem>
          ))}
        </InfiniteScroll>
      )}
    />
  );
}
