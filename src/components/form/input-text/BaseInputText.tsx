import { cn } from '@/utils';
import { Input } from '@/components/ui/input';
import { Icon } from '@/components/icon';
import type { BaseInputTextProps } from './types';

export function BaseInputText({
  testId,
  value,
  onValueChange,
  icon,
  iconPosition = 'left',
  loading = false,
  startSlot,
  endSlot,
  inputRef,
  className,
  ...inputProps
}: BaseInputTextProps) {
  const statusIcon = loading ? (
    <Icon
      icon="hugeicons--loading-03"
      className="size-5 animate-spin duration-500"
      testId={`${testId}-loading`}
    />
  ) : icon ? (
    <Icon icon={icon} className="size-5" testId={`${testId}-icon`} />
  ) : null;

  const start = startSlot ?? (iconPosition === 'left' ? statusIcon : null);
  const end = endSlot ?? (iconPosition === 'right' ? statusIcon : null);

  return (
    <div className="relative flex w-full items-center">
      {start && (
        <span
          className={cn(
            'text-text-disabled absolute start-3 flex items-center justify-center',
            !startSlot && 'pointer-events-none'
          )}
        >
          {start}
        </span>
      )}

      <Input
        {...inputProps}
        ref={inputRef}
        data-test-id={testId}
        value={value ?? ''}
        onChange={(event) => onValueChange(event.target.value)}
        className={cn('w-full', start && 'ps-10', end && 'pe-10', className)}
      />

      {end && (
        <span
          className={cn(
            'text-text-disabled absolute end-3 flex items-center justify-center',
            !endSlot && 'pointer-events-none'
          )}
        >
          {end}
        </span>
      )}
    </div>
  );
}
