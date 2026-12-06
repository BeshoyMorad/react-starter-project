import type { ReactElement, ReactNode } from 'react';
import { Tooltip as TooltipRoot, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

export interface TooltipProps {
  /** The element the tooltip describes. It is the trigger itself, not wrapped in a button. */
  trigger: ReactElement;
  /** The tooltip text. */
  children: ReactNode;
}

export function Tooltip({ trigger, children }: TooltipProps) {
  return (
    <TooltipRoot>
      <TooltipTrigger asChild>{trigger}</TooltipTrigger>
      <TooltipContent>{children}</TooltipContent>
    </TooltipRoot>
  );
}
