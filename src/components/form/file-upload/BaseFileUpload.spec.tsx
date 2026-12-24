import { describe, it, expect, afterEach, vi } from 'vitest';
import { useState, type ReactElement } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import type { MediaValue } from '@/types/media';
import { BaseFileUpload } from './BaseFileUpload';
import type { BaseFileUploadProps } from './types';

// Behavior of the multiple-file field: dropping files, limits and the drag state.

const messages = vi.hoisted<string[]>(() => []);
vi.mock('sonner', () => {
  const capture = (content: ReactElement<{ body?: string; title?: string }>) =>
    messages.push(content.props.body || content.props.title || '');
  return { toast: { info: capture, success: capture, warning: capture, error: capture } };
});

const pdf = (name = 'a.pdf') => new File(['x'], name, { type: 'application/pdf' });
const dt = (files: File[] = [], items: unknown[] = []) => ({
  dataTransfer: { types: ['Files'], files, items, dropEffect: 'none' },
});

const mount = (props: Partial<BaseFileUploadProps> = {}) => {
  const emitted: MediaValue[][] = [];
  function Host() {
    const [value, setValue] = useState<MediaValue[]>([]);
    return (
      <BaseFileUpload
        testId="fu"
        allowedTypes={['application/pdf']}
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
  return { emitted, zone: screen.getByTestId('fu') };
};

afterEach(() => {
  messages.length = 0;
});

describe('BaseFileUpload dropzone', () => {
  it('adds every dropped file that is valid', () => {
    const { emitted, zone } = mount();
    fireEvent.drop(zone, dt([pdf('a.pdf'), pdf('b.pdf')]));
    expect(emitted.at(-1)?.map((m) => m.fileName)).toEqual(['a.pdf', 'b.pdf']);
  });

  it('drops invalid files with a message and keeps the valid ones', () => {
    const { emitted, zone } = mount();
    fireEvent.drop(
      zone,
      dt([pdf(), new File(['x'], 'b.exe', { type: 'application/x-msdownload' })])
    );
    expect(emitted.at(-1)?.map((m) => m.fileName)).toEqual(['a.pdf']);
    expect(messages).toHaveLength(1);
  });

  it('stops at maxFiles and says how many fit', () => {
    const { emitted, zone } = mount({ maxFiles: 1 });
    fireEvent.drop(zone, dt([pdf('a.pdf'), pdf('b.pdf')]));
    expect(emitted.at(-1)).toHaveLength(1);
    expect(messages).toHaveLength(1);
  });

  it('shows the drag state, as rejected once the field is full', () => {
    const { zone } = mount({ maxFiles: 1 });
    fireEvent.dragEnter(zone, dt());
    expect(zone.getAttribute('data-drop-state')).toBe('active');
    fireEvent.dragLeave(zone, dt());
    fireEvent.drop(zone, dt([pdf()]));
    fireEvent.dragEnter(zone, dt());
    expect(zone.getAttribute('data-drop-state')).toBe('reject');
  });

  it('ignores a drop when disabled', () => {
    const { emitted, zone } = mount({ disabled: true });
    fireEvent.dragEnter(zone, dt());
    expect(zone.getAttribute('data-drop-state')).toBe('idle');
    fireEvent.drop(zone, dt([pdf()]));
    expect(emitted).toHaveLength(0);
  });
});
