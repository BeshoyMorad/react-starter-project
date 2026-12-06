import { useCallback, useEffect, useRef, useState } from 'react';

// Custom high-contrast eyedropper pen cursor with hotspot at the dropper tip (x: 2, y: 22)
export const EYEDROPPER_PEN_CURSOR = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none'%3E%3Cpath d='M14.5 3.5a2.121 2.121 0 0 1 3 3L16 8l-3-3 1.5-1.5z' fill='%230f172a' stroke='%23ffffff' stroke-width='1.5'/%3E%3Cpath d='M13 5L4 14l-2 7 7-2 9-9-5-5z' fill='%231e293b' stroke='%23ffffff' stroke-width='1.5'/%3E%3Cpath d='M2 21l3-3' stroke='%2306b6d4' stroke-width='2.5' stroke-linecap='round'/%3E%3Ccircle cx='18' cy='6' r='1.5' fill='%2338bdf8'/%3E%3C/svg%3E") 2 22, crosshair`;

let canvasCtx: CanvasRenderingContext2D | null = null;

function getCanvasContext(): CanvasRenderingContext2D | null {
  if (!canvasCtx && typeof document !== 'undefined') {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    canvasCtx = canvas.getContext('2d', { willReadFrequently: true });
  }
  return canvasCtx;
}

function cssColorToHex(color: string): string | null {
  if (!color || color === 'transparent' || color === 'rgba(0, 0, 0, 0)') {
    return null;
  }
  const ctx = getCanvasContext();
  if (!ctx) return null;

  try {
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 1, 1);
    const [r = 0, g = 0, b = 0, a = 0] = ctx.getImageData(0, 0, 1, 1).data;
    if (a === 0) return null;
    return `#${[r, g, b].map((n) => n.toString(16).padStart(2, '0')).join('')}`.toLowerCase();
  } catch {
    return null;
  }
}

function sampleColorAt(x: number, y: number): string {
  if (typeof document === 'undefined') return '#000000';

  const elements = document.elementsFromPoint(x, y);
  for (const el of elements) {
    if (!(el instanceof HTMLElement || el instanceof SVGElement)) continue;
    if (el.getAttribute('data-eyedropper-ignore') !== null) continue;

    const style = window.getComputedStyle(el);
    const bgHex = cssColorToHex(style.backgroundColor);
    if (bgHex) return bgHex;

    if (el instanceof SVGElement) {
      const fillHex = cssColorToHex(style.fill);
      if (fillHex) return fillHex;
      const strokeHex = cssColorToHex(style.stroke);
      if (strokeHex) return strokeHex;
    }

    const hasText = Array.from(el.childNodes).some(
      (node) => node.nodeType === Node.TEXT_NODE && (node.textContent || '').trim().length > 0
    );
    if (hasText) {
      const textHex = cssColorToHex(style.color);
      if (textHex) return textHex;
    }
  }

  return '#ffffff';
}

/**
 * A page-only eye dropper for browsers without the EyeDropper API: it samples the colour under
 * the pointer from the page's own elements. `start(callback)` begins; a click picks, Esc cancels.
 */
export function useInPageEyeDropper() {
  const [state, setState] = useState({ isActive: false, x: 0, y: 0, hex: '#000000' });
  const stopRef = useRef<() => void>(() => {});

  const start = useCallback((callback: (hex: string) => void) => {
    if (typeof window === 'undefined') return;
    let current = '#000000';

    const onPointerMove = (e: PointerEvent) => {
      current = sampleColorAt(e.clientX, e.clientY);
      setState({ isActive: true, x: e.clientX, y: e.clientY, hex: current });
    };
    const onPointerDown = (e: PointerEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const selected = current;
      stop();
      callback(selected);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        stop();
      }
    };
    const onContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      stop();
    };

    function stop() {
      setState((previous) => ({ ...previous, isActive: false }));
      window.removeEventListener('pointermove', onPointerMove, { capture: true });
      window.removeEventListener('pointerdown', onPointerDown, { capture: true });
      window.removeEventListener('keydown', onKeyDown, { capture: true });
      window.removeEventListener('contextmenu', onContextMenu, { capture: true });
    }

    stopRef.current();
    stopRef.current = stop;
    setState({ isActive: true, x: window.innerWidth / 2, y: window.innerHeight / 2, hex: current });
    window.addEventListener('pointermove', onPointerMove, { capture: true, passive: true });
    window.addEventListener('pointerdown', onPointerDown, { capture: true });
    window.addEventListener('keydown', onKeyDown, { capture: true });
    window.addEventListener('contextmenu', onContextMenu, { capture: true });
  }, []);

  useEffect(() => () => stopRef.current(), []);

  return { ...state, start, stop: () => stopRef.current() };
}
