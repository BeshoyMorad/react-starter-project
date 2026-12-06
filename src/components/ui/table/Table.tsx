import type { ComponentProps, CSSProperties, ReactNode, Ref } from 'react';
import { cn } from '@/utils';

export interface TableProps extends ComponentProps<'table'> {
  containerClass?: string;
  containerStyle?: CSSProperties;
  /** The scrolling container (for infinite scroll and virtual lists). */
  containerRef?: Ref<HTMLDivElement>;
  /** Rendered below the table, inside the container. */
  footer?: ReactNode;
}

export function Table({
  className,
  containerClass,
  containerStyle,
  containerRef,
  footer,
  ...props
}: TableProps) {
  return (
    <div
      ref={containerRef}
      data-slot="table-container"
      style={containerStyle}
      className={cn('bg-bg-surface relative w-full overflow-auto rounded-md', containerClass)}
    >
      <div data-slot="table-wrapper" className="hide-scrollbar w-full overflow-x-auto">
        <table
          data-slot="table"
          className={cn('w-full caption-bottom text-sm', className)}
          {...props}
        />
      </div>
      {footer}
    </div>
  );
}

export function TableHeader({ className, ...props }: ComponentProps<'thead'>) {
  return <thead data-slot="table-header" className={cn('[&_tr]:border-b', className)} {...props} />;
}

export function TableBody({ className, ...props }: ComponentProps<'tbody'>) {
  return (
    <tbody
      data-slot="table-body"
      className={cn('[&_tr:last-child]:border-0', className)}
      {...props}
    />
  );
}

export function TableFooter({ className, ...props }: ComponentProps<'tfoot'>) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn('bg-bg-default/50 border-t font-medium [&>tr]:last:border-b-0', className)}
      {...props}
    />
  );
}

export function TableRow({ className, ...props }: ComponentProps<'tr'>) {
  return (
    <tr
      data-slot="table-row"
      className={cn('border-border-disabled border-b transition-colors', className)}
      {...props}
    />
  );
}

export function TableHead({ className, ...props }: ComponentProps<'th'>) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        'text-text-placeholder px-2 py-3 text-start align-middle text-sm font-normal whitespace-nowrap has-[[role=checkbox]]:pe-0 *:[[role=checkbox]]:translate-y-0.5',
        className
      )}
      {...props}
    />
  );
}

export function TableCell({ className, ...props }: ComponentProps<'td'>) {
  return (
    <td
      data-slot="table-cell"
      className={cn(
        'text-text-default px-2 py-3 align-middle text-sm whitespace-nowrap has-[[role=checkbox]]:pe-0 *:[[role=checkbox]]:translate-y-0.5',
        className
      )}
      {...props}
    />
  );
}

export function TableCaption({ className, ...props }: ComponentProps<'caption'>) {
  return (
    <caption
      data-slot="table-caption"
      className={cn('text-text-caption mt-4 text-sm', className)}
      {...props}
    />
  );
}

export interface TableEmptyProps extends ComponentProps<'td'> {
  /** How many columns the message spans: the table's column count. */
  colSpan?: number;
}

export function TableEmpty({ className, colSpan = 1, children, ...props }: TableEmptyProps) {
  return (
    <TableRow>
      <TableCell
        colSpan={colSpan}
        className={cn('text-text-default p-4 align-middle text-sm whitespace-nowrap', className)}
        {...props}
      >
        <div className="flex items-center justify-center py-10">{children}</div>
      </TableCell>
    </TableRow>
  );
}
