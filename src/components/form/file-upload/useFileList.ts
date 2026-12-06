import { useMemo } from 'react';
import { useObjectUrls, validateFile } from '@/components/form/shared';
import { isImageMimeType } from '@/components/form/shared/fileTypes';
import type { MediaValue } from '@/types/media';
import { error } from '@/utils/toast';
import { fillLabel } from '@/utils/labels';
import type { FileUploadLabels } from './labels';

interface FileListOptions {
  value: MediaValue[];
  onValueChange: (value: MediaValue[]) => void;
  disabled: boolean;
  allowedTypes: readonly string[];
  maxFiles?: number;
  maxSizeMb: number;
  text: FileUploadLabels;
}

/**
 * The file list of an upload field: adding files (validated, within `maxFiles`) and removing
 * them. A removed server file stays in the list as a `wasRemoved` placeholder so the API is told.
 */
// eslint-disable-next-line max-lines-per-function
export function useFileList({
  value,
  onValueChange,
  disabled,
  allowedTypes,
  maxFiles,
  maxSizeMb,
  text,
}: FileListOptions) {
  const objectUrls = useObjectUrls();
  // Previews from an earlier mount (multi-step forms) get a fresh blob URL.
  const files = useMemo(() => value.map(objectUrls.adopt), [value, objectUrls]);
  const visibleFiles = files
    .map((mediaVal, index) => ({ mediaVal, index }))
    .filter(({ mediaVal }) => !mediaVal.wasRemoved);
  const isAtMax = maxFiles ? visibleFiles.length >= maxFiles : false;

  const processFiles = (selected: File[]) => {
    if (disabled || !selected.length) return;

    const remainingSlots = maxFiles ? maxFiles - visibleFiles.length : selected.length;
    if (remainingSlots <= 0) {
      error(fillLabel(text.maxFiles, { max: maxFiles ?? 0 }));
      return;
    }

    const toProcess = selected.slice(0, remainingSlots);
    if (selected.length > toProcess.length) {
      error(fillLabel(text.remainingSlots, { count: remainingSlots }));
    }

    const added: MediaValue[] = [];
    for (const file of toProcess) {
      const validationError = validateFile(file, { maxSizeMb, allowedTypes, messages: text });
      if (validationError) {
        error(validationError);
        continue;
      }
      added.push({
        file,
        tempUrl: isImageMimeType(file.type) ? objectUrls.create(file) : '',
        mediaId: null,
        initialUrl: null,
        isChanged: true,
        wasRemoved: false,
        fileName: file.name,
      });
    }

    if (added.length) onValueChange([...files, ...added]);
  };

  const removeFile = (index: number) => {
    const item = files[index];
    if (disabled || !item) return;
    if (item.tempUrl) objectUrls.revoke(item.tempUrl);

    const updated = [...files];
    if (item.initialUrl) {
      // Existing server file - keep a removed placeholder so it's reported in mediaUrlsToRemove
      updated[index] = {
        ...item,
        file: null,
        tempUrl: '',
        mediaId: null,
        isChanged: true,
        wasRemoved: true,
      };
    } else {
      // Newly added, never persisted - just drop it
      updated.splice(index, 1);
    }
    onValueChange(updated);
  };

  return { visibleFiles, isAtMax, processFiles, removeFile };
}
