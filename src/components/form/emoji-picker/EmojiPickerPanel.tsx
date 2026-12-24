import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Input } from '@/components/ui/input';
import { cn } from '@/utils';
import { mergeLabels } from '@/utils/labels';
import {
  emojiGroupKeys,
  groupEmojis,
  loadEmojis,
  searchEmojis,
  selectionFor,
  type EmojiGroupKey,
  type EmojiItem,
  type EmojiSelection,
  type SkinTone,
} from './emojiData';
import { readRecentEmojis, rememberEmoji } from './recentEmojis';
import { defaultEmojiPickerLabels } from './labels';
import type { EmojiPickerPanelProps } from './types';

type TabKey = EmojiGroupKey | 'recent';

const GROUP_ICONS: Record<TabKey, string> = {
  recent: '🕘',
  smileys: '😀',
  people: '🧑',
  animals: '🐻',
  food: '🍔',
  travel: '✈️',
  activities: '⚽',
  objects: '💡',
  symbols: '🔣',
  flags: '🏁',
};
// A hand to show each tone on its button.
const TONE_SAMPLES = ['✋', '✋🏻', '✋🏼', '✋🏽', '✋🏾', '✋🏿'];
const TONES: SkinTone[] = [0, 1, 2, 3, 4, 5];
const NO_EXCLUDES: string[] = [];

type Status = 'loading' | 'ready' | 'error';

/** Loads the emoji list of a language, and says whether it is ready. */
function useEmojiList(locale: string) {
  const [state, setState] = useState<{ items: EmojiItem[]; status: Status; locale: string }>({
    items: [],
    status: 'loading',
    locale,
  });
  useEffect(() => {
    let cancelled = false;
    loadEmojis(locale)
      .then((items) => !cancelled && setState({ items, status: 'ready', locale }))
      .catch(() => !cancelled && setState({ items: [], status: 'error', locale }));
    return () => {
      cancelled = true;
    };
  }, [locale]);
  // A language that is still loading shows the loading state, not the previous list.
  return state.locale === locale ? state : { items: [], status: 'loading' as const, locale };
}

// eslint-disable-next-line max-lines-per-function
export function EmojiPickerPanel({
  value,
  onSelect,
  locale = 'en',
  columns = 8,
  skinTone,
  onSkinToneChange,
  hideSkinTones = false,
  recent = true,
  recentKey,
  exclude = NO_EXCLUDES,
  labels,
  testId = 'emoji-picker',
  className,
}: EmojiPickerPanelProps) {
  const text = mergeLabels(defaultEmojiPickerLabels, labels);
  const { items, status } = useEmojiList(locale);
  const [query, setQuery] = useState('');
  const [innerTone, setInnerTone] = useState<SkinTone>(0);
  const [recentList, setRecentList] = useState<EmojiSelection[]>(() =>
    recent ? readRecentEmojis(recentKey) : []
  );
  const [activeTab, setActiveTab] = useState<TabKey>(recentList.length ? 'recent' : 'smileys');
  const gridRef = useRef<HTMLDivElement | null>(null);

  const tone = skinTone ?? innerTone;
  const available = exclude.length ? items.filter((i) => !exclude.includes(i.emoji)) : items;
  const searching = query.trim().length > 0;

  let shown: EmojiSelection[];
  if (searching) shown = searchEmojis(available, query).map((i) => selectionFor(i, tone));
  else if (activeTab === 'recent') shown = recentList;
  else shown = groupEmojis(available)[activeTab].map((i) => selectionFor(i, tone));

  const tabs: TabKey[] = [
    ...(recent && recentList.length ? (['recent'] as const) : []),
    ...emojiGroupKeys,
  ];
  const tabName = (key: TabKey) => (key === 'recent' ? text.recent : text[key]);

  const choose = (selection: EmojiSelection) => {
    if (recent) setRecentList(rememberEmoji(selection, recentKey));
    onSelect(selection);
  };

  const setTone = (next: SkinTone) => {
    setInnerTone(next);
    onSkinToneChange?.(next);
  };

  const pickTab = (key: TabKey) => {
    setActiveTab(key);
    setQuery('');
    if (gridRef.current) gridRef.current.scrollTop = 0;
  };

  // Arrow keys move through the grid (one tab stop for the whole grid).
  const move = (event: KeyboardEvent<HTMLDivElement>) => {
    const buttons = Array.from(event.currentTarget.querySelectorAll('button'));
    const index = buttons.findIndex((b) => b === document.activeElement);
    if (index < 0) return;
    const rtl = getComputedStyle(event.currentTarget).direction === 'rtl';
    const step: Record<string, number> = {
      ArrowRight: rtl ? -1 : 1,
      ArrowLeft: rtl ? 1 : -1,
      ArrowDown: columns,
      ArrowUp: -columns,
    };
    let next: number | null = null;
    if (event.key in step) next = index + (step[event.key] ?? 0);
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = buttons.length - 1;
    if (next === null) return;
    event.preventDefault();
    buttons[Math.min(buttons.length - 1, Math.max(0, next))]?.focus();
  };

  return (
    <div
      data-test-id={testId}
      data-slot="emoji-picker-panel"
      className={cn('bg-bg-default flex w-80 max-w-full flex-col gap-2 p-2', className)}
    >
      <Input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        aria-label={text.search}
        placeholder={text.searchPlaceholder}
        data-test-id={`${testId}-search`}
      />

      {!searching && (
        <div
          role="group"
          aria-label={text.categories}
          className="border-border-default flex gap-1 overflow-x-auto border-b pb-1"
        >
          {tabs.map((key) => (
            <button
              key={key}
              type="button"
              aria-label={tabName(key)}
              title={tabName(key)}
              aria-pressed={activeTab === key}
              data-test-id={`${testId}-tab-${key}`}
              className={cn(
                'focus-visible:ring-border-primary hover:bg-bg-hovered shrink-0 rounded-md px-2 py-1 text-lg focus-visible:ring-2 focus-visible:outline-none',
                activeTab === key && 'bg-bg-hovered'
              )}
              onClick={() => pickTab(key)}
            >
              <span aria-hidden="true">{GROUP_ICONS[key]}</span>
            </button>
          ))}
        </div>
      )}

      {status === 'loading' ? (
        <div role="status" className="text-text-caption p-4 text-center text-sm">
          {text.loading}
        </div>
      ) : status === 'error' ? (
        <div role="alert" className="text-text-danger p-4 text-center text-sm">
          {text.loadError}
        </div>
      ) : !shown.length ? (
        <div className="text-text-caption p-4 text-center text-sm">{text.noResults}</div>
      ) : (
        <div
          ref={gridRef}
          role="group"
          aria-label={searching ? text.search : tabName(activeTab)}
          className="grid max-h-56 gap-0.5 overflow-y-auto"
          style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
          onKeyDown={move}
        >
          {shown.map((selection, index) => (
            <button
              key={selection.hexcode}
              type="button"
              aria-label={selection.label}
              title={selection.label}
              aria-pressed={value === selection.emoji}
              tabIndex={index === 0 ? 0 : -1}
              data-emoji={selection.emoji}
              className={cn(
                'hover:bg-bg-hovered focus-visible:ring-border-primary flex aspect-square items-center justify-center rounded-md text-xl focus-visible:ring-2 focus-visible:outline-none',
                value === selection.emoji && 'bg-bg-primary-default/15'
              )}
              onClick={() => choose(selection)}
            >
              <span aria-hidden="true">{selection.emoji}</span>
            </button>
          ))}
        </div>
      )}

      {!hideSkinTones && (
        <div
          role="group"
          aria-label={text.skinTone}
          className="border-border-default flex items-center justify-center gap-1 border-t pt-2"
        >
          {TONES.map((option) => (
            <button
              key={option}
              type="button"
              aria-label={text[`tone${option}`]}
              title={text[`tone${option}`]}
              aria-pressed={tone === option}
              data-test-id={`${testId}-tone-${option}`}
              className={cn(
                'focus-visible:ring-border-primary hover:bg-bg-hovered rounded-md px-1.5 py-0.5 text-base focus-visible:ring-2 focus-visible:outline-none',
                tone === option && 'bg-bg-hovered ring-border-primary ring-1'
              )}
              onClick={() => setTone(option)}
            >
              <span aria-hidden="true">{TONE_SAMPLES[option]}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
