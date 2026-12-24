import { useMemo, useState } from 'react';
import { intakeFiles, useObjectUrls } from '@/components/form/shared';
import { isImageMimeType } from '@/components/form/shared/fileTypes';
import type { MediaValue } from '@/types/media';
import { createMediaValue } from '@/utils/media';
import { error } from '@/utils/toast';
import type { FileValidationMessages } from '@/components/form/shared';

interface ImageMediaOptions {
  value: MediaValue | null;
  onValueChange: (value: MediaValue | null) => void;
  disabled: boolean;
  allowedTypes: readonly string[];
  maxSizeMb: number;
  crop: boolean;
  messages: FileValidationMessages;
}

/**
 * The single image of an upload field: picking (validated, optionally cropped first),
 * replacing and clearing. The initial url is kept so the server can remove the old image.
 */
// eslint-disable-next-line max-lines-per-function
export function useImageMedia({
  value,
  onValueChange,
  disabled,
  allowedTypes,
  maxSizeMb,
  crop,
  messages,
}: ImageMediaOptions) {
  const objectUrls = useObjectUrls();
  // A preview from an earlier mount (multi-step forms) gets a fresh blob URL.
  const media = useMemo(
    () => (value ? objectUrls.adopt(value) : createMediaValue(null)),
    [value, objectUrls]
  );
  const [cropping, setCropping] = useState<{ image: string; name: string; type: string } | null>(
    null
  );

  /** Revokes the previous temporary url, then reports the new media. */
  const commitMedia = (next: MediaValue) => {
    if (media.tempUrl) objectUrls.revoke(media.tempUrl);
    onValueChange(next);
  };

  /** A new file re-uploads (`mediaId` reset) and marks any initial url for removal. */
  const commitFile = (file: File) =>
    commitMedia({
      file,
      tempUrl: objectUrls.create(file),
      fileName: file.name,
      mediaId: null,
      initialUrl: media.initialUrl,
      isChanged: true,
      wasRemoved: true,
    });

  const processFile = (file: File) => {
    if (disabled) return;
    const { accepted, errors } = intakeFiles([file], { maxSizeMb, allowedTypes, messages });
    if (!accepted.length) {
      errors.forEach((message) => error(message));
      return;
    }

    if (crop && isImageMimeType(file.type)) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setCropping({
          image: String(event.target?.result ?? ''),
          name: file.name,
          type: file.type,
        });
      };
      reader.readAsDataURL(file);
      return;
    }
    commitFile(file);
  };

  const applyCrop = (blob: Blob) => {
    if (!cropping) return;
    commitFile(new File([blob], cropping.name, { type: cropping.type }));
    setCropping(null);
  };

  const clearMedia = () => {
    if (disabled) return;
    commitMedia({
      file: null,
      tempUrl: '',
      mediaId: null,
      initialUrl: media.initialUrl,
      isChanged: true,
      wasRemoved: true,
    });
  };

  const previewUrl =
    media.tempUrl || (media.initialUrl && !media.wasRemoved ? media.initialUrl : null);
  const hasMedia = Boolean(media.file || (media.initialUrl && !media.wasRemoved));

  return {
    media,
    previewUrl,
    hasMedia,
    processFile,
    clearMedia,
    cropping,
    applyCrop,
    cancelCrop: () => setCropping(null),
  };
}
