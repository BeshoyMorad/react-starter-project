import { createContext } from 'react';

export interface ComboboxContextValue {
  multiple: boolean;
  isSelected: (value: unknown) => boolean;
  select: (value: unknown) => void;
}

/** What each `ComboboxItem` needs from its `Combobox`. */
export const ComboboxContext = createContext<ComboboxContextValue | null>(null);

/** Whether the surrounding item is selected, for `ComboboxItemIndicator`. */
export const ItemContext = createContext(false);
