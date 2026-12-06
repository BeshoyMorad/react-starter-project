import { BaseCheckbox } from '@/components/form/checkbox/BaseCheckbox';
import { cn } from '@/utils';
import { checkboxGroupVariants } from './variants';
import type { BaseCheckboxGroupProps } from './types';

export function BaseCheckboxGroup({
  testId,
  options,
  value,
  onValueChange,
  onBlur,
  layout = 'vertical',
  size = 'default',
  shape = 'square',
  disabled = false,
  className,
  id,
  'aria-invalid': ariaInvalid,
  'aria-describedby': ariaDescribedBy,
}: BaseCheckboxGroupProps) {
  const toggle = (optionValue: string, checked: boolean) => {
    const rest = value.filter((item) => item !== optionValue);
    onValueChange(checked ? [...rest, optionValue] : rest);
  };

  return (
    <div
      id={id}
      role="group"
      aria-describedby={ariaDescribedBy}
      className={cn(checkboxGroupVariants({ layout, size }), className)}
      data-test-id={testId}
    >
      {options.map((option) => (
        <div key={option.value}>
          <BaseCheckbox
            testId={`${testId}-${option.value}`}
            aria-invalid={ariaInvalid}
            disabled={disabled || option.disabled}
            label={option.label}
            value={value.includes(option.value)}
            onValueChange={(checked) => toggle(option.value, checked)}
            onBlur={onBlur}
            shape={shape}
            size={size}
          />
        </div>
      ))}
    </div>
  );
}
