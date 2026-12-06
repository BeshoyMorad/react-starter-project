import type { ComponentProps, ReactNode } from 'react';
import { Popover as PopoverPrimitive } from 'radix-ui';
import { cn } from '@/utils';

export const PopoverRoot = PopoverPrimitive.Root;

export function PopoverTrigger(props: ComponentProps<typeof PopoverPrimitive.Trigger>) {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />;
}

export function PopoverAnchor(props: ComponentProps<typeof PopoverPrimitive.Anchor>) {
  return <PopoverPrimitive.Anchor data-slot="popover-anchor" {...props} />;
}

export interface PopoverContentProps extends ComponentProps<typeof PopoverPrimitive.Content> {
  showArrow?: boolean;
}

export function PopoverContent({
  className,
  align = 'center',
  sideOffset = 4,
  showArrow = true,
  children,
  ...props
}: PopoverContentProps) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        data-slot="popover-content"
        align={align}
        sideOffset={sideOffset}
        className={cn(
          'bg-bg-surface text-text-default z-50 w-72 rounded-xl p-4 shadow-2xl outline-hidden',
          'data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95',
          'data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95',
          'data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2',
          'origin-(--radix-popover-content-transform-origin)',
          className
        )}
        {...props}
      >
        {children}
        {showArrow && (
          <PopoverPrimitive.Arrow
            className="fill-bg-surface shadow-[1px_1px_0_0_rgba(0,0,0,0.05)]"
            width={10}
            height={5}
          />
        )}
      </PopoverPrimitive.Content>
    </PopoverPrimitive.Portal>
  );
}

export interface PopoverProps extends Omit<PopoverContentProps, 'children'> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  modal?: boolean;
  /** The element that opens the popover (rendered as the trigger itself). */
  trigger?: ReactNode;
  children?: ReactNode;
}

/** A ready popover: a trigger and its content. */
export function Popover({
  open,
  defaultOpen,
  onOpenChange,
  modal = false,
  trigger,
  align = 'start',
  showArrow = true,
  children,
  ...contentProps
}: PopoverProps) {
  return (
    <PopoverRoot open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange} modal={modal}>
      {trigger && <PopoverTrigger asChild>{trigger}</PopoverTrigger>}
      <PopoverContent align={align} showArrow={showArrow} {...contentProps}>
        {children}
      </PopoverContent>
    </PopoverRoot>
  );
}
