import { useRef } from 'react';
import { cn } from '@/utils';
import type { MediaValue } from '@/types/media';
import { DEFAULT_ALLOWED_FILE_TYPES } from '@/components/form/shared/fileTypes';
import { formatFileSize } from '@/utils/format';
import { iconForFile, previewSrc, displayName, useFieldModel } from '@/components/form/shared';
import { useFileList } from '@/components/form/file-upload/useFileList';
import { defaultFileUploadLabels } from '@/components/form/file-upload/labels';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/icon';
import { Tooltip } from '@/components/tooltip';
import { mergeLabels } from '@/utils/labels';
import { Textarea } from './Textarea';
import type { TextAreaWithMediaProps } from './types';

const MAX_FILES = 5;
const MAX_SIZE_MB = 10;

/** A message box with attachments and a submit button, bound to two form fields by name. */
export function TextAreaWithMedia({
  testId,
  textAreaName,
  mediaName,
  placeholder = 'Enter text...',
  submitLabel = 'Submit',
  containerClass,
  loading = false,
  disabled = false,
  bordered = true,
  hideAttachmentButton = false,
  hideSaveButton = false,
  labels,
}: TextAreaWithMediaProps) {
  const text = mergeLabels(defaultFileUploadLabels, labels);
  const inputRef = useRef<HTMLInputElement>(null);
  const media = useFieldModel<MediaValue[]>({ name: mediaName }, []);
  const { visibleFiles, isAtMax, processFiles, removeFile } = useFileList({
    value: media.value ?? [],
    onValueChange: media.setValue,
    disabled,
    allowedTypes: DEFAULT_ALLOWED_FILE_TYPES,
    maxFiles: MAX_FILES,
    maxSizeMb: MAX_SIZE_MB,
    text,
  });

  return (
    <div className={cn('bg-bg-surface rounded-xl py-2 ps-2 pe-4', containerClass)}>
      <div className="flex w-full justify-between gap-2">
        <Textarea
          testId={`${testId}-text-content`}
          name={textAreaName}
          containerClass="flex-1"
          className={cn(
            'resize-none',
            !bordered && 'border-none focus:ring-0 focus-visible:ring-0'
          )}
          placeholder={placeholder}
          disabled={disabled}
        />

        <div className="flex items-center gap-5">
          <div className="w-full" data-test-id={testId}>
            <input
              ref={inputRef}
              type="file"
              multiple
              accept={DEFAULT_ALLOWED_FILE_TYPES.join(',')}
              className="hidden"
              disabled={disabled || isAtMax}
              onChange={(event) => {
                processFiles(Array.from(event.target.files ?? []));
                // Reset input value so change event fires again if selecting the same file
                event.target.value = '';
              }}
            />

            {!hideAttachmentButton && (
              <div className="flex flex-col items-start gap-3">
                <Button
                  testId={`${testId}-attachments-trigger`}
                  icon="hugeicons--attachment"
                  size="icon-sm"
                  iconSize="lg"
                  variant="ghost"
                  aria-label={text.attach}
                  disabled={disabled || isAtMax}
                  onClick={() => inputRef.current?.click()}
                />
              </div>
            )}
          </div>

          {!hideSaveButton && (
            <Button
              testId={`${testId}-submit-btn`}
              loading={loading}
              disabled={disabled}
              icon="hugeicons--sent-02"
              type="submit"
            >
              {submitLabel}
            </Button>
          )}
        </div>
      </div>

      {visibleFiles.length > 0 && (
        <div className="border-border-default/50 mt-2 flex w-full flex-wrap items-center gap-2 border-t pt-2">
          {visibleFiles.map(({ mediaVal, index }) => {
            const src = previewSrc(mediaVal);
            const name = displayName(mediaVal, text.fallbackName);
            return (
              <div
                key={mediaVal.tempUrl || `${mediaVal.initialUrl}-${index}`}
                data-test-id={`${testId}-item-${index}`}
                className={cn(
                  'bg-bg-surface flex items-center gap-1 rounded-lg p-1',
                  media.error && 'border-border-danger'
                )}
              >
                <div className="relative flex h-10 w-8 shrink-0 items-center justify-center overflow-hidden rounded-md">
                  {src ? (
                    <img
                      src={src}
                      alt={text.preview}
                      className="size-full object-cover select-none"
                    />
                  ) : (
                    <Icon icon={iconForFile(mediaVal)} className="size-5" />
                  )}
                </div>

                <div className="flex min-w-0 flex-1 flex-col">
                  <Tooltip
                    trigger={
                      <span tabIndex={0} className="max-w-30 truncate text-xs font-medium">
                        {name}
                      </span>
                    }
                  >
                    {name}
                  </Tooltip>
                  {mediaVal.file && (
                    <span className="text-text-caption text-2xs">
                      {formatFileSize(mediaVal.file.size)}
                    </span>
                  )}
                </div>

                <Button
                  size="icon-sm"
                  iconSize="sm"
                  variant="ghost"
                  className="text-text-danger ms-1 size-4 self-start"
                  icon="hugeicons--cancel-01"
                  testId={`${testId}-remove-${index}`}
                  aria-label={text.remove}
                  disabled={disabled}
                  onClick={() => removeFile(index)}
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
