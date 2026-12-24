import { afterEach, describe, expect, it, vi } from 'vitest';
import { useState } from 'react';
import { act, fireEvent, render } from '@testing-library/react';
import { ImageViewer } from './ImageViewer';
import type { ImageViewerProps } from './types';

const images = [
  { src: 'https://cdn.test/a.png', alt: 'A', caption: 'First', name: 'a.png' },
  { src: 'https://cdn.test/b.png', alt: 'B' },
  { src: 'https://cdn.test/c.png', alt: 'C' },
];

/** Keeps the shown image like a parent does, so a click on next shows the next picture. */
function Host(props: Partial<ImageViewerProps> & { onIndex?: (index: number) => void }) {
  const [index, setIndex] = useState(0);
  const { onIndex, ...rest } = props;
  return (
    <ImageViewer
      images={images}
      open
      testId="iv"
      index={index}
      onIndexChange={(next) => {
        onIndex?.(next);
        setIndex(next);
      }}
      {...rest}
    />
  );
}

// The viewer renders in a portal, so it is found in the document.
const q = (id: string) => document.body.querySelector<HTMLElement>(`[data-test-id="iv-${id}"]`);
const click = (id: string) => act(() => q(id)?.click());
const style = () => q('image')?.getAttribute('style') ?? '';
const press = (key: string) =>
  act(() => {
    document.body
      .querySelector('[data-slot="image-viewer"]')
      ?.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
  });

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('ImageViewer', () => {
  it('renders nothing while closed and the first image when open', () => {
    const closed = render(<ImageViewer images={images} open={false} testId="iv" />);
    expect(q('image')).toBeNull();
    closed.unmount();
    render(<Host />);
    expect(q('image')?.getAttribute('src')).toBe(images[0]?.src);
    expect(q('image')?.getAttribute('alt')).toBe('A');
    expect(q('caption')?.textContent).toContain('First');
  });

  it('takes a single url and hides the list controls', () => {
    render(<Host images="https://cdn.test/only.png" />);
    expect(q('counter')).toBeNull();
    expect(q('next')).toBeNull();
    expect(q('thumb-0')).toBeNull();
  });

  it('refuses a script url', () => {
    render(<Host images={['javascript:alert(1)']} />);
    expect(q('image')).toBeNull();
  });

  it('moves between images with the buttons, the keys and the thumbnails, and says where it is', () => {
    const onIndex = vi.fn();
    render(<Host onIndex={onIndex} />);
    expect(q('counter')?.textContent?.trim()).toBe('1 of 3');
    click('next');
    expect(q('image')?.getAttribute('alt')).toBe('B');
    expect(onIndex).toHaveBeenLastCalledWith(1);
    press('ArrowRight');
    expect(q('image')?.getAttribute('alt')).toBe('C');
    click('thumb-0');
    expect(q('image')?.getAttribute('alt')).toBe('A');
  });

  it('stops at the ends unless it loops', () => {
    const { unmount } = render(<Host />);
    expect(q('previous')?.hasAttribute('disabled')).toBe(true);
    click('thumb-2');
    expect(q('next')?.hasAttribute('disabled')).toBe(true);
    unmount();
    render(<Host loop />);
    expect(q('previous')?.hasAttribute('disabled')).toBe(false);
    click('previous');
    expect(q('image')?.getAttribute('alt')).toBe('C');
  });

  it('zooms in and out within the limits and shows the level', () => {
    render(<Host maxZoom={2} />);
    expect(q('zoom-level')?.textContent).toBe('100%');
    expect(q('zoom-out')?.hasAttribute('disabled')).toBe(true);
    click('zoom-in');
    expect(q('zoom-level')?.textContent).toBe('150%');
    click('zoom-in');
    expect(q('zoom-level')?.textContent).toBe('200%');
    expect(q('zoom-in')?.hasAttribute('disabled')).toBe(true);
    click('zoom-out');
    expect(q('zoom-level')?.textContent).toBe('150%');
  });

  it('rotates, flips and resets', () => {
    render(<Host />);
    click('flip-x');
    expect(style()).toContain('scale(-1, 1)');
    click('flip-y');
    expect(style()).toContain('scale(-1, -1)');
    click('rotate-right');
    expect(style()).toContain('rotate(90deg)');
    click('rotate-left');
    click('rotate-left');
    expect(style()).toContain('rotate(270deg)');
    click('reset');
    expect(style()).toContain('rotate(0deg)');
    expect(style()).toContain('scale(1, 1)');
  });

  it('flips the screen axis the user sees after a quarter turn', () => {
    render(<Host />);
    click('rotate-right');
    click('flip-x');
    // The picture is turned, so the screen's horizontal flip is the picture's vertical one.
    expect(style()).toContain('scale(1, -1)');
  });

  it('starts the next image fitted and unrotated', () => {
    render(<Host />);
    click('rotate-right');
    click('zoom-in');
    click('next');
    expect(style()).toContain('rotate(0deg)');
    expect(q('zoom-level')?.textContent).toBe('100%');
  });

  it('zooms with the keys', () => {
    render(<Host />);
    press('+');
    expect(q('zoom-level')?.textContent).toBe('150%');
    press('0');
    expect(q('zoom-level')?.textContent).toBe('100%');
  });

  it('shows only the actions asked for', () => {
    render(<Host actions={['download']} />);
    expect(q('download')).not.toBeNull();
    expect(q('zoom-in')).toBeNull();
    expect(q('rotate-left')).toBeNull();
    expect(q('close')).not.toBeNull();
  });

  it('downloads the shown image under its name', async () => {
    const saved: string[] = [];
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement
    ) {
      saved.push(this.download);
    });
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Promise.reject(new Error('cors')))
    );
    render(<Host />);
    await act(async () => q('download')?.click());
    expect(saved).toEqual(['a.png']);
  });

  it('shows a message when the picture cannot load', () => {
    render(<Host />);
    fireEvent.error(q('image') as HTMLElement);
    expect(document.body.querySelector('[role="alert"]')?.textContent).toContain(
      'could not be loaded'
    );
  });

  it('closes with the close button', () => {
    const onOpenChange = vi.fn();
    render(<Host onOpenChange={onOpenChange} />);
    click('close');
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it('uses the given labels', () => {
    render(<Host labels={{ zoomIn: 'Agrandir' }} />);
    expect(q('zoom-in')?.getAttribute('aria-label')).toBe('Agrandir');
  });
});
