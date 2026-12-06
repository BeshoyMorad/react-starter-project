import type { ReactNode } from 'react';
import { Popover } from '@/components/ui/popover';
import { ColorPopoverContent, type ColorPaletteActions } from './ColorPopoverContent';
import type { ColorPaletteProps } from './colorFieldState';

interface ColorPalettePopoverProps extends ColorPaletteProps, ColorPaletteActions {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trigger: ReactNode;
}

export function ColorPalettePopover({
  open,
  onOpenChange,
  trigger,
  ...content
}: ColorPalettePopoverProps) {
  return (
    <Popover
      open={open}
      onOpenChange={onOpenChange}
      align="start"
      className="w-64 p-3"
      trigger={trigger}
    >
      <ColorPopoverContent {...content} />
    </Popover>
  );
}
