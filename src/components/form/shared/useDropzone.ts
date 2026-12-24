import { useRef, useState, type DragEvent } from 'react';
import { dragHasFiles, dragLooksAcceptable } from './dropzone';
import { dropzoneState } from './dropzoneStyles';

export interface DropzoneOptions {
  disabled?: boolean;
  /** The mime types the field takes; a drag of others shows as rejected. */
  allowedTypes?: readonly string[];
  /** Files taken from one drop. A single-file field takes the first. Default: all. */
  maxPerDrop?: number;
  onDrop: (files: File[]) => void;
}

/**
 * Drag-and-drop for an upload field. Spread `bindings` on the element that takes the drop; read
 * `state` (`idle`, `active`, `reject`) to style it.
 *
 * `dragenter` and `dragleave` also fire for every child the pointer crosses, so a depth counter,
 * not a flag, says whether the drag is still over the zone.
 */
export function useDropzone({ disabled, allowedTypes, maxPerDrop, onDrop }: DropzoneOptions) {
  const depth = useRef(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isRejected, setIsRejected] = useState(false);

  const reset = () => {
    depth.current = 0;
    setIsDragging(false);
    setIsRejected(false);
  };

  const bindings = {
    onDragEnter: (event: DragEvent) => {
      if (disabled || !dragHasFiles(event)) return;
      event.preventDefault();
      depth.current += 1;
      setIsDragging(true);
      setIsRejected(!dragLooksAcceptable(event.dataTransfer.items, allowedTypes));
    },
    onDragOver: (event: DragEvent) => {
      if (disabled || !dragHasFiles(event)) return;
      // Without this the browser does not allow a drop here.
      event.preventDefault();
      event.dataTransfer.dropEffect = isRejected ? 'none' : 'copy';
    },
    onDragLeave: (event: DragEvent) => {
      if (!dragHasFiles(event)) return;
      depth.current = Math.max(0, depth.current - 1);
      if (depth.current === 0) reset();
    },
    onDrop: (event: DragEvent) => {
      if (!dragHasFiles(event)) return;
      // A file dropped outside a zone would make the browser open it.
      event.preventDefault();
      reset();
      if (disabled) return;
      const files = Array.from(event.dataTransfer.files);
      if (files.length) onDrop(maxPerDrop ? files.slice(0, maxPerDrop) : files);
    },
  };

  return {
    isDragging,
    isRejected,
    state: dropzoneState({ isDragging, isRejected, disabled }),
    bindings,
  };
}
