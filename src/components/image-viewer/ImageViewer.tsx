import { useState } from 'react';
import { Dialog as DialogPrimitive } from 'radix-ui';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/icon';
import { useControllableState } from '@/hooks/useControllableState';
import { cn } from '@/utils';
import { fillLabel, mergeLabels } from '@/utils/labels';
import { downloadImage, isSafeImageSrc, normalizeImages } from './images';
import { defaultImageViewerLabels } from './labels';
import { allImageViewerActions, type ImageViewerAction, type ImageViewerProps } from './types';
import { useImageViewer } from './useImageViewer';
import { ViewerThumbnails } from './ViewerThumbnails';
import { ViewerToolbarButton as ToolbarButton } from './ViewerToolbarButton';

const direction = () => (document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr');
const NAV_BUTTON = 'bg-black/40 text-white hover:bg-white/15 hover:text-white disabled:opacity-40';

// eslint-disable-next-line max-lines-per-function -- the toolbar, stage and navigation are one dialog
export function ImageViewer({
  images,
  open: openProp,
  onOpenChange,
  trigger,
  index: indexProp,
  onIndexChange,
  actions = allImageViewerActions,
  showThumbnails = true,
  loop = false,
  minZoom = 1,
  maxZoom = 8,
  zoomStep = 0.5,
  labels,
  renderActions,
  renderCaption,
  testId = 'image-viewer',
}: ImageViewerProps) {
  const text = mergeLabels(defaultImageViewerLabels, labels);
  const [open, setOpen] = useControllableState(openProp, false, onOpenChange);
  const [index, setIndex] = useControllableState(indexProp, 0, onIndexChange);
  const [content, setContent] = useState<HTMLDivElement | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const list = normalizeImages(images).filter((image) => isSafeImageSrc(image.src));
  const count = list.length;
  const safeIndex = Math.min(index, Math.max(count - 1, 0));
  const current = list[safeIndex];
  const has = (action: ImageViewerAction) => actions.includes(action);

  const viewer = useImageViewer({
    count,
    index: safeIndex,
    onIndexChange: setIndex,
    loop,
    minZoom,
    maxZoom,
    zoomStep,
    direction,
  });

  const toggleFullscreen = async () => {
    if (!content?.requestFullscreen) return;
    if (document.fullscreenElement) await document.exitFullscreen();
    else await content.requestFullscreen();
    setIsFullscreen(Boolean(document.fullscreenElement));
  };

  const { setStage, setContent: setViewerContent } = viewer;
  const isFirst = !loop && safeIndex <= 0;
  const isLast = !loop && safeIndex >= count - 1;
  const atMin = viewer.transform.scale <= minZoom;
  const atMax = viewer.transform.scale >= maxZoom;
  const t = (id: string) => `${testId}-${id}`;
  const state = { image: current, index: safeIndex };

  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      {trigger && <DialogPrimitive.Trigger asChild>{trigger}</DialogPrimitive.Trigger>}

      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay
          data-slot="image-viewer-overlay"
          className="fixed inset-0 z-50 bg-black/90"
        />
        <DialogPrimitive.Content
          ref={(element) => {
            setContent(element);
            setViewerContent(element);
          }}
          data-slot="image-viewer"
          data-test-id={testId}
          className="fixed inset-0 z-50 flex flex-col text-white outline-none"
        >
          <DialogPrimitive.Title className="sr-only">{text.title}</DialogPrimitive.Title>
          <DialogPrimitive.Description className="sr-only">
            {current?.alt ?? current?.caption ?? ''}
          </DialogPrimitive.Description>

          {/* Top bar: counter, actions, close */}
          <div className="flex items-center justify-between gap-2 p-3">
            {count > 1 ? (
              <span className="text-sm tabular-nums" data-test-id={t('counter')} aria-live="polite">
                {fillLabel(text.counter, { current: safeIndex + 1, total: count })}
              </span>
            ) : (
              <span />
            )}

            <div className="flex flex-wrap items-center justify-end gap-1" role="toolbar">
              {has('zoom') && (
                <>
                  <ToolbarButton
                    icon="hugeicons--zoom-out-area"
                    label={text.zoomOut}
                    testId={t('zoom-out')}
                    disabled={atMin}
                    onClick={viewer.zoomOut}
                  />
                  <span
                    className="min-w-12 text-center text-sm tabular-nums"
                    data-test-id={t('zoom-level')}
                  >
                    {viewer.percent}%
                  </span>
                  <ToolbarButton
                    icon="hugeicons--zoom-in-area"
                    label={text.zoomIn}
                    testId={t('zoom-in')}
                    disabled={atMax}
                    onClick={viewer.zoomIn}
                  />
                </>
              )}
              {has('actualSize') && (
                <ToolbarButton
                  icon="hugeicons--search-visual"
                  label={text.actualSize}
                  testId={t('actual-size')}
                  onClick={viewer.toggleActualSize}
                />
              )}
              {has('rotate') && (
                <>
                  <ToolbarButton
                    icon="hugeicons--rotate-left-01"
                    label={text.rotateLeft}
                    testId={t('rotate-left')}
                    onClick={() => viewer.rotate(-90)}
                  />
                  <ToolbarButton
                    icon="hugeicons--rotate-right-01"
                    label={text.rotateRight}
                    testId={t('rotate-right')}
                    onClick={() => viewer.rotate(90)}
                  />
                </>
              )}
              {has('flip') && (
                <>
                  <ToolbarButton
                    icon="hugeicons--flip-horizontal"
                    label={text.flipHorizontal}
                    testId={t('flip-x')}
                    onClick={() => viewer.flip('x')}
                  />
                  <ToolbarButton
                    icon="hugeicons--flip-vertical"
                    label={text.flipVertical}
                    testId={t('flip-y')}
                    onClick={() => viewer.flip('y')}
                  />
                </>
              )}
              {has('reset') && (
                <ToolbarButton
                  icon="hugeicons--refresh"
                  label={text.reset}
                  testId={t('reset')}
                  onClick={viewer.resetAll}
                />
              )}
              {has('fullscreen') && (
                <ToolbarButton
                  icon={isFullscreen ? 'hugeicons--arrow-shrink' : 'hugeicons--maximize-02'}
                  label={isFullscreen ? text.exitFullscreen : text.fullscreen}
                  testId={t('fullscreen')}
                  onClick={toggleFullscreen}
                />
              )}
              {has('download') && current && (
                <ToolbarButton
                  icon="hugeicons--download-02"
                  label={text.download}
                  testId={t('download')}
                  onClick={() => downloadImage(current)}
                />
              )}
              {renderActions?.(state)}
              <DialogPrimitive.Close asChild>
                <ToolbarButton
                  icon="hugeicons--cancel-01"
                  label={text.close}
                  testId={t('close')}
                  onClick={() => undefined}
                />
              </DialogPrimitive.Close>
            </div>
          </div>

          {/* Stage */}
          <div className="relative min-h-0 flex-1">
            <div
              ref={setStage}
              data-slot="image-viewer-stage"
              data-test-id={t('stage')}
              className={cn(
                'absolute inset-0 flex touch-none items-center justify-center overflow-hidden select-none',
                viewer.canPan
                  ? viewer.isDragging
                    ? 'cursor-grabbing'
                    : 'cursor-grab'
                  : 'cursor-zoom-in'
              )}
            >
              {viewer.failed ? (
                <p role="alert" className="text-sm">
                  {text.failed}
                </p>
              ) : (
                current && (
                  <img
                    key={current.src}
                    src={current.src}
                    alt={current.alt ?? ''}
                    draggable={false}
                    data-test-id={t('image')}
                    style={viewer.imageStyle}
                    className={cn(
                      'max-h-full max-w-full object-contain will-change-transform',
                      !viewer.isDragging && 'transition-transform duration-150 ease-out'
                    )}
                    onLoad={(event) => viewer.onLoad(event.currentTarget)}
                    onError={viewer.onError}
                  />
                )
              )}
            </div>

            {count > 1 && (
              <>
                <Button
                  kind="ghost"
                  size="icon-lg"
                  className={cn(
                    NAV_BUTTON,
                    'absolute inset-s-2 top-1/2 -translate-y-1/2 rounded-full'
                  )}
                  disabled={isFirst}
                  aria-label={text.previous}
                  title={text.previous}
                  testId={t('previous')}
                  onClick={() => viewer.go(-1)}
                >
                  <Icon icon="hugeicons--arrow-left-01" className="rtl:rotate-180" />
                </Button>
                <Button
                  kind="ghost"
                  size="icon-lg"
                  className={cn(
                    NAV_BUTTON,
                    'absolute inset-e-2 top-1/2 -translate-y-1/2 rounded-full'
                  )}
                  disabled={isLast}
                  aria-label={text.next}
                  title={text.next}
                  testId={t('next')}
                  onClick={() => viewer.go(1)}
                >
                  <Icon icon="hugeicons--arrow-right-01" className="rtl:rotate-180" />
                </Button>
              </>
            )}
          </div>

          {/* Caption and thumbnails */}
          {(current?.caption || renderCaption || (showThumbnails && count > 1)) && (
            <div className="flex flex-col gap-2 p-3">
              {renderCaption
                ? renderCaption(state)
                : current?.caption && (
                    <p className="text-center text-sm" data-test-id={t('caption')}>
                      {current.caption}
                    </p>
                  )}
              {showThumbnails && count > 1 && (
                <ViewerThumbnails
                  images={list}
                  index={safeIndex}
                  labels={text}
                  testId={testId}
                  onSelect={viewer.goTo}
                />
              )}
            </div>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
