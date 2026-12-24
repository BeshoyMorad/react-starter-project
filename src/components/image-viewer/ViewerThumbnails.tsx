import { cn } from '@/utils';
import { fillLabel } from '@/utils/labels';
import type { ViewerImage } from './images';
import type { ImageViewerLabels } from './labels';

interface ViewerThumbnailsProps {
  images: ViewerImage[];
  index: number;
  labels: ImageViewerLabels;
  testId: string;
  onSelect: (index: number) => void;
}

export function ViewerThumbnails({
  images,
  index,
  labels,
  testId,
  onSelect,
}: ViewerThumbnailsProps) {
  return (
    <div
      role="group"
      aria-label={labels.thumbnails}
      className="flex justify-center gap-2 overflow-x-auto py-1"
    >
      {images.map((image, position) => (
        <button
          key={`${position}-${image.src}`}
          type="button"
          aria-label={fillLabel(labels.thumbnail, { index: position + 1 })}
          aria-current={position === index ? 'true' : undefined}
          data-test-id={`${testId}-thumb-${position}`}
          className={cn(
            'size-14 shrink-0 overflow-hidden rounded-md border-2 border-transparent opacity-60 focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:outline-none',
            position === index && 'border-white opacity-100'
          )}
          onClick={() => onSelect(position)}
        >
          <img src={image.thumbnail ?? image.src} alt="" className="size-full object-cover" />
        </button>
      ))}
    </div>
  );
}
