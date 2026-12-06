import { REGEXP_ONLY_DIGITS } from 'input-otp';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';
import type { BaseInputOtpProps } from './types';

export function BaseInputOtp({
  testId,
  value,
  onValueChange,
  onBlur,
  length = 6,
  integerOnly = false,
  disabled = false,
  id,
  name,
  inputRef,
  'aria-invalid': ariaInvalid,
  'aria-describedby': ariaDescribedBy,
}: BaseInputOtpProps) {
  return (
    <InputOTP
      ref={inputRef}
      id={id}
      name={name}
      value={value}
      onChange={(next) => onValueChange(integerOnly ? next.replace(/\D/g, '') : next)}
      onBlur={onBlur}
      aria-describedby={ariaDescribedBy}
      disabled={disabled}
      inputMode={integerOnly ? 'numeric' : 'text'}
      maxLength={length}
      pattern={integerOnly ? REGEXP_ONLY_DIGITS : undefined}
      data-test-id={testId}
    >
      <InputOTPGroup>
        {Array.from({ length }, (_, index) => (
          <InputOTPSlot key={index} index={index} aria-invalid={ariaInvalid} />
        ))}
      </InputOTPGroup>
    </InputOTP>
  );
}
