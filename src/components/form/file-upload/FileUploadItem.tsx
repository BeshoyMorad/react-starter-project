import { iconForFile, previewSrc, displayName } from '@/components/form/shared';
import type { MediaValue } from '@/types/media';
import { cn } from '@/utils';
import { formatFileSize } from '@/utils/format';
import { Icon } from '@/components/icon';
import type { FileUploadLabels } from './labels';

interface FileUploadItemProps {
  mediaVal: MediaValue;
  index: number;
  testId?: string;
  disabled?: boolean;
  invalid?: boolean;
  labels: Pick<FileUploadLabels, 'preview' | 'remove' | 'fallbackName'>;
  onRemove: (index: number) => void;
}

export function FileUploadItem({
  mediaVal,
  index,
  testId,
  disabled,
  invalid,
  labels,
  onRemove,
}: FileUploadItemProps) {
  const src = previewSrc(mediaVal);

  return (
    <div
      data-test-id={`${testId}-item-${index}`}
      className={cn(
        'bg-bg-surface flex items-center gap-3 rounded-lg p-2',
        invalid && 'border-border-danger'
      )}
    >
      <div className="relative flex h-10 w-8 shrink-0 items-center justify-center overflow-hidden rounded-md">
        {src ? (
          <img src={src} alt={labels.preview} className="size-full object-cover select-none" />
        ) : (
          <Icon icon={iconForFile(mediaVal)} className="size-5" />
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-xs font-medium">
          {displayName(mediaVal, labels.fallbackName)}
        </span>
        {mediaVal.file && (
          <span className="text-text-caption text-xs">{formatFileSize(mediaVal.file.size)}</span>
        )}
      </div>

      <button
        type="button"
        aria-label={labels.remove}
        data-test-id={`${testId}-remove-${index}`}
        disabled={disabled}
        className="hover:bg-bg-hovered flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors duration-200 disabled:pointer-events-none disabled:opacity-50"
        onClick={() => onRemove(index)}
      >
        <Icon icon="hugeicons--cancel-01" className="size-4" />
      </button>
    </div>
  );
}
