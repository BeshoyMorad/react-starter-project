import type { ComponentProps, ReactNode } from 'react';
import { Accordion as AccordionPrimitive } from 'radix-ui';
import { cn } from '@/utils';
import { Icon } from '@/components/icon';

export function Accordion({ className, ...props }: ComponentProps<typeof AccordionPrimitive.Root>) {
  return (
    <AccordionPrimitive.Root
      data-slot="accordion"
      className={cn('flex flex-col gap-6', className)}
      {...props}
    />
  );
}

export function AccordionItem(props: ComponentProps<typeof AccordionPrimitive.Item>) {
  return <AccordionPrimitive.Item data-slot="accordion-item" {...props} />;
}

export interface AccordionTriggerProps extends ComponentProps<typeof AccordionPrimitive.Trigger> {
  /** Replaces the chevron. */
  icon?: ReactNode;
}

export function AccordionTrigger({ className, children, icon, ...props }: AccordionTriggerProps) {
  return (
    <AccordionPrimitive.Header className="bg-bg-surface border-border-default font-heading text-text-default flex rounded-xl border border-b data-[state=open]:rounded-b-none data-[state=open]:border-b-0">
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={cn(
          'focus-visible:border-border-ring focus-visible:ring-border-ring/50 flex flex-1 cursor-pointer items-center justify-between gap-3 rounded-xl p-6 text-start text-xl font-semibold transition-all outline-none hover:underline focus-visible:ring-3 disabled:pointer-events-none disabled:opacity-50 [&[data-state=open]>span:last-child]:rotate-180',
          className
        )}
        {...props}
      >
        {children}
        {icon ?? (
          <Icon icon="hugeicons--arrow-down-01" size="xl" className="transition-transform" />
        )}
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  );
}

export function AccordionContent({
  className,
  children,
  ...props
}: ComponentProps<typeof AccordionPrimitive.Content>) {
  return (
    <AccordionPrimitive.Content
      data-slot="accordion-content"
      className="data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down border-border-default overflow-hidden rounded-b-xl border border-t-0 text-sm data-[state=closed]:border-b-0"
      {...props}
    >
      <div className={cn('bg-bg-surface p-6', className)}>{children}</div>
    </AccordionPrimitive.Content>
  );
}
