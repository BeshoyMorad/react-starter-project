import { cn } from '@/utils';
import { NumberField } from '@/components/ui/number-field';
import { Icon } from '@/components/icon';
import type { BaseInputNumberProps } from './types';

export function BaseInputNumber({
  testId,
  icon,
  iconPosition = 'left',
  loading = false,
  hideSteppers = false,
  inputRef,
  locale,
  className,
  ...props
}: BaseInputNumberProps) {
  const statusIcon = loading ? (
    <Icon
      icon="hugeicons--loading-03"
      className="size-5 animate-spin duration-500"
      testId={`${testId}-loading`}
    />
  ) : icon ? (
    <Icon icon={icon} className="size-5" testId={`${testId}-icon`} />
  ) : null;
  const hasLeftIcon = Boolean(statusIcon) && iconPosition === 'left';
  const hasRightIcon = Boolean(statusIcon) && iconPosition === 'right';
  const steppers = !hideSteppers;

  const iconClass =
    'pointer-events-none absolute top-1/2 -translate-y-1/2 flex items-center justify-center text-text-disabled';

  return (
    <NumberField
      {...props}
      ref={inputRef}
      testId={testId}
      locale={locale}
      hideSteppers={hideSteppers}
      rootClassName="w-full"
      className={cn(
        {
          'ps-16': steppers && hasLeftIcon,
          'ps-10': steppers !== hasLeftIcon,
          'pe-16': steppers && hasRightIcon,
          'pe-10': steppers !== hasRightIcon,
        },
        className
      )}
      adornments={
        <>
          {hasLeftIcon && (
            <span className={cn(iconClass, steppers ? 'start-10' : 'start-3')}>{statusIcon}</span>
          )}
          {hasRightIcon && (
            <span className={cn(iconClass, steppers ? 'end-10' : 'end-3')}>{statusIcon}</span>
          )}
        </>
      }
    />
  );
}
