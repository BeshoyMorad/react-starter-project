import { describe, it, expect, afterEach, vi } from 'vitest';
import { useState, type ReactElement } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import type { MediaValue } from '@/types/media';
import { BaseFileUpload } from './file-upload/BaseFileUpload';
import { BaseImageUpload } from './image-upload/BaseImageUpload';
import { FileUpload } from './file-upload/FileUpload';
import { ImageUpload } from './image-upload/ImageUpload';
import type { BaseFileUploadProps } from './file-upload/types';
import { TextAreaWithMedia } from './textarea/TextAreaWithMedia';
import { useForm } from 'react-hook-form';
import { Form } from '@/components/ui/form';

// Upload components take their UI text through a `labels` prop with English defaults.

const media = (name: string): MediaValue => ({
  file: null,
  tempUrl: '',
  mediaId: null,
  initialUrl: `https://cdn.test/${name}`,
  isChanged: true,
  wasRemoved: false,
  fileName: name,
});

const messages = vi.hoisted<string[]>(() => []);
// Records what each message says instead of showing it.
vi.mock('sonner', () => {
  const capture = (content: ReactElement<{ body?: string; title?: string }>) =>
    messages.push(content.props.body || content.props.title || '');
  return { toast: { info: capture, success: capture, warning: capture, error: capture } };
});

afterEach(() => {
  messages.length = 0;
});

const makeFiles = (count: number) =>
  Array.from({ length: count }, (_, i) => new File(['x'], `f${i}.png`, { type: 'image/png' }));

/** The file input is disabled at the limit, so the limit message is reached by dropping files. */
const dropFiles = (testId: string, count: number) =>
  fireEvent.drop(screen.getAllByTestId(testId).at(-1)!, {
    dataTransfer: { types: ['Files'], files: makeFiles(count) },
  });

/** A file upload whose parent keeps the list, recording every change. */
const mountFiles = (props: Partial<BaseFileUploadProps> = {}) => {
  const emitted: MediaValue[][] = [];
  function Host() {
    const [value, setValue] = useState<MediaValue[]>(props.value ?? []);
    return (
      <BaseFileUpload
        testId="fu"
        {...props}
        value={value}
        onValueChange={(next) => {
          emitted.push(next);
          setValue(next);
        }}
      />
    );
  }
  const view = render(<Host />);
  return { emitted, unmount: view.unmount };
};

describe('BaseFileUpload labels', () => {
  const value = [media('a.png')];

  it('uses English defaults for the preview, the remove button and the limit message', () => {
    mountFiles({ value, maxFiles: 1 });

    expect(screen.getByRole('img')).toHaveAttribute('alt', 'File preview');
    expect(screen.getByTestId('fu-remove-0')).toHaveAttribute('aria-label', 'Remove file');

    dropFiles('fu', 1);
    expect(messages).toEqual(['You can only upload up to 1 files.']);
  });

  it('uses the given labels, including the interpolated messages', () => {
    const labels = {
      remove: 'حذف',
      preview: 'معاينة',
      maxFiles: 'الحد {max}',
      remainingSlots: 'متبقي {count}',
    };
    const first = mountFiles({ value, maxFiles: 2, labels });

    expect(screen.getByRole('img')).toHaveAttribute('alt', 'معاينة');
    expect(screen.getByTestId('fu-remove-0')).toHaveAttribute('aria-label', 'حذف');

    dropFiles('fu', 3);
    expect(messages).toEqual(['متبقي 1']);
    first.unmount();

    mountFiles({ value, maxFiles: 1, labels });
    dropFiles('fu', 1);
    expect(messages).toEqual(['متبقي 1', 'الحد 1']);
  });
});

describe('validation messages reach the toast', () => {
  it('BaseFileUpload uses the given invalidType label', () => {
    mountFiles({ labels: { invalidType: 'نوع غير مقبول {name}' } });
    fireEvent.drop(screen.getByTestId('fu'), {
      dataTransfer: {
        types: ['Files'],
        files: [new File(['x'], 'a.bin', { type: 'application/x-unknown' })],
      },
    });
    expect(messages).toEqual(['نوع غير مقبول a.bin']);
  });
});

describe('BaseFileUpload rows', () => {
  it('marks a server file as removed when its remove button is clicked', () => {
    const { emitted } = mountFiles({ value: [media('a.png')] });
    expect(screen.getByTestId('fu-item-0')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('fu-remove-0'));

    expect(emitted[0]?.[0]).toMatchObject({
      initialUrl: 'https://cdn.test/a.png',
      wasRemoved: true,
    });
    expect(screen.queryByTestId('fu-item-0')).not.toBeInTheDocument();
  });

  it('does not remove while disabled', () => {
    const { emitted } = mountFiles({ disabled: true, value: [media('a.png')] });
    fireEvent.click(screen.getByTestId('fu-remove-0'));
    expect(emitted).toEqual([]);
  });

  it('adds picked files with a preview for images', () => {
    URL.createObjectURL = vi.fn(() => 'blob:x');
    const { emitted } = mountFiles();
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;

    fireEvent.change(input, { target: { files: makeFiles(2) } });

    expect(emitted[0]?.map((item) => [item.fileName, item.tempUrl, item.isChanged])).toEqual([
      ['f0.png', 'blob:x', true],
      ['f1.png', 'blob:x', true],
    ]);
  });
});

describe('BaseImageUpload labels', () => {
  const props = {
    testId: 'iu',
    value: media('a.png'),
    onValueChange: () => {},
    sizePreset: 'avatar' as const,
  };

  it('uses English defaults', () => {
    render(<BaseImageUpload {...props} />);
    expect(screen.getByRole('img')).toHaveAttribute('alt', 'Upload preview');
    expect(screen.getByRole('button', { name: 'Remove image' })).toBeInTheDocument();
    expect(screen.getByText('Change')).toBeInTheDocument();
  });

  it('uses the given labels', () => {
    render(
      <BaseImageUpload {...props} labels={{ preview: 'معاينة', remove: 'حذف', change: 'تغيير' }} />
    );
    expect(screen.getByRole('img')).toHaveAttribute('alt', 'معاينة');
    expect(screen.getByRole('button', { name: 'حذف' })).toBeInTheDocument();
    expect(screen.getByText('تغيير')).toBeInTheDocument();
    expect(screen.queryByText('Change')).not.toBeInTheDocument();
  });
});

describe('TextAreaWithMedia labels', () => {
  function Message(props: { labels?: Record<string, string> }) {
    const form = useForm({ defaultValues: { text: '', media: [] } });
    return (
      <Form form={form} onSubmit={() => {}}>
        <TextAreaWithMedia testId="msg" textAreaName="text" mediaName="media" {...props} />
      </Form>
    );
  }
  const pickFiles = (count: number) =>
    fireEvent.change(document.querySelector('input[type="file"]') as HTMLInputElement, {
      target: { files: makeFiles(count) },
    });

  it('uses English defaults for the limit message and the attach button', () => {
    URL.createObjectURL = vi.fn(() => 'blob:x');
    render(<Message />);
    expect(screen.getByRole('button', { name: 'Attach files' })).toBeInTheDocument();

    pickFiles(6);
    expect(messages).toEqual(['Only 5 more file(s) can be added.']);
  });

  it('uses the given labels', () => {
    URL.createObjectURL = vi.fn(() => 'blob:x');
    render(<Message labels={{ remainingSlots: 'متبقي {count}' }} />);

    pickFiles(6);
    expect(messages).toEqual(['متبقي 5']);
  });

  it('lists the attachments it accepted, and removes one', () => {
    URL.createObjectURL = vi.fn(() => 'blob:x');
    render(<Message />);

    pickFiles(2);
    expect(screen.getByTestId('msg-item-1')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('msg-remove-0'));
    expect(screen.queryByTestId('msg-item-1')).not.toBeInTheDocument();
  });
});

describe('fields pass labels to the base component', () => {
  const labels = { preview: 'معاينة' };

  it('FileUpload', () => {
    render(<FileUpload testId="fu" labels={labels} defaultValue={[media('a.png')]} />);
    expect(screen.getByRole('img')).toHaveAttribute('alt', 'معاينة');
  });

  it('ImageUpload', () => {
    render(<ImageUpload testId="iu" labels={labels} defaultValue={media('a.png')} />);
    expect(screen.getByRole('img')).toHaveAttribute('alt', 'معاينة');
  });
});
