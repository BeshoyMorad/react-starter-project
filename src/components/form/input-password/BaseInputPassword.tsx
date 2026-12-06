import { useState } from 'react';
import { BaseInputText } from '@/components/form/input-text/BaseInputText';
import { Icon } from '@/components/icon';
import type { BaseInputPasswordProps } from './types';

export function BaseInputPassword({
  testId,
  showLabel = 'Show password',
  hideLabel = 'Hide password',
  ...props
}: BaseInputPasswordProps) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <BaseInputText
      {...props}
      testId={testId}
      type={showPassword ? 'text' : 'password'}
      endSlot={
        <button
          type="button"
          className="text-text-disabled hover:text-text-default flex cursor-pointer items-center justify-center focus:outline-none"
          aria-label={showPassword ? hideLabel : showLabel}
          aria-pressed={showPassword}
          data-test-id={`${testId}-toggle`}
          onClick={() => setShowPassword((shown) => !shown)}
        >
          <Icon
            icon={showPassword ? 'hugeicons--view' : 'hugeicons--view-off-slash'}
            className="size-5"
          />
        </button>
      }
    />
  );
}
