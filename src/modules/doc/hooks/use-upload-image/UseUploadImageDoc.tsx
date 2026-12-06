import { useState } from 'react';
import { Button, Field } from '@/components';
import { ExampleCard } from '@/components/card';
import { DocHeader } from '@/modules/doc/shared/DocHeader';
import type { MediaValue } from '@/utils/media';

const IMPORT_CODE = `import { useState } from 'react';
import { useUploadImage } from '@/hooks';`;

const BASIC_CODE = `const [media, setMedia] = useState<MediaValue | null>(null);
const [mediaId, setMediaId] = useState('');
const { mutateAsync: uploadImage, isPending: isUploading } = useUploadImage();

const handleUpload = async () => {
  if (!media?.file) return;
  setMediaId(await uploadImage({
    serviceType: 'PHOTO',
    files: [media.file],
  }));
};`;

const TEMPLATE_CODE = `<Field.ImageUpload
  value={media}
  onValueChange={setMedia}
  sizePreset="avatar"
  crop
  testId="avatar-upload"
/>
<Button
  testId="upload"
  disabled={!media?.file || isUploading}
  onClick={handleUpload}
>
  {isUploading ? 'Uploading...' : 'Upload Image'}
</Button>`;

const REQUEST_CODE = `POST /storage/presigned-url
{
  serviceType: 'PHOTO',
  media: [
    {
      fileSize: file.size,
      contentType: file.type,
    },
  ],
}`;

const RESPONSE_CODE = `{
  mediaId: 'abc123',
  presignedUrls: [
    'https://storage-provider/...',
  ],
}`;

const STORAGE_CODE = `await axios.put(presignedUrl, file, {
  headers: {
    'Content-Type': file.type,
  },
});`;

const FLOW_CODE = `1. Frontend requests a presigned URL
        ↓
2. Backend returns the presigned URL
        ↓
3. Frontend uploads the file directly to storage
        ↓
4. Upload completes
        ↓
5. useUploadImage returns the mediaId`;

const MEDIA_ID_CODE = `const mediaId = await uploadImage({
  serviceType: 'PHOTO',
  files: [file],
});

await createProduct({
  name: 'Product',
  imageId: mediaId,
});`;

const MULTIPLE_CODE = `const mediaId = await uploadImage({
  serviceType: 'PHOTO',
  files: [file1, file2, file3],
});`;

export default function UseUploadImageDoc() {
  const [media, setMedia] = useState<MediaValue | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [mediaId, setMediaId] = useState('');

  // A pretend upload: the page must not need a backend.
  const handleUpload = async () => {
    if (!media?.file) return;
    setIsUploading(true);
    setMediaId('');
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setMediaId(`media-${Date.now()}`);
    setIsUploading(false);
  };

  return (
    <div className="mx-auto w-full space-y-8 px-4 sm:px-6 lg:px-8">
      <DocHeader
        title="useUploadImage"
        description="Upload images directly to storage using the useUploadImage hook and presigned URLs."
      />

      <ExampleCard
        title="Import"
        description="Import the useUploadImage hook to handle image uploads."
        code={IMPORT_CODE}
        header="Import"
      />
      <ExampleCard
        title="What is useUploadImage?"
        description="useUploadImage is a hook that handles the complete image upload flow. It requests a presigned URL from the backend, uploads the file directly to storage, and returns the mediaId."
        code={BASIC_CODE}
        header="Hook"
      />
      <ExampleCard
        title="Basic Usage"
        description="Select an image and upload it using useUploadImage."
        howToUse="Select an image, then call uploadImage with the selected file and the required serviceType. This demo pretends to upload; it needs no backend."
        header="Usage"
        codeArr={[
          { code: BASIC_CODE, header: 'Hook' },
          { code: TEMPLATE_CODE, header: 'TSX' },
        ]}
        preview={
          <div className="w-full space-y-4">
            <div className="text-sm">
              <span className="text-text-secondary">Selected image: </span>
              <span className="text-text-primary font-medium">{media?.file?.name ?? 'None'}</span>
            </div>
            <Field.ImageUpload
              testId="direct-avatar-crop-upload"
              value={media}
              onValueChange={setMedia}
              sizePreset="avatar"
              crop
            />
            <Button
              testId="image-upload-button"
              disabled={!media?.file || isUploading}
              loading={isUploading}
              onClick={handleUpload}
            >
              {isUploading ? 'Uploading...' : 'Upload Image'}
            </Button>
            {mediaId && (
              <p data-test-id="image-upload-media-id" className="text-text-success text-sm">
                mediaId: {mediaId}
              </p>
            )}
          </div>
        }
      />
      <ExampleCard
        title="How Does the Upload Work?"
        description="The upload is handled through a presigned URL so the file can be uploaded directly to the storage provider."
        codeArr={[
          { code: REQUEST_CODE, header: 'Request' },
          { code: RESPONSE_CODE, header: 'Response' },
          { code: STORAGE_CODE, header: 'Storage upload' },
        ]}
      />
      <ExampleCard
        title="Upload Flow"
        description="The complete upload flow from selecting the file to receiving the mediaId."
        code={FLOW_CODE}
      />
      <ExampleCard
        title="Using the mediaId"
        description="After the upload is completed, use the returned mediaId when another API needs to reference the uploaded image."
        code={MEDIA_ID_CODE}
        header="Usage"
      />
      <ExampleCard
        title="Multiple Files"
        description="useUploadImage also supports uploading multiple files."
        howToUse="Pass multiple File objects in the files array. The files are uploaded in parallel."
        code={MULTIPLE_CODE}
        header="Usage"
      />
    </div>
  );
}
