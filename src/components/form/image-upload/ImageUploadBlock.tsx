import { cn } from '@/utils';
import { Icon } from '@/components/icon';
import type { ImageUploadLayoutProps } from './types';

interface ImageUploadBlockProps extends ImageUploadLayoutProps {
  placeholder?: string;
  sizePreset: 'logo' | 'smallLogo' | 'avatar';
  sizeClass: string;
}

export function ImageUploadBlock({
  previewUrl,
  hasMedia,
  disabled,
  invalid,
  testId,
  labels,
  placeholder,
  sizePreset,
  sizeClass,
  onTrigger,
  onClear,
}: ImageUploadBlockProps) {
  return (
    <div className={cn('group relative', sizeClass)}>
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        className={cn(
          'relative flex size-full items-center justify-center overflow-hidden border-[1.5px] transition-all duration-300',
          sizePreset === 'avatar' ? 'rounded-full' : 'rounded-lg',
          hasMedia
            ? 'bg-bg-surface'
            : 'bg-bg-surface hover:bg-bg-hovered cursor-pointer border-dashed',
          invalid
            ? 'border-border-danger'
            : hasMedia
              ? 'border-border-disabled'
              : 'border-border-disabled hover:border-border-primary',
          disabled && 'pointer-events-none cursor-not-allowed opacity-50'
        )}
        onClick={onTrigger}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            onTrigger();
          }
        }}
      >
        {hasMedia ? (
          <>
            <img
              src={previewUrl ?? ''}
              alt={labels.preview}
              className="size-full object-cover select-none"
            />
            <div className="absolute inset-0 flex cursor-pointer items-center justify-center bg-black/40 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
              <div className="flex flex-col items-center gap-1 text-xs font-semibold text-white">
                <Icon icon="hugeicons--pencil-edit-02" className="size-5" />
                <span>{labels.change}</span>
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center p-4 text-center select-none">
            <Icon icon="hugeicons--image-upload" className="text-text-disabled mb-2 size-6" />
            <span className="text-text-default text-xs font-medium">{placeholder}</span>
          </div>
        )}
      </div>

      {hasMedia && (
        <button
          type="button"
          aria-label={labels.remove}
          data-test-id={`${testId}-remove`}
          className={cn(
            'absolute z-10 flex size-6 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white transition-all duration-200 hover:scale-105 hover:bg-black/80',
            sizePreset === 'avatar' ? '-end-1 -top-1' : 'end-1.5 top-1.5'
          )}
          onClick={onClear}
        >
          <Icon icon="hugeicons--cancel-01" className="size-4" />
        </button>
      )}
    </div>
  );
}
