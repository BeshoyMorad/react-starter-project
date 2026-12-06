import { useState } from 'react';
import { cn } from '@/utils';
import { inputVariants } from '@/components/ui/input';
import { Icon } from '@/components/icon';
import { mergeLabels } from '@/utils/labels';
import { defaultPhoneInputLabels } from './labels';
import { findCountry, joinPhone, splitPhone } from './countryMatch';
import { CountryPicker } from './CountryPicker';
import type { BasePhoneInputProps } from './types';

export function BasePhoneInput({
  testId,
  value,
  onValueChange,
  onBlur,
  defaultCountry = 'US',
  placeholder = '000 000 0000',
  disabled = false,
  showClear = false,
  labels,
  className,
  id,
  inputRef,
  'aria-invalid': ariaInvalid,
  'aria-describedby': ariaDescribedBy,
}: BasePhoneInputProps) {
  const text = mergeLabels(defaultPhoneInputLabels, labels);
  const [country, setCountry] = useState(() => findCountry(defaultCountry));
  const [local, setLocal] = useState('');

  // A value from outside (initial value, reset, a value the form sets) is split back into the
  // country and the local number. The field's own typing already matches, so it is left alone.
  const [seen, setSeen] = useState<string | null>(null);
  if (value !== seen) {
    setSeen(value);
    if (!value) {
      if (local) setLocal('');
    } else if (value !== joinPhone(country, local)) {
      const split = splitPhone(value);
      if (split) {
        setCountry(split.country);
        setLocal(split.local);
      }
    }
  }

  const update = (nextCountry: typeof country, nextLocal: string) => {
    setCountry(nextCountry);
    setLocal(nextLocal);
    const full = joinPhone(nextCountry, nextLocal);
    setSeen(full);
    if (full !== value) onValueChange(full);
  };

  return (
    <div
      className={cn(
        inputVariants(),
        'focus-within:ring-border-primary flex w-full items-center gap-0 overflow-hidden p-0 focus-within:ring-2 focus-within:outline-0',
        disabled && 'pointer-events-none opacity-50',
        className
      )}
      aria-invalid={ariaInvalid}
    >
      <CountryPicker
        testId={testId}
        selected={country}
        onSelect={(code) => update(findCountry(code), local)}
        disabled={disabled}
        text={text}
      />

      <input
        ref={inputRef}
        id={id}
        type="tel"
        inputMode="tel"
        aria-invalid={ariaInvalid}
        aria-describedby={ariaDescribedBy}
        value={local}
        placeholder={placeholder}
        disabled={disabled}
        data-test-id={testId}
        className="text-text-default placeholder:text-text-placeholder min-w-0 flex-1 bg-transparent px-4 py-2 text-sm outline-none"
        onChange={(event) => update(country, event.target.value)}
        onBlur={onBlur}
      />

      {showClear && local.trim() && (
        <button
          type="button"
          data-test-id={`${testId}-clear`}
          aria-label={text.clear}
          className="text-text-placeholder flex cursor-pointer items-center px-2 transition-colors duration-200 focus:outline-none"
          onClick={() => update(country, '')}
        >
          <Icon icon="hugeicons--cancel-01" className="text-text-placeholder cursor-pointer" />
        </button>
      )}
    </div>
  );
}
