import { useState, type MouseEvent } from 'react';
import { allowedTypesLabel, DropOverlay, useDropzone } from '@/components/form/shared';
import { DEFAULT_ALLOWED_IMAGE_TYPES } from '@/components/form/shared/fileTypes';
import { cn } from '@/utils';
import { fillLabel, mergeLabels } from '@/utils/labels';
import { defaultImageUploadLabels } from './labels';
import { ImageCropperDialog } from './ImageCropperDialog';
import { ImageUploadBlock } from './ImageUploadBlock';
import { ImageUploadHorizontal } from './ImageUploadHorizontal';
import { useImageMedia } from './useImageMedia';
import type { BaseImageUploadProps } from './types';

const ASPECT_RATIOS = { avatar: 1, logo: 64 / 24, smallLogo: 2, default: undefined } as const;

const SIZE_CLASSES = {
  avatar: 'size-24',
  logo: 'w-64 h-24',
  smallLogo: 'w-32 h-16',
  default: 'w-full h-40',
} as const;

export function BaseImageUpload({
  testId,
  value,
  onValueChange,
  disabled = false,
  placeholder = 'Upload image',
  sizePreset = 'default',
  allowedTypes = DEFAULT_ALLOWED_IMAGE_TYPES,
  crop = false,
  cropAspectRatio,
  maxSizeMb = 10,
  labels,
  className,
  children,
  id,
  'aria-invalid': ariaInvalid,
  'aria-describedby': ariaDescribedBy,
}: BaseImageUploadProps) {
  const text = mergeLabels(defaultImageUploadLabels, labels);
  const [input, setInput] = useState<HTMLInputElement | null>(null);
  const image = useImageMedia({
    value,
    onValueChange,
    disabled,
    allowedTypes,
    maxSizeMb,
    crop,
    messages: text,
  });

  const dropzone = useDropzone({
    disabled,
    allowedTypes,
    maxPerDrop: 1,
    onDrop: ([file]) => file && image.processFile(file),
  });

  const hint = allowedTypesLabel(allowedTypes, text);
  const displayHint =
    allowedTypes.length > 1 ? `${hint} ${fillLabel(text.maxSize, { max: maxSizeMb })}` : hint;
  const triggerFileInput = () => {
    if (!disabled) input?.click();
  };
  const clearMedia = (event?: MouseEvent) => {
    event?.stopPropagation();
    image.clearMedia();
  };

  const layoutProps = {
    previewUrl: image.previewUrl,
    hasMedia: image.hasMedia,
    disabled,
    invalid: Boolean(ariaInvalid),
    displayHint,
    testId,
    labels: text,
    onTrigger: triggerFileInput,
    onClear: clearMedia,
  };

  return (
    <div
      className={cn('relative w-fit', className)}
      data-test-id={testId}
      data-drop-state={dropzone.state}
      {...dropzone.bindings}
    >
      <DropOverlay
        state={dropzone.state}
        dropHere={text.dropHere}
        dropRejected={text.dropRejected}
        compact={sizePreset === 'avatar' || sizePreset === 'smallLogo'}
        roundedClass={sizePreset === 'avatar' ? 'rounded-full' : 'rounded-lg'}
      />
      <input
        ref={setInput}
        id={id}
        type="file"
        accept={allowedTypes.join(',')}
        className="hidden"
        aria-invalid={ariaInvalid}
        aria-describedby={ariaDescribedBy}
        disabled={disabled}
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) image.processFile(file);
          // Reset input value so change event fires again if selecting the same file
          event.target.value = '';
        }}
      />

      {children ? (
        children({
          previewUrl: image.previewUrl,
          hasMedia: image.hasMedia,
          displayHint,
          disabled,
          media: image.media,
          isDragging: dropzone.isDragging,
          dropState: dropzone.state,
          triggerFileInput,
          processFile: image.processFile,
          clearMedia,
        })
      ) : sizePreset === 'default' ? (
        <ImageUploadHorizontal {...layoutProps} />
      ) : (
        <ImageUploadBlock
          {...layoutProps}
          placeholder={placeholder}
          sizePreset={sizePreset}
          sizeClass={SIZE_CLASSES[sizePreset]}
        />
      )}

      <ImageCropperDialog
        open={Boolean(image.cropping)}
        onOpenChange={(open) => !open && image.cancelCrop()}
        image={image.cropping?.image ?? null}
        aspectRatio={cropAspectRatio ?? ASPECT_RATIOS[sizePreset]}
        mimeType={image.cropping?.type}
        header={text.cropTitle}
        cancelLabel={text.cropCancel}
        applyLabel={text.cropApply}
        onCrop={image.applyCrop}
        onCancel={image.cancelCrop}
      />
    </div>
  );
}
