import { useRef, useState, type ReactNode } from 'react';
import { Command } from 'cmdk';
import { Popover as PopoverPrimitive } from 'radix-ui';
import { Icon, type IconVariants } from '@/components/icon';
import { cn } from '@/utils';

interface ComboboxListProps {
  searchable: boolean;
  search: string;
  onSearchChange: (search: string) => void;
  searchPlaceholder: string;
  /** Show every item whatever the search (the parent filters). */
  ignoreFilter: boolean;
  emptyMessage: string;
  iconSize: IconVariants['size'];
  /** Limit the list height (off when the caller brings its own scroll container). */
  scrollable: boolean;
  children: ReactNode;
}

const matchesLabel = (_value: string, query: string, keywords?: string[]) =>
  (keywords ?? []).join(' ').toLowerCase().includes(query.trim().toLowerCase()) ? 1 : 0;

/** The open part of the combobox: optional search, the items, and the empty message. */
export function ComboboxList({
  searchable,
  search,
  onSearchChange,
  searchPlaceholder,
  ignoreFilter,
  emptyMessage,
  iconSize,
  scrollable,
  children,
}: ComboboxListProps) {
  const [listEl, setListEl] = useState<HTMLDivElement | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        align="start"
        sideOffset={4}
        className="border-border-disabled bg-bg-surface text-text-default z-50 w-(--radix-popover-trigger-width) overflow-auto rounded-md border shadow-sm"
        onOpenAutoFocus={(event) => {
          // Keyboard navigation lives in the list: focus the search, or the list itself.
          event.preventDefault();
          (searchRef.current ?? listEl)?.focus();
        }}
      >
        <Command
          ref={setListEl}
          tabIndex={-1}
          className="outline-none"
          shouldFilter={!ignoreFilter}
          filter={matchesLabel}
        >
          {searchable && (
            <div className="relative shrink-0 px-2 pt-2 pb-1">
              <div className="relative">
                <Command.Input
                  ref={searchRef}
                  value={search}
                  onValueChange={onSearchChange}
                  placeholder={searchPlaceholder}
                  className="border-border-disabled text-text-default placeholder:text-text-placeholder enabled:hover:border-border-primary enabled:focus:border-border-primary disabled:bg-bg-disabled disabled:text-text-disabled w-full appearance-none rounded-md border py-1 ps-3 pe-10 shadow-sm outline-hidden transition-colors duration-200"
                />
                <span className="pointer-events-none absolute end-3 top-1/2 z-1 -mt-2 leading-none">
                  <Icon
                    testId="combobox-filter-icon"
                    icon="hugeicons--search-02"
                    className="text-text-placeholder"
                    size={iconSize}
                  />
                </span>
              </div>
            </div>
          )}

          {/* Items must be direct children of the list: cmdk moves them to sort matches. */}
          <Command.List className={cn('p-1', scrollable && 'max-h-64 overflow-auto')}>
            <Command.Empty className="text-text-placeholder px-3 py-2 text-center text-sm">
              {emptyMessage}
            </Command.Empty>
            {children}
          </Command.List>
        </Command>
      </PopoverPrimitive.Content>
    </PopoverPrimitive.Portal>
  );
}
