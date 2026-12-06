import type { ReactNode } from 'react';
import { Icon, type IconVariants } from '@/components/icon';
import { fillLabel } from '@/utils/labels';
import type { SelectedChip } from './useComboboxSelection';

interface ComboboxValueProps<Option> {
  placeholder: string;
  /** Shown instead of the chips when there are too many. */
  summary?: string;
  /** Multiple mode: the selected values. */
  chips?: SelectedChip<Option>[];
  /** Single mode: the selected value's text; `undefined` when nothing is selected. */
  text?: ReactNode;
  removeLabel: string;
  canRemove: boolean;
  onRemove: (value: unknown) => void;
  renderChip?: (state: { chip: SelectedChip<Option>; remove: () => void }) => ReactNode;
}

/** What the closed combobox shows: placeholder, the selected text, or one chip per value. */
export function ComboboxValue<Option>({
  placeholder,
  summary,
  chips,
  text,
  removeLabel,
  canRemove,
  onRemove,
  renderChip,
}: ComboboxValueProps<Option>) {
  const isEmpty = chips ? chips.length === 0 : text === undefined;

  return (
    <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
      {isEmpty ? (
        <span
          className="text-text-disabled block min-w-0 flex-1 grow truncate text-start font-medium"
          data-empty="true"
        >
          {placeholder}
        </span>
      ) : summary ? (
        <span className="text-text-default block min-w-0 flex-1 grow truncate text-start text-sm font-medium">
          {summary}
        </span>
      ) : chips ? (
        chips.map((chip) => (
          // A click on a chip must not open or close the list.
          <span key={String(chip.value)} onClick={(event) => event.stopPropagation()}>
            {renderChip?.({ chip, remove: () => onRemove(chip.value) }) ?? (
              <span className="bg-bg-default text-text-default inline-flex max-w-full shrink-0 items-center gap-1 rounded-md px-2 py-0.5 text-sm">
                <span className="max-w-24 truncate">{chip.label}</span>
                {canRemove && (
                  <button
                    type="button"
                    className="text-text-default hover:text-text-default inline-flex shrink-0 items-center justify-center rounded-sm"
                    aria-label={fillLabel(removeLabel, { label: chip.label })}
                    onClick={() => onRemove(chip.value)}
                  >
                    <Icon testId="combobox-chip-remove-icon" icon="hugeicons--cancel-circle" />
                  </button>
                )}
              </span>
            )}
          </span>
        ))
      ) : (
        <span className="block min-w-0 flex-1 grow truncate text-start font-medium">{text}</span>
      )}
    </div>
  );
}

interface ComboboxActionsProps {
  loading: boolean;
  /** The clear button's label; leave it out to hide the button. */
  clearLabel?: string;
  onClear: () => void;
  dropdownIcon?: ReactNode;
  iconSize: IconVariants['size'];
}

/** The icons at the end of the closed combobox: loading, clear, and the dropdown arrow. */
export function ComboboxActions({
  loading,
  clearLabel,
  onClear,
  dropdownIcon,
  iconSize,
}: ComboboxActionsProps) {
  return (
    <>
      {loading && (
        <Icon
          testId="combobox-loading-icon"
          icon="hugeicons--loading-03"
          className="animate-spin"
          size={iconSize}
        />
      )}
      {clearLabel && (
        <button
          type="button"
          aria-label={clearLabel}
          className="inline-flex"
          onClick={(event) => {
            // Clearing must not open the list.
            event.stopPropagation();
            onClear();
          }}
        >
          <Icon
            testId="combobox-clear-icon"
            icon="hugeicons--cancel-01"
            className="text-text-placeholder cursor-pointer"
            size={iconSize}
          />
        </button>
      )}
      {dropdownIcon ?? (
        <Icon
          testId="combobox-dropdown-icon"
          icon="hugeicons--arrow-down-01"
          className="text-text-placeholder pointer-events-none shrink-0"
          size={iconSize}
        />
      )}
    </>
  );
}
