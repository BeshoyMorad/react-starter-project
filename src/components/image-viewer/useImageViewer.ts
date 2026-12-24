import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  actualSizeScale,
  clampPan,
  fittedSize,
  initialTransform,
  isSideways,
  normalizeRotation,
  stepIndex,
  zoomTo,
  type Point,
  type Size,
  type ViewerTransform,
} from './viewerMath';
import { useViewerGestures } from './useViewerGestures';

export interface ImageViewerOptions {
  count: number;
  index: number;
  onIndexChange: (index: number) => void;
  loop: boolean;
  minZoom: number;
  maxZoom: number;
  zoomStep: number;
  /** `ltr` or `rtl`: swaps the arrow keys and the swipe direction. */
  direction: () => 'ltr' | 'rtl';
}

const NO_SIZE: Size = { width: 0, height: 0 };

/** The size of an element, kept up to date while it is mounted. */
function useElementSize(element: HTMLElement | null): Size {
  const [size, setSize] = useState<Size>(NO_SIZE);
  useEffect(() => {
    if (!element) return;
    const read = () => setSize({ width: element.clientWidth, height: element.clientHeight });
    read();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(read);
    observer.observe(element);
    return () => observer.disconnect();
  }, [element]);
  return size;
}

/**
 * The state and gestures of the image viewer: zoom (buttons, wheel, double click, pinch), pan,
 * rotate, flip, swipe and keys. The picture is fitted inside `stage` at scale 1.
 */
// eslint-disable-next-line max-lines-per-function -- one hook holds the transform and every gesture that changes it
export function useImageViewer(options: ImageViewerOptions) {
  const { count, index, onIndexChange, loop, minZoom, maxZoom, zoomStep, direction } = options;
  const [stage, setStage] = useState<HTMLElement | null>(null);
  const [content, setContent] = useState<HTMLElement | null>(null);
  const stageSize = useElementSize(stage);
  const [natural, setNatural] = useState<Size>(NO_SIZE);
  const [stored, setTransform] = useState<ViewerTransform>(initialTransform);
  const [isDragging, setIsDragging] = useState(false);
  const [failed, setFailed] = useState(false);

  // Fitted sizes depend on the stage, so the pan is kept inside it as the window changes.
  const transform = clampPan(natural, stageSize, stored);

  // A new picture starts fitted and unrotated, and its size is unknown until it loads.
  const [shownIndex, setShownIndex] = useState(index);
  if (shownIndex !== index) {
    setShownIndex(index);
    setTransform(initialTransform);
    setNatural(NO_SIZE);
    setFailed(false);
  }

  const limits = useMemo(() => ({ min: minZoom, max: maxZoom }), [minZoom, maxZoom]);
  const geometry = useMemo(() => ({ natural, stage: stageSize }), [natural, stageSize]);
  const canPan = transform.scale > 1;
  const percent = Math.round(transform.scale * 100);

  // The image box before rotation: a sideways picture is laid out turned back.
  const fitted = fittedSize(natural, stageSize, transform.rotate);
  const box: Size | null = !fitted.width
    ? null
    : isSideways(transform.rotate)
      ? { width: fitted.height, height: fitted.width }
      : fitted;
  const imageStyle = {
    width: box ? `${box.width}px` : undefined,
    height: box ? `${box.height}px` : undefined,
    transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale}) rotate(${transform.rotate}deg) scale(${transform.flipX ? -1 : 1}, ${transform.flipY ? -1 : 1})`,
  };

  const setScale = useCallback(
    (scale: number | ((current: number) => number), anchor?: Point) =>
      setTransform((t) =>
        zoomTo(t, typeof scale === 'function' ? scale(t.scale) : scale, limits, geometry, anchor)
      ),
    [limits, geometry]
  );
  const zoomBy = useCallback(
    (factor: number, anchor?: Point) => setScale((s) => s * factor, anchor),
    [setScale]
  );
  const zoomIn = () => setScale((s) => s + zoomStep);
  const zoomOut = () => setScale((s) => s - zoomStep);
  const fit = () => setScale(1);
  const resetAll = () => setTransform(initialTransform);
  const toggleActualSize = () => {
    const actual = actualSizeScale(natural, stageSize, transform.rotate);
    // Already at actual size (or the picture is smaller than the stage): back to fitted.
    if (Math.abs(transform.scale - actual) < 0.01 || actual <= 1) fit();
    else setScale(actual);
  };

  const rotate = (delta: 90 | -90) =>
    // A turn changes the fitted size, so the pan is reset instead of kept out of bounds.
    setTransform((t) => ({
      ...initialTransform,
      flipX: t.flipX,
      flipY: t.flipY,
      rotate: normalizeRotation(t.rotate + delta),
    }));
  const flip = (axis: 'x' | 'y') =>
    setTransform((t) => {
      // Flipping after a quarter turn mirrors the other screen axis.
      const onX = (axis === 'x') !== isSideways(t.rotate);
      return onX ? { ...t, flipX: !t.flipX } : { ...t, flipY: !t.flipY };
    });

  const go = (delta: number) => onIndexChange(stepIndex(index, delta, count, loop));
  const goTo = (target: number) => onIndexChange(stepIndex(target, 0, count, false));

  useViewerGestures({
    stage,
    content,
    transform,
    natural,
    stageSize,
    count,
    direction,
    setTransform,
    setIsDragging,
    setScale,
    zoomBy,
    zoomIn,
    zoomOut,
    fit,
    rotate,
    go,
    goTo,
  });

  const onLoad = (element: HTMLImageElement) => {
    setNatural({ width: element.naturalWidth, height: element.naturalHeight });
    setFailed(false);
  };

  return {
    setStage,
    setContent,
    transform,
    imageStyle,
    percent,
    canPan,
    isDragging,
    failed,
    zoomIn,
    zoomOut,
    fit,
    toggleActualSize,
    rotate,
    flip,
    resetAll,
    go,
    goTo,
    onLoad,
    onError: () => setFailed(true),
  };
}
