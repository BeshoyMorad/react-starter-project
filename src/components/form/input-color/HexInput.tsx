import { cn } from '@/utils';
import { inputVariants } from '@/components/ui/input';
import type { ColorFieldView } from './colorFieldView';

/** The hex text input every variant can show. */
export function HexInput({ field, className }: { field: ColorFieldView; className: string }) {
  return (
    <input
      {...field.inputProps}
      value={field.value ?? ''}
      placeholder={field.placeholder}
      disabled={field.disabled}
      readOnly={field.readOnly}
      aria-invalid={field.isColorInvalid ? true : undefined}
      data-test-id={field.testId}
      className={cn(inputVariants(), className, field.inputClass)}
    />
  );
}
