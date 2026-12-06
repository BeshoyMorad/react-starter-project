import { useId } from 'react';
import { cva } from 'class-variance-authority';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/utils';
import type { BaseSwitchProps } from './types';

const toggleRowVariants = cva('inline-flex items-center', {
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

export function BaseSwitch({
  testId,
  value,
  onValueChange,
  onBlur,
  size = 'default',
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
}: BaseSwitchProps) {
  const generatedId = useId();
  const resolvedId = id ?? generatedId;

  return (
    <div className={cn(toggleRowVariants({ size }), className)}>
      <Switch
        ref={inputRef}
        id={resolvedId}
        name={name}
        checked={value}
        onCheckedChange={onValueChange}
        onBlur={onBlur}
        aria-invalid={ariaInvalid}
        aria-describedby={ariaDescribedBy}
        disabled={disabled || readOnly}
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
          })}
        >
          {children ?? label}
        </label>
      )}
    </div>
  );
}
