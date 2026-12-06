import { useId } from 'react';
import { cva } from 'class-variance-authority';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/utils';
import type { BaseCheckboxProps } from './types';

const checkboxRowVariants = cva('flex items-center', {
  variants: {
    size: {
      small: 'gap-2',
      default: 'gap-2.5',
      large: 'gap-3',
    },
  },
  defaultVariants: {
    size: 'default',
  },
});

export function BaseCheckbox({
  testId,
  value,
  onValueChange,
  onBlur,
  size = 'default',
  shape = 'square',
  disabled = false,
  readOnly = false,
  label,
  children,
  className,
  id,
  name,
  inputRef,
  'aria-invalid': ariaInvalid,
  'aria-describedby': ariaDescribedBy,
}: BaseCheckboxProps) {
  const generatedId = useId();
  const resolvedId = id ?? generatedId;
  const isInvalid = Boolean(ariaInvalid);

  return (
    <div className={cn(checkboxRowVariants({ size }), className)}>
      <Checkbox
        ref={inputRef}
        id={resolvedId}
        name={name}
        checked={value}
        onCheckedChange={(checked) => onValueChange(checked === true)}
        onBlur={onBlur}
        aria-invalid={isInvalid || undefined}
        aria-describedby={ariaDescribedBy}
        disabled={disabled || readOnly}
        shape={shape}
        size={size}
        data-test-id={testId}
      />

      {(label || children) && (
        <label
          htmlFor={resolvedId}
          className={cn('text-text-default cursor-pointer select-none', {
            'text-xs': size === 'small',
            'text-sm': size === 'default',
            'text-base': size === 'large',
            'text-text-disabled cursor-default': disabled,
            'text-text-danger': isInvalid,
          })}
        >
          {children ?? label}
        </label>
      )}
    </div>
  );
}
