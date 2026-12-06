import type { PointerEvent as ReactPointerEvent } from 'react';

/**
 * Starts a drag on pointer down: calls `onMove` with the pointer position now and on every move
 * until the pointer is released. For the saturation box and the hue slider.
 */
export function startPointerDrag(
  event: ReactPointerEvent<HTMLElement>,
  onMove: (clientX: number, clientY: number) => void
) {
  event.preventDefault();
  const target = event.currentTarget;
  target.setPointerCapture?.(event.pointerId);
  onMove(event.clientX, event.clientY);

  const move = (e: PointerEvent) => onMove(e.clientX, e.clientY);
  const up = (e: PointerEvent) => {
    try {
      target.releasePointerCapture?.(e.pointerId);
    } catch {
      // Pointer capture release safeguard
    }
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    window.removeEventListener('pointercancel', up);
  };
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);
}
