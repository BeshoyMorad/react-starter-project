import { useState } from 'react';
import type { CountryCode } from 'libphonenumber-js';
import { Popover } from '@/components/ui/popover';
import { Icon } from '@/components/icon';
import { cn } from '@/utils';
import { allCountries, type CountryOption } from '@/utils/countries';
import type { PhoneInputLabels } from './labels';

interface CountryPickerProps {
  testId: string;
  selected: CountryOption;
  onSelect: (code: CountryCode) => void;
  disabled: boolean;
  text: PhoneInputLabels;
}

/** The flag and dial code button, and the searchable country list it opens. */
export function CountryPicker({ testId, selected, onSelect, disabled, text }: CountryPickerProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  const q = query.toLowerCase().trim();
  const countries = q
    ? allCountries.filter((c) => c.name.toLowerCase().includes(q) || c.dialCode.includes(q))
    : allCountries;

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setQuery('');
      }}
      showArrow={false}
      align="start"
      className="w-72 overflow-hidden p-0"
      sideOffset={6}
      trigger={
        <button
          type="button"
          data-test-id={`${testId}-country-trigger`}
          disabled={disabled}
          className="border-border-disabled hover:bg-bg-hovered flex h-full shrink-0 cursor-pointer items-center gap-1.5 border-e px-3 py-2 transition-colors duration-200 focus:outline-none"
        >
          <span className="text-2xl leading-none select-none">{selected.flag}</span>
          <span className="text-text-default text-sm font-medium tabular-nums">
            {selected.dialCode}
          </span>
          <Icon
            icon="hugeicons--arrow-down-01"
            className={cn(
              'text-text-disabled size-3.5 shrink-0 transition-transform duration-200',
              open && 'rotate-180'
            )}
          />
        </button>
      }
    >
      <div>
        <div className="relative px-2 pt-2 pb-1">
          <div className="relative">
            <input
              // Opening the list moves the focus straight to the search.
              autoFocus
              type="text"
              value={query}
              placeholder={text.searchCountry}
              data-test-id={`${testId}-country-search`}
              className="border-border-disabled text-text-default placeholder:text-text-placeholder enabled:hover:border-border-primary enabled:focus:border-border-primary w-full appearance-none rounded-md border py-1 ps-3 pe-10 text-sm shadow-sm outline-hidden transition-colors duration-200"
              onChange={(event) => setQuery(event.target.value)}
            />
            <span className="pointer-events-none absolute end-3 top-1/2 z-1 -mt-2 leading-none">
              <Icon icon="hugeicons--search-02" className="text-text-disabled size-4" />
            </span>
          </div>
        </div>

        <div className="hide-scrollbar max-h-60 overflow-y-auto overscroll-contain p-1">
          {countries.length ? (
            countries.map((country) => (
              <button
                key={country.code}
                type="button"
                data-test-id={`${testId}-country-option-${country.code}`}
                className={cn(
                  'relative flex w-full cursor-pointer items-center gap-2 overflow-hidden rounded-sm border-none bg-transparent px-2 py-2 text-sm font-normal whitespace-nowrap transition-colors duration-200',
                  'hover:bg-bg-hovered',
                  country.code === selected.code && 'bg-bg-surface font-medium'
                )}
                onClick={() => {
                  onSelect(country.code);
                  setOpen(false);
                }}
              >
                <div className="flex items-center gap-1">
                  <span className="w-7 shrink-0 text-center text-2xl leading-none">
                    {country.flag}
                  </span>
                  <span className="text-text-default flex-1 truncate">{country.name}</span>
                </div>
                <span className="text-text-disabled ms-auto shrink-0 tabular-nums">
                  {country.dialCode}
                </span>
              </button>
            ))
          ) : (
            <p className="text-text-disabled py-6 text-center text-sm">{text.noCountries}</p>
          )}
        </div>
      </div>
    </Popover>
  );
}
