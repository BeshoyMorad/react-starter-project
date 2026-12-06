import { cn } from '@/utils';
import { Icon } from '@/components/icon';
import { Button } from '@/components/ui/button';
import type { ImageUploadLayoutProps } from './types';

export function ImageUploadHorizontal({
  previewUrl,
  hasMedia,
  disabled,
  invalid,
  displayHint,
  testId,
  labels,
  onTrigger,
  onClear,
}: ImageUploadLayoutProps) {
  return (
    <div className="group relative flex items-center gap-4">
      <div className="relative size-24 shrink-0">
        <div
          className={cn(
            'relative flex size-full items-center justify-center overflow-hidden rounded-full border-[1.5px] transition-all duration-300',
            hasMedia
              ? 'bg-bg-surface'
              : 'hover:bg-bg-hovered cursor-pointer border-dashed bg-transparent',
            invalid
              ? 'border-border-danger'
              : hasMedia
                ? 'border-border-default'
                : 'border-border-default hover:border-border-primary',
            disabled && 'pointer-events-none cursor-not-allowed opacity-50'
          )}
          onClick={onTrigger}
        >
          {hasMedia ? (
            <>
              <img
                src={previewUrl ?? ''}
                alt={labels.preview}
                className="size-full object-cover select-none"
              />
              <div className="absolute inset-0 flex cursor-pointer items-center justify-center bg-black/40 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <Icon icon="hugeicons--pencil-edit-02" className="size-5 text-white" />
              </div>
            </>
          ) : (
            <Icon icon="hugeicons--image-add-01" className="text-text-disabled size-8" />
          )}
        </div>

        {hasMedia && (
          <button
            type="button"
            aria-label={labels.remove}
            data-test-id={`${testId}-remove`}
            className="absolute -end-1 -top-1 z-10 flex size-6 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white transition-all duration-200 hover:scale-105 hover:bg-black/80"
            onClick={onClear}
          >
            <Icon icon="hugeicons--cancel-01" className="size-4" />
          </button>
        )}
      </div>

      <div className="flex flex-col items-start gap-1.5">
        <Button
          type="button"
          variant="ghost"
          disabled={disabled}
          icon="hugeicons--upload-01"
          iconSize="sm"
          size="sm"
          testId={`${testId}-upload-btn`}
          className="cursor-pointer font-semibold"
          onClick={onTrigger}
        >
          {labels.upload}
        </Button>
        {displayHint && <span className="text-text-caption text-xs">{displayHint}</span>}
      </div>
    </div>
  );
}
