import { useState } from 'react';
import { allowedTypesLabel } from '@/components/form/shared';
import { DEFAULT_ALLOWED_FILE_TYPES } from '@/components/form/shared/fileTypes';
import { Button } from '@/components/ui/button';
import { cn } from '@/utils';
import { fillLabel, mergeLabels } from '@/utils/labels';
import { defaultFileUploadLabels } from './labels';
import { FileUploadItem } from './FileUploadItem';
import { useFileList } from './useFileList';
import type { BaseFileUploadProps } from './types';

export function BaseFileUpload({
  testId,
  value,
  onValueChange,
  disabled = false,
  placeholder = 'No files uploaded yet',
  buttonLabel = 'Upload files',
  allowedTypes = DEFAULT_ALLOWED_FILE_TYPES,
  maxFiles,
  maxSizeMb = 10,
  hasDisplayHint = true,
  hasPlaceholder = true,
  labels,
  className,
  children,
  id,
  'aria-invalid': ariaInvalid,
  'aria-describedby': ariaDescribedBy,
}: BaseFileUploadProps) {
  const text = mergeLabels(defaultFileUploadLabels, labels);
  const [input, setInput] = useState<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const { visibleFiles, isAtMax, processFiles, removeFile } = useFileList({
    value,
    onValueChange,
    disabled,
    allowedTypes,
    maxFiles,
    maxSizeMb,
    text,
  });

  const hint = allowedTypesLabel(allowedTypes, text);
  const displayHint = hint && `${hint} ${fillLabel(text.maxSizePerFile, { max: maxSizeMb })}`;
  const triggerFileInput = () => {
    if (!disabled && !isAtMax) input?.click();
  };

  return (
    <div
      className={cn('w-full', className)}
      data-test-id={testId}
      onDragOver={(event) => {
        if (disabled) return;
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setIsDragging(false);
        if (!disabled) processFiles(Array.from(event.dataTransfer.files));
      }}
    >
      <input
        ref={setInput}
        id={id}
        type="file"
        multiple
        accept={allowedTypes.join(',')}
        className="hidden"
        aria-invalid={ariaInvalid}
        aria-describedby={ariaDescribedBy}
        disabled={disabled || isAtMax}
        onChange={(event) => {
          processFiles(Array.from(event.target.files ?? []));
          // Reset input value so change event fires again if selecting the same file
          event.target.value = '';
        }}
      />

      {children ? (
        children({
          files: visibleFiles,
          disabled,
          isAtMax,
          isDragging,
          displayHint,
          triggerFileInput,
          processFiles,
          removeFile,
        })
      ) : (
        <div className="flex flex-col items-start gap-3">
          <Button
            type="button"
            variant="ghost"
            disabled={disabled || isAtMax}
            icon="hugeicons--upload-01"
            iconSize="sm"
            size="sm"
            testId={`${testId}-upload-btn`}
            className="cursor-pointer font-semibold"
            onClick={triggerFileInput}
          >
            {buttonLabel}
          </Button>

          {hasDisplayHint && displayHint && (
            <span className="text-text-caption text-xs">{displayHint}</span>
          )}

          {visibleFiles.length ? (
            <div className="flex w-full items-center gap-2">
              {visibleFiles.map(({ mediaVal, index }) => (
                <FileUploadItem
                  key={`${index}-${mediaVal.fileName || mediaVal.initialUrl}`}
                  mediaVal={mediaVal}
                  index={index}
                  testId={testId}
                  disabled={disabled}
                  invalid={Boolean(ariaInvalid)}
                  labels={text}
                  onRemove={removeFile}
                />
              ))}
            </div>
          ) : (
            hasPlaceholder && <span className="text-text-caption text-xs">{placeholder}</span>
          )}
        </div>
      )}
    </div>
  );
}
