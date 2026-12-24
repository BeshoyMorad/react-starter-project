import type { MouseEventHandler } from 'react';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/icon';

interface ViewerToolbarButtonProps {
  icon: string;
  label: string;
  testId: string;
  disabled?: boolean;
  onClick: MouseEventHandler<HTMLButtonElement>;
}

/** An icon button of the viewer's toolbar, light on the dark backdrop. */
export function ViewerToolbarButton({
  icon,
  label,
  testId,
  disabled,
  onClick,
}: ViewerToolbarButtonProps) {
  return (
    <Button
      kind="ghost"
      size="icon"
      className="text-white hover:bg-white/15 hover:text-white focus-visible:ring-white/60 disabled:opacity-40"
      disabled={disabled}
      aria-label={label}
      title={label}
      testId={testId}
      onClick={onClick}
    >
      <Icon icon={icon} />
    </Button>
  );
}
