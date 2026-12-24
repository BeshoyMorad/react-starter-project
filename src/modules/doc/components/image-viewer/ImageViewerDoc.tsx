import { useState } from 'react';
import { Button, ImageViewer } from '@/components';
import { ExamplesPage, type ExamplesPageContent } from '@/modules/doc/shared/ExamplesPage';

const photo = (id: number, width = 1200, height = 800) =>
  `https://picsum.photos/id/${id}/${width}/${height}`;
const IMAGES = [
  {
    src: photo(1015),
    thumbnail: photo(1015, 160, 160),
    alt: 'River valley',
    caption: 'River valley',
    name: 'river.jpg',
  },
  {
    src: photo(1018, 800, 1200),
    thumbnail: photo(1018, 160, 160),
    alt: 'Mountains',
    caption: 'Mountains (portrait)',
  },
  {
    src: photo(1043),
    thumbnail: photo(1043, 160, 160),
    alt: 'Forest road',
    caption: 'Forest road',
  },
];

const CONTENT: ExamplesPageContent = {
  title: 'Image Viewer',
  description:
    'A full-screen viewer for one picture or a gallery. Zoom with the buttons, the wheel, a double click or a pinch; drag to pan; rotate, flip, view at actual size, go full screen, download and move through the list with the arrows, a swipe or the thumbnails.',
  importCode: `import { ImageViewer } from '@/components';`,
  importDescription: 'The viewer is built on the dialog, so focus stays inside and Esc closes it.',
  examplesDescription:
    'The keys + and - zoom, 0 fits, R rotates, the arrows move, Home and End jump.',
  examples: [
    {
      key: 'single',
      title: 'One image',
      description: 'A url is enough. The list controls hide themselves.',
      howToUse: 'Control it with open and onOpenChange, and pass images.',
      code: `const [open, setOpen] = useState(false);

<ImageViewer open={open} onOpenChange={setOpen} images="/photos/cover.jpg" />
<Button onClick={() => setOpen(true)}>Open</Button>`,
    },
    {
      key: 'gallery',
      title: 'Gallery',
      description:
        'A list of urls or objects with alt, thumbnail, name (for download) and caption.',
      howToUse: 'index and onIndexChange follow the shown picture; loop goes round the ends.',
      code: `const images = [
  { src: '/photos/a.jpg', thumbnail: '/photos/a-small.jpg', alt: 'Harbour', caption: 'The harbour' },
  { src: '/photos/b.jpg', alt: 'Market', name: 'market.jpg' },
];

<ImageViewer open={open} onOpenChange={setOpen} index={index} onIndexChange={setIndex} images={images} loop />`,
    },
    {
      key: 'trigger',
      title: 'Trigger',
      description: 'Wrap a thumbnail or a button; the viewer opens from it.',
      howToUse: 'Pass the element as trigger. There is no open state to keep.',
      code: `<ImageViewer
  images={images}
  trigger={
    <button type="button">
      <img src={images[0].src} alt="Harbour" />
    </button>
  }
/>`,
    },
    {
      key: 'actions',
      title: 'Actions',
      description: 'Choose the toolbar buttons and add your own.',
      howToUse:
        'actions: zoom, actualSize, rotate, flip, reset, fullscreen, download. renderActions adds buttons.',
      code: `<ImageViewer
  images={images}
  actions={['zoom', 'rotate', 'download']}
  renderActions={({ image }) => (
    <Button kind="ghost" size="icon" aria-label="Share" testId="share" onClick={() => share(image)} />
  )}
/>`,
    },
    {
      key: 'labels',
      title: 'Translated text',
      description: 'Every text has an English default and can be replaced through labels.',
      howToUse: 'Pass labels with the keys you translate.',
      code: `<ImageViewer
  images={images}
  labels={{ zoomIn: t('viewer.zoomIn'), download: t('viewer.download'), counter: t('viewer.counter') }}
/>`,
    },
  ],
};

export default function ImageViewerDoc() {
  const [single, setSingle] = useState(false);
  const [gallery, setGallery] = useState(false);
  const [index, setIndex] = useState(0);
  const [custom, setCustom] = useState(false);
  const [shared, setShared] = useState('');

  return (
    <ExamplesPage
      content={CONTENT}
      previews={{
        single: (
          <>
            <Button testId="doc-viewer-single-open" onClick={() => setSingle(true)}>
              Open one image
            </Button>
            <ImageViewer
              testId="doc-viewer-single"
              open={single}
              onOpenChange={setSingle}
              images={IMAGES[0]?.src ?? ''}
            />
          </>
        ),
        gallery: (
          <>
            <Button testId="doc-viewer-gallery-open" onClick={() => setGallery(true)}>
              Open gallery
            </Button>
            <ImageViewer
              testId="doc-viewer-gallery"
              open={gallery}
              onOpenChange={setGallery}
              index={index}
              onIndexChange={setIndex}
              images={IMAGES}
              loop
            />
          </>
        ),
        trigger: (
          <ImageViewer
            testId="doc-viewer-trigger"
            images={IMAGES}
            trigger={
              <button type="button" className="overflow-hidden rounded-lg">
                <img
                  src={IMAGES[0]?.thumbnail}
                  alt="River valley"
                  className="size-24 object-cover"
                />
              </button>
            }
          />
        ),
        actions: (
          <div className="flex items-center gap-3">
            <Button testId="doc-viewer-actions-open" onClick={() => setCustom(true)}>
              Open with actions
            </Button>
            <span className="text-text-secondary text-sm">{shared}</span>
            <ImageViewer
              testId="doc-viewer-actions"
              open={custom}
              onOpenChange={setCustom}
              images={IMAGES}
              actions={['zoom', 'rotate', 'download']}
              renderActions={({ image }) => (
                <Button
                  kind="ghost"
                  size="icon"
                  aria-label="Mark"
                  testId="doc-viewer-mark"
                  className="text-white hover:bg-white/15 hover:text-white"
                  onClick={() => setShared(`Marked: ${image?.alt}`)}
                >
                  ★
                </Button>
              )}
            />
          </div>
        ),
      }}
    />
  );
}
