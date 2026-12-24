import { useState } from 'react';
import { Popover } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { inputVariants } from '@/components/ui/input';
import { Icon } from '@/components/icon';
import { cn } from '@/utils';
import { fillLabel, mergeLabels } from '@/utils/labels';
import { EmojiPickerPanel } from './EmojiPickerPanel';
import { defaultEmojiPickerLabels } from './labels';
import type { BaseEmojiPickerProps } from './types';

const HEIGHTS = { small: 'h-8', default: 'h-10', large: 'h-12' } as const;

export function BaseEmojiPicker({
  testId,
  value,
  onValueChange,
  onSelect,
  onBlur,
  placeholder,
  clearable = false,
  disabled = false,
  readOnly = false,
  size = 'default',
  closeOnSelect = true,
  labels,
  className,
  id,
  inputRef,
  'aria-invalid': ariaInvalid,
  'aria-describedby': ariaDescribedBy,
  ...panel
}: BaseEmojiPickerProps) {
  const text = mergeLabels(defaultEmojiPickerLabels, labels);
  const [open, setOpen] = useState(false);
  const locked = disabled || readOnly;

  return (
    <div className={cn('relative w-full', className)}>
      <Popover
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) onBlur?.();
        }}
        align="start"
        className="w-auto p-0"
        trigger={
          <Button
            ref={inputRef}
            id={id}
            type="button"
            kind="ghost"
            aria-invalid={ariaInvalid}
            aria-describedby={ariaDescribedBy}
            aria-label={value ? fillLabel(text.chosen, { emoji: value }) : text.placeholder}
            disabled={locked}
            testId={testId}
            className={cn(
              inputVariants(),
              'aria-invalid:focus:ring-danger-300 inline-flex w-full justify-start px-2 py-2 text-sm hover:bg-transparent',
              HEIGHTS[size],
              clearable && value && !locked && 'pe-9',
              !value && 'text-text-disabled',
              // Read-only shows the value at full strength, unlike disabled.
              readOnly && !disabled && 'disabled:opacity-100'
            )}
          >
            {value ? (
              <span className="text-xl leading-none" aria-hidden="true">
                {value}
              </span>
            ) : (
              <>
                <Icon icon="hugeicons--smile" className="text-text-disabled me-2 size-5" />
                <span>{placeholder ?? text.placeholder}</span>
              </>
            )}
          </Button>
        }
      >
        <EmojiPickerPanel
          {...panel}
          value={value}
          labels={labels}
          testId={`${testId}-panel`}
          onSelect={(selection) => {
            onValueChange(selection.emoji);
            onSelect?.(selection);
            if (closeOnSelect) setOpen(false);
          }}
        />
      </Popover>

      {clearable && value && !locked && (
        <button
          type="button"
          aria-label={text.clear}
          data-test-id={`${testId}-clear`}
          className="text-text-caption hover:text-text-default focus-visible:ring-border-primary absolute inset-e-2 top-1/2 -translate-y-1/2 rounded-sm focus-visible:ring-2 focus-visible:outline-none"
          onClick={() => onValueChange('')}
        >
          <Icon icon="hugeicons--cancel-01" className="size-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
