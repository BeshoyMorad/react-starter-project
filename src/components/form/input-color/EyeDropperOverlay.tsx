import { createPortal } from 'react-dom';
import { EYEDROPPER_PEN_CURSOR } from './useInPageEyeDropper';

interface EyeDropperOverlayProps {
  x: number;
  y: number;
  hex: string;
  hint: string;
}

/** The loupe that follows the pointer while the in-page eye dropper is active. */
export function EyeDropperOverlay({ x, y, hex, hint }: EyeDropperOverlayProps) {
  return createPortal(
    <div
      data-eyedropper-ignore
      className="fixed inset-0 z-99999 select-none"
      style={{ cursor: EYEDROPPER_PEN_CURSOR }}
    >
      <div
        data-eyedropper-ignore
        className="pointer-events-none fixed flex items-center gap-2.5 rounded-full border border-white/30 bg-neutral-900/90 py-1.5 ps-2 pe-3.5 shadow-2xl backdrop-blur-md transition-transform duration-75"
        style={{ left: `${x + 16}px`, top: `${y - 36}px` }}
      >
        <span
          className="size-6 shrink-0 rounded-full border-2 border-white shadow-sm ring-1 ring-black/20"
          style={{ backgroundColor: hex }}
        />
        <div className="flex flex-col">
          <span className="font-mono text-xs font-semibold tracking-wider text-white">{hex}</span>
          <span className="text-[10px] text-neutral-300">{hint}</span>
        </div>
      </div>
    </div>,
    document.body
  );
}
