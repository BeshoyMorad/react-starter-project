import { useState, type ComponentProps, type KeyboardEvent, type ReactNode } from 'react';
import { cn } from '@/utils';
import { Icon } from '@/components/icon';
import { inputVariants } from '@/components/ui/input';

export interface TagsInputProps extends Omit<
  ComponentProps<'input'>,
  'value' | 'defaultValue' | 'onChange'
> {
  value: string[];
  onValueChange: (value: string[]) => void;
  /** Typing it ends a tag, like Enter. */
  delimiter?: string;
  /** Allow the same tag twice. */
  duplicate?: boolean;
  /** Renders a tag; defaults to its text and a delete button. */
  renderTag?: (state: { value: string; remove: () => void; active: boolean }) => ReactNode;
  tagClass?: string;
  /** The delete button's label; `{tag}` is the tag. */
  removeLabel?: string;
  testId?: string;
  rootClassName?: string;
}

/**
 * Free-text tags: type and press Enter (or the delimiter) to add one; Backspace in the empty
 * input selects the last tag, and a second Backspace removes it.
 */
export function TagsInput({
  value,
  onValueChange,
  delimiter = ',',
  duplicate = false,
  renderTag,
  tagClass,
  removeLabel = 'Remove {tag}',
  testId,
  className,
  rootClassName,
  disabled,
  placeholder,
  onKeyDown,
  ...inputProps
}: TagsInputProps) {
  const [text, setText] = useState('');
  const [active, setActive] = useState<number | null>(null);

  const add = (raw: string) => {
    const tag = raw.trim();
    if (!tag || (!duplicate && value.includes(tag))) return false;
    onValueChange([...value, tag]);
    return true;
  };
  const remove = (index: number) => {
    onValueChange(value.filter((_, i) => i !== index));
    setActive(null);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    if (event.key === 'Enter' || event.key === delimiter) {
      event.preventDefault();
      if (add(text)) setText('');
    } else if (event.key === 'Backspace' && !text && value.length) {
      event.preventDefault();
      if (active === value.length - 1) remove(active);
      else setActive(value.length - 1);
    } else if (event.key === 'Escape') {
      setActive(null);
    } else {
      setActive(null);
    }
  };

  return (
    <div
      data-slot="tags-input"
      data-test-id={testId}
      data-disabled={disabled ? '' : undefined}
      aria-invalid={inputProps['aria-invalid']}
      className={cn(
        inputVariants(),
        'border-border-disabled focus-within:ring-border-primary focus-within:border-border-primary bg-bg-surface flex min-h-10 w-full flex-wrap items-center gap-1.5 px-2 py-1.5 text-sm focus-within:ring-2 focus-within:outline-none focus:ring-0 focus-visible:ring-0',
        'aria-invalid:border-border-danger aria-invalid:focus-within:ring-danger-300',
        rootClassName
      )}
    >
      {value.map((tag, index) => {
        const isActive = active === index;
        return renderTag ? (
          <span key={`${tag}-${index}`}>
            {renderTag({ value: tag, remove: () => remove(index), active: isActive })}
          </span>
        ) : (
          <span
            key={`${tag}-${index}`}
            data-slot="tags-input-item"
            data-state={isActive ? 'active' : 'inactive'}
            className={cn(
              'bg-bg-default border-border-default text-text-default data-[state=active]:ring-border-primary flex h-7 items-center gap-1 rounded-sm border ps-2 pe-1 text-xs transition-all data-[state=active]:ring-2',
              tagClass
            )}
          >
            <span className="rounded bg-transparent text-xs leading-none font-semibold">{tag}</span>
            {!disabled && (
              <button
                type="button"
                tabIndex={-1}
                aria-label={removeLabel.replace('{tag}', tag)}
                className="text-text-caption flex cursor-pointer rounded bg-transparent transition-colors"
                onClick={() => remove(index)}
              >
                <Icon icon="hugeicons--cancel-01" />
              </button>
            )}
          </span>
        );
      })}

      <input
        {...inputProps}
        disabled={disabled}
        placeholder={placeholder}
        value={text}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={handleKeyDown}
        className={cn(
          'placeholder:text-text-disabled text-text-default min-h-5 flex-1 bg-transparent px-1 text-sm focus:outline-none',
          className
        )}
      />
    </div>
  );
}
