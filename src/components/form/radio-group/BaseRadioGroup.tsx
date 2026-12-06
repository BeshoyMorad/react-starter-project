import { useId } from 'react';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { cn } from '@/utils';
import { radioGroupVariants } from './variants';
import type { BaseRadioGroupProps } from './types';

export function BaseRadioGroup({
  testId,
  options,
  value,
  onValueChange,
  onBlur,
  layout = 'vertical',
  size = 'default',
  disabled = false,
  className,
  id,
  name,
  inputRef,
  'aria-invalid': ariaInvalid,
  'aria-describedby': ariaDescribedBy,
}: BaseRadioGroupProps) {
  const generatedId = useId();
  const resolvedId = id ?? generatedId;
  const isInvalid = Boolean(ariaInvalid);

  return (
    <RadioGroup
      ref={inputRef}
      name={name}
      // An empty string keeps the group controlled while nothing is picked.
      value={value ?? ''}
      onValueChange={onValueChange}
      onBlur={onBlur}
      aria-describedby={ariaDescribedBy}
      className={cn(radioGroupVariants({ layout, size }), className)}
      data-test-id={testId}
      disabled={disabled}
    >
      {options.map((option) => (
        <div
          key={option.value}
          className={cn('flex items-center', {
            'gap-2': size === 'small',
            'gap-2.5': size === 'default',
            'gap-3': size === 'large',
          })}
        >
          <RadioGroupItem
            id={`${resolvedId}-${option.value}`}
            aria-invalid={isInvalid || undefined}
            disabled={disabled || option.disabled}
            data-test-id={`${testId}-${option.value}`}
            value={option.value}
          />
          <label
            htmlFor={`${resolvedId}-${option.value}`}
            className={cn('text-text-default cursor-pointer select-none', {
              'text-xs': size === 'small',
              'text-sm': size === 'default',
              'text-base': size === 'large',
              'text-text-disabled cursor-default': disabled || option.disabled,
              'text-text-danger': isInvalid,
            })}
          >
            {option.label}
          </label>
        </div>
      ))}
    </RadioGroup>
  );
}
