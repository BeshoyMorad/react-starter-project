import { useEffect, useRef } from 'react';
import {
  clampPan,
  distance,
  midpoint,
  wheelFactor,
  type Point,
  type Size,
  type ViewerTransform,
} from './viewerMath';

const SWIPE_DISTANCE = 60;
const DOUBLE_CLICK_SCALE = 2.5;

interface GestureOptions {
  stage: HTMLElement | null;
  content: HTMLElement | null;
  transform: ViewerTransform;
  natural: Size;
  stageSize: Size;
  count: number;
  direction: () => 'ltr' | 'rtl';
  setTransform: (transform: ViewerTransform) => void;
  setIsDragging: (dragging: boolean) => void;
  setScale: (scale: number, anchor?: Point) => void;
  zoomBy: (factor: number, anchor?: Point) => void;
  zoomIn: () => void;
  zoomOut: () => void;
  fit: () => void;
  rotate: (delta: 90 | -90) => void;
  go: (delta: number) => void;
  goTo: (index: number) => void;
}

/**
 * Wheel, drag, pinch, swipe, double click and key shortcuts of the image viewer.
 *
 * The listeners are native: React's `wheel` is passive (it cannot stop the page from scrolling),
 * and one subscription that always calls the latest handlers keeps a drag from re-subscribing.
 */
// eslint-disable-next-line max-lines-per-function -- one hook holds the gestures that change the transform
export function useViewerGestures(options: GestureOptions) {
  const { stage, content, transform, natural, stageSize, count, direction } = options;
  const canPan = transform.scale > 1;
  // The gesture in progress: written by the listeners, never read to draw anything.
  const gestureRef = useRef({
    pointers: new Map<number, Point>(),
    pan: null as { start: Point; from: ViewerTransform } | null,
    pinch: null as { distance: number; scale: number } | null,
  });

  /** A client point relative to the centre of the stage. */
  const fromCentre = (point: Point): Point => {
    const rect = stage?.getBoundingClientRect();
    if (!rect) return point;
    return { x: point.x - (rect.left + rect.width / 2), y: point.y - (rect.top + rect.height / 2) };
  };

  const onWheel = (event: WheelEvent) => {
    event.preventDefault();
    options.zoomBy(wheelFactor(event.deltaY), fromCentre({ x: event.clientX, y: event.clientY }));
  };

  const onPointerDown = (event: globalThis.PointerEvent) => {
    const gesture = gestureRef.current;
    gesture.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    (event.currentTarget as HTMLElement | null)?.setPointerCapture?.(event.pointerId);
    if (gesture.pointers.size === 1) {
      gesture.pan = { start: { x: event.clientX, y: event.clientY }, from: transform };
      options.setIsDragging(true);
    } else if (gesture.pointers.size === 2) {
      const [a, b] = [...gesture.pointers.values()] as [Point, Point];
      gesture.pinch = { distance: distance(a, b) || 1, scale: transform.scale };
      gesture.pan = null;
    }
  };

  const onPointerMove = (event: globalThis.PointerEvent) => {
    const gesture = gestureRef.current;
    if (!gesture.pointers.has(event.pointerId)) return;
    gesture.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (gesture.pointers.size === 2 && gesture.pinch) {
      const [a, b] = [...gesture.pointers.values()] as [Point, Point];
      options.setScale(
        gesture.pinch.scale * (distance(a, b) / gesture.pinch.distance),
        fromCentre(midpoint(a, b))
      );
      return;
    }
    const start = gesture.pan;
    if (start && canPan) {
      const dx = event.clientX - start.start.x;
      const dy = event.clientY - start.start.y;
      options.setTransform(
        clampPan(natural, stageSize, { ...start.from, x: start.from.x + dx, y: start.from.y + dy })
      );
    }
  };

  const onPointerUp = (event: globalThis.PointerEvent) => {
    const gesture = gestureRef.current;
    const wasSingle = gesture.pointers.size === 1;
    gesture.pointers.delete(event.pointerId);
    if (gesture.pointers.size < 2) gesture.pinch = null;
    const start = gesture.pan;
    // A swipe on a fitted picture changes the image.
    if (wasSingle && start && !canPan && count > 1) {
      const dx = event.clientX - start.start.x;
      const dy = event.clientY - start.start.y;
      if (Math.abs(dx) > SWIPE_DISTANCE && Math.abs(dx) > Math.abs(dy) * 2) {
        const forward = direction() === 'rtl' ? dx > 0 : dx < 0;
        options.go(forward ? 1 : -1);
      }
    }
    if (gesture.pointers.size === 0) {
      gesture.pan = null;
      options.setIsDragging(false);
    } else if (gesture.pointers.size === 1) {
      const [rest] = [...gesture.pointers.values()] as [Point];
      gesture.pan = { start: rest, from: transform };
    }
  };

  const onDoubleClick = (event: MouseEvent) => {
    if (transform.scale > 1) options.fit();
    else options.setScale(DOUBLE_CLICK_SCALE, fromCentre({ x: event.clientX, y: event.clientY }));
  };

  // ── Keyboard ──────────────────────────────────────────────────────────────
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const rtl = direction() === 'rtl';
    const handlers: Record<string, () => void> = {
      '+': options.zoomIn,
      '=': options.zoomIn,
      '-': options.zoomOut,
      '0': options.fit,
      r: () => options.rotate(90),
      R: () => options.rotate(-90),
      ArrowRight: () => options.go(rtl ? -1 : 1),
      ArrowLeft: () => options.go(rtl ? 1 : -1),
      Home: () => options.goTo(0),
      End: () => options.goTo(count - 1),
    };
    const handler = handlers[event.key];
    if (!handler) return;
    event.preventDefault();
    handler();
  };

  // The listeners are native: React's `wheel` is passive (it cannot stop the page from scrolling)
  // and one subscription that always calls the latest handlers keeps a drag from re-subscribing.
  const latest = useRef({
    onWheel,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onDoubleClick,
    onKeyDown,
  });
  useEffect(() => {
    latest.current = {
      onWheel,
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onDoubleClick,
      onKeyDown,
    };
  });
  useEffect(() => {
    if (!stage) return;
    const call =
      <K extends keyof typeof latest.current>(name: K) =>
      (event: never) =>
        (latest.current[name] as (event: never) => void)(event);
    const listeners: [string, (event: never) => void, AddEventListenerOptions?][] = [
      ['wheel', call('onWheel'), { passive: false }],
      ['pointerdown', call('onPointerDown')],
      ['pointermove', call('onPointerMove')],
      ['pointerup', call('onPointerUp')],
      ['pointercancel', call('onPointerUp')],
      ['dblclick', call('onDoubleClick')],
    ];
    for (const [type, handler, options] of listeners) {
      stage.addEventListener(type, handler as EventListener, options);
    }
    return () => {
      for (const [type, handler] of listeners)
        stage.removeEventListener(type, handler as EventListener);
    };
  }, [stage]);
  useEffect(() => {
    if (!content) return;
    const handler = (event: KeyboardEvent) => latest.current.onKeyDown(event);
    content.addEventListener('keydown', handler);
    return () => content.removeEventListener('keydown', handler);
  }, [content]);
}
