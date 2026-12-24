import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { useState, type ReactElement } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import type { MediaValue } from '@/types/media';
import { BaseImageUpload } from './BaseImageUpload';
import type { BaseImageUploadProps } from './types';

// Behavior of the single-image field: picking, replacing, clearing and validating a file.

const existing: MediaValue = {
  file: null,
  tempUrl: '',
  mediaId: 'm1',
  initialUrl: 'https://cdn.test/old.png',
  isChanged: false,
  wasRemoved: false,
};

const png = (name = 'new.png') => new File(['x'], name, { type: 'image/png' });

let counter = 0;
const messages = vi.hoisted<string[]>(() => []);
// Records what each message says instead of showing it.
vi.mock('sonner', () => {
  const capture = (content: ReactElement<{ body?: string; title?: string }>) =>
    messages.push(content.props.body || content.props.title || '');
  return { toast: { info: capture, success: capture, warning: capture, error: capture } };
});

/** Renders the field the way a parent does: it keeps the value and records every change. */
const mount = (props: Partial<BaseImageUploadProps> = {}) => {
  const emitted: (MediaValue | null)[] = [];
  function Host() {
    const [value, setValue] = useState<MediaValue | null>(
      'value' in props ? (props.value ?? null) : existing
    );
    return (
      <BaseImageUpload
        testId="iu"
        sizePreset="avatar"
        {...props}
        value={value}
        onValueChange={(next) => {
          emitted.push(next);
          setValue(next);
        }}
      />
    );
  }
  render(<Host />);
  return emitted;
};

const fileInput = () => document.querySelector('input[type="file"]') as HTMLInputElement;
const pick = (file: File) => fireEvent.change(fileInput(), { target: { files: [file] } });
const drop = (file: File) =>
  fireEvent.drop(screen.getByTestId('iu'), { dataTransfer: { types: ['Files'], files: [file] } });

beforeEach(() => {
  counter = 0;
  URL.createObjectURL = vi.fn(() => `blob:test-${++counter}`);
  URL.revokeObjectURL = vi.fn();
});

afterEach(() => {
  messages.length = 0;
  vi.restoreAllMocks();
});

describe('BaseImageUpload', () => {
  it('replaces the image with the picked file and marks the old one for removal', () => {
    const emitted = mount();
    const file = png();

    pick(file);

    expect(emitted).toEqual([
      {
        file,
        tempUrl: 'blob:test-1',
        fileName: 'new.png',
        mediaId: null,
        initialUrl: 'https://cdn.test/old.png',
        isChanged: true,
        wasRemoved: true,
      },
    ]);
  });

  it('revokes the previous temporary url when a second file replaces the first', () => {
    const emitted = mount({ value: null });
    pick(png('a.png'));
    pick(png('b.png'));

    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:test-1');
    expect(emitted.map((value) => value?.tempUrl)).toEqual(['blob:test-1', 'blob:test-2']);
  });

  it('clears the image but keeps the initial url so the server can remove it', () => {
    const emitted = mount();

    fireEvent.click(screen.getByTestId('iu-remove'));

    expect(emitted).toEqual([
      {
        file: null,
        tempUrl: '',
        mediaId: null,
        initialUrl: 'https://cdn.test/old.png',
        isChanged: true,
        wasRemoved: true,
      },
    ]);
  });

  it('rejects an invalid file with a toast and emits nothing', () => {
    const emitted = mount();

    pick(new File(['x'], 'a.bin', { type: 'application/x-unknown' }));

    expect(messages).toEqual(['File "a.bin" has an invalid file type.']);
    expect(emitted).toEqual([]);
  });

  it('uses its labels for the validation messages too', () => {
    mount({ labels: { invalidType: 'نوع غير مقبول {name}' } });

    pick(new File(['x'], 'a.bin', { type: 'application/x-unknown' }));

    expect(messages).toEqual(['نوع غير مقبول a.bin']);
  });

  it('ignores files and clearing while disabled', () => {
    const emitted = mount({ disabled: true });

    fireEvent.click(screen.getByTestId('iu-remove'));
    drop(png());

    expect(emitted).toEqual([]);
  });

  it('drops a file the same way as picking one', () => {
    const emitted = mount();
    const file = png('dropped.png');

    drop(file);

    expect(emitted[0]).toMatchObject({ file, fileName: 'dropped.png', wasRemoved: true });
  });

  it('shows the picked image as the preview', () => {
    mount({ value: null });

    pick(png());

    expect(screen.getByRole('img', { name: 'Upload preview' })).toHaveAttribute(
      'src',
      'blob:test-1'
    );
  });

  describe('dropzone', () => {
    const dt = (files: File[] = [], items: unknown[] = []) => ({
      dataTransfer: { types: ['Files'], files, items, dropEffect: 'none' },
    });
    const zone = () => screen.getByTestId('iu');

    it('shows the active state while dragging and clears it on leave', () => {
      mount();
      fireEvent.dragEnter(zone(), dt());
      expect(zone().getAttribute('data-drop-state')).toBe('active');
      expect(zone().querySelector('[data-slot="drop-overlay"]')).not.toBeNull();
      fireEvent.dragLeave(zone(), dt());
      expect(zone().getAttribute('data-drop-state')).toBe('idle');
      expect(zone().querySelector('[data-slot="drop-overlay"]')).toBeNull();
    });

    it('shows reject for a type the field does not take', () => {
      mount();
      fireEvent.dragEnter(zone(), dt([], [{ kind: 'file', type: 'application/pdf' }]));
      expect(zone().getAttribute('data-drop-state')).toBe('reject');
    });

    it('ignores drag and drop when disabled', () => {
      const emitted = mount({ disabled: true });
      fireEvent.dragEnter(zone(), dt());
      expect(zone().getAttribute('data-drop-state')).toBe('idle');
      fireEvent.drop(zone(), dt([png()]));
      expect(emitted).toHaveLength(0);
    });

    it('reports a dropped file that is not allowed and keeps the value', () => {
      const emitted = mount();
      fireEvent.drop(zone(), dt([new File(['x'], 'a.pdf', { type: 'application/pdf' })]));
      expect(emitted).toHaveLength(0);
      expect(messages).toHaveLength(1);
    });
  });
});
