import { useRef } from 'react';
import { Cropper, type CropperRef } from 'react-advanced-cropper';
import 'react-advanced-cropper/dist/style.css';
import { Dialog } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { TEST_IDS } from '@/constants/testIds';

interface ImageCropperDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  image: string | null;
  aspectRatio?: number;
  header?: string;
  mimeType?: string;
  cancelLabel?: string;
  applyLabel?: string;
  onCrop: (blob: Blob) => void;
  onCancel: () => void;
}

export function ImageCropperDialog({
  open,
  onOpenChange,
  image,
  aspectRatio,
  header = 'Crop Image',
  mimeType = 'image/jpeg',
  cancelLabel = 'Cancel',
  applyLabel = 'Apply Crop',
  onCrop,
  onCancel,
}: ImageCropperDialogProps) {
  const cropperRef = useRef<CropperRef>(null);

  const handleCrop = () => {
    cropperRef.current?.getCanvas()?.toBlob((blob) => {
      if (!blob) return;
      onCrop(blob);
      onOpenChange(false);
    }, mimeType);
  };

  const handleCancel = () => {
    onOpenChange(false);
    onCancel();
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => (next ? onOpenChange(true) : handleCancel())}
      title={header}
      hideCloseIcon
      contentClass="w-full rounded-2xl border border-border-default sm:max-w-3xl"
      bodyClass="p-0"
      footer={
        <div className="flex items-center justify-end gap-3">
          <Button
            testId={TEST_IDS.imageCropperDialog.cancelButton}
            variant="ghost"
            outline
            className="min-w-28 rounded-lg"
            onClick={handleCancel}
          >
            {cancelLabel}
          </Button>
          <Button
            testId={TEST_IDS.imageCropperDialog.applyButton}
            variant="default"
            className="min-w-28 rounded-lg"
            onClick={handleCrop}
          >
            {applyLabel}
          </Button>
        </div>
      }
    >
      {image && (
        <Cropper
          ref={cropperRef}
          className="h-[45vh] w-full bg-transparent"
          src={image}
          stencilProps={{ aspectRatio }}
          // `ImageRestriction.stencil` from advanced-cropper, which the app does not depend on directly.
          imageRestriction={'stencil' as never}
        />
      )}
    </Dialog>
  );
}
