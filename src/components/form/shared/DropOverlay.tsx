import { Icon } from '@/components/icon';
import { cn } from '@/utils';
import { dropzoneVariants, type DropzoneState } from './dropzoneStyles';

interface DropOverlayProps {
  state: DropzoneState;
  dropHere: string;
  dropRejected: string;
  /** Icon only, for a zone too small for the text (an avatar). */
  compact?: boolean;
  /** Radius of the zone, so the overlay follows its corners. */
  roundedClass?: string;
}

/** Drawn over an upload zone while files are dragged onto it. */
export function DropOverlay({
  state,
  dropHere,
  dropRejected,
  compact,
  roundedClass = 'rounded-lg',
}: DropOverlayProps) {
  if (state === 'idle') return null;
  return (
    <div
      data-slot="drop-overlay"
      data-state={state}
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-0 z-20 flex items-center justify-center gap-2 border-2 border-dashed text-sm font-medium backdrop-blur-[1px]',
        dropzoneVariants({ state }),
        roundedClass
      )}
    >
      <Icon
        icon={state === 'reject' ? 'hugeicons--cancel-circle' : 'hugeicons--upload-01'}
        className="size-5 shrink-0"
      />
      {!compact && <span className="truncate">{state === 'reject' ? dropRejected : dropHere}</span>}
    </div>
  );
}
