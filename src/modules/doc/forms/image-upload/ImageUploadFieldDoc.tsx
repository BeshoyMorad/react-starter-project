import { useState } from 'react';
import { Field } from '@/components';
import type { MediaValue } from '@/utils/media';
import { CurrentValue } from '@/modules/doc/shared/CurrentValue';
import { ExamplesPage, type ExamplesPageContent } from '@/modules/doc/shared/ExamplesPage';

const CONTENT: ExamplesPageContent = {
  title: 'Image Upload',
  description:
    'An image upload field that supports image selection, predefined sizes, cropping, custom aspect ratios, file type restrictions, and form integration.',
  importCode: `import { Field } from '@/components';`,
  importDescription: 'Import the ImageUpload field from the components library.',
  examplesDescription: 'Different ways to configure and use the ImageUpload field.',
  examples: [
    {
      key: 'basic',
      title: 'Basic',
      description: 'Upload an image without enabling cropping.',
      howToUse: 'Use Field.ImageUpload with a value. The crop option is disabled by default.',
      code: `const [media, setMedia] = useState<MediaValue | null>(null);

<Field.ImageUpload testId="image" value={media} onValueChange={setMedia} />`,
    },
    {
      key: 'avatarCrop',
      title: 'Avatar Crop',
      description: 'Enable circular cropping for avatar images.',
      howToUse: 'Set crop to true and use the avatar size preset to create an avatar-style upload.',
      code: `<Field.ImageUpload testId="avatar" value={media} onValueChange={setMedia} sizePreset="avatar" crop />`,
    },
    {
      key: 'logoCrop',
      title: 'Logo Crop',
      description: 'Enable rectangular cropping for logo images.',
      howToUse: 'Use the logo size preset together with crop to provide a rectangular crop area.',
      code: `<Field.ImageUpload testId="logo" value={media} onValueChange={setMedia} sizePreset="logo" crop />`,
    },
    {
      key: 'freeCrop',
      title: 'Free Crop',
      description: 'Enable cropping without specifying a fixed aspect ratio.',
      howToUse: 'Set crop to true with the default size preset to allow flexible image cropping.',
      code: `<Field.ImageUpload testId="image" value={media} onValueChange={setMedia} sizePreset="default" crop />`,
    },
    {
      key: 'aspectRatio',
      title: 'Custom Aspect Ratio',
      description: 'Define a custom aspect ratio for the crop area.',
      howToUse:
        'Use cropAspectRatio to define the desired crop ratio. For example, 16 / 9 creates a widescreen crop area.',
      code: `<Field.ImageUpload
  testId="banner"
  value={media}
  onValueChange={setMedia}
  sizePreset="default"
  crop
  cropAspectRatio={16 / 9}
/>`,
    },
    {
      key: 'allowedTypes',
      title: 'Allowed Types',
      description: 'Restrict the types of images that can be uploaded.',
      howToUse:
        'Pass an array of extensions or MIME types to allowedTypes to limit the accepted image formats.',
      code: `<Field.ImageUpload
  testId="avatar"
  value={media}
  onValueChange={setMedia}
  sizePreset="avatar"
  allowedTypes={['.jpeg', '.png']}
/>`,
    },
    {
      key: 'disabled',
      title: 'Disabled',
      description: 'Disable the image upload field to prevent user interaction.',
      howToUse: 'Set disabled to true when image uploading should not be available.',
      code: `<Field.ImageUpload testId="avatar" sizePreset="avatar" disabled />`,
    },
    {
      key: 'dropzone',
      title: 'Drop files',
      description:
        'Image and file uploaders take dropped files. The drag state is shown on every layout, and a dropped file goes through the same checks (type, size, count) and the same cropper as a picked one.',
      howToUse:
        'Nothing to turn on. Drag a file over the examples: the overlay is blue for a file the field takes and red for one it will not (wrong type, or the field is full).',
      code: `<Field.ImageUpload {...avatar} sizePreset="avatar" testId="avatar" />
<Field.ImageUpload {...banner} testId="banner" />
<Field.FileUpload {...files} allowedTypes={['application/pdf']} maxFiles={3} testId="files" />`,
    },
    {
      key: 'dropzoneCustom',
      title: 'Custom layout',
      description: 'The drag logic is one hook and one pure function, shared by both uploaders.',
      howToUse:
        'A custom layout (children as a function) also gets dropState: idle, active or reject.',
      code: `import { useDropzone, intakeFiles, DropOverlay } from '@/components/form/shared';

const dropzone = useDropzone({
  disabled,
  allowedTypes: ['image/png'],
  onDrop: (files) => {
    const { accepted, errors } = intakeFiles(files, { maxSizeMb: 5, allowedTypes: ['image/png'] });
    errors.forEach((message) => error(message));
    // use accepted...
  },
});
// <div {...dropzone.bindings} data-drop-state={dropzone.state}> ... </div>`,
    },
    {
      key: 'controlled',
      title: 'Controlled value',
      description: 'Bind the uploaded image value to component state.',
      howToUse:
        'Use value and onValueChange with a MediaValue or null to access and manage the selected media. The file is uploaded on submit with useFormMedia.',
      code: `const [media, setMedia] = useState<MediaValue | null>(null);

<Field.ImageUpload testId="avatar" value={media} onValueChange={setMedia} sizePreset="avatar" />`,
    },
  ],
};

export default function ImageUploadFieldDoc() {
  const [media, setMedia] = useState<MediaValue | null>(null);
  const field = { value: media, onValueChange: setMedia };
  const [dropAvatar, setDropAvatar] = useState<MediaValue | null>(null);
  const [dropBanner, setDropBanner] = useState<MediaValue | null>(null);
  const [dropFiles, setDropFiles] = useState<MediaValue[]>([]);

  return (
    <ExamplesPage
      content={CONTENT}
      previews={{
        basic: <Field.ImageUpload testId="direct-image-upload" {...field} />,
        avatarCrop: (
          <Field.ImageUpload
            testId="direct-avatar-crop-upload"
            {...field}
            sizePreset="avatar"
            crop
          />
        ),
        logoCrop: (
          <Field.ImageUpload testId="direct-logo-crop-upload" {...field} sizePreset="logo" crop />
        ),
        freeCrop: (
          <Field.ImageUpload
            testId="direct-default-crop-upload"
            {...field}
            sizePreset="default"
            crop
          />
        ),
        aspectRatio: (
          <Field.ImageUpload
            testId="direct-custom-ratio-upload"
            {...field}
            sizePreset="default"
            crop
            cropAspectRatio={16 / 9}
          />
        ),
        allowedTypes: (
          <Field.ImageUpload
            testId="direct-restricted-upload"
            {...field}
            sizePreset="avatar"
            allowedTypes={['.jpeg', '.png']}
          />
        ),
        disabled: (
          <Field.ImageUpload testId="direct-disabled-upload" sizePreset="avatar" disabled />
        ),
        dropzone: (
          <div className="flex w-full flex-col items-start gap-6">
            <Field.ImageUpload
              testId="doc-drop-avatar"
              sizePreset="avatar"
              value={dropAvatar}
              onValueChange={setDropAvatar}
            />
            <Field.ImageUpload
              testId="doc-drop-banner"
              value={dropBanner}
              onValueChange={setDropBanner}
            />
            <Field.FileUpload
              testId="doc-drop-files"
              value={dropFiles}
              onValueChange={setDropFiles}
              allowedTypes={['application/pdf']}
              maxFiles={3}
            />
          </div>
        ),
        controlled: (
          <div className="w-full space-y-4">
            <Field.ImageUpload testId="direct-controlled-upload" {...field} sizePreset="avatar" />
            <CurrentValue value={media ? 'Image uploaded' : ''} empty="No image uploaded" />
          </div>
        ),
      }}
    />
  );
}
