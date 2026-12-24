import { describe, it, expect, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import type { DragEvent } from 'react';
import { useDropzone, type DropzoneOptions } from './useDropzone';

const dragEvent = (types: string[] = ['Files'], files: File[] = [], items: unknown[] = []) =>
  ({
    dataTransfer: { types, files, items, dropEffect: 'none' },
    preventDefault: vi.fn(),
  }) as unknown as DragEvent;

const png = new File(['x'], 'a.png', { type: 'image/png' });
const setup = (options: Partial<DropzoneOptions> = {}) =>
  renderHook(() => useDropzone({ onDrop: vi.fn(), ...options }));

describe('useDropzone', () => {
  it('stays active until the pointer leaves every child (depth counter)', () => {
    const { result } = setup();
    act(() => result.current.bindings.onDragEnter(dragEvent()));
    act(() => result.current.bindings.onDragEnter(dragEvent())); // entering a child
    act(() => result.current.bindings.onDragLeave(dragEvent())); // leaving the child
    expect(result.current.state).toBe('active');
    act(() => result.current.bindings.onDragLeave(dragEvent()));
    expect(result.current.state).toBe('idle');
  });

  it('ignores drags that carry no files', () => {
    const { result } = setup();
    act(() => result.current.bindings.onDragEnter(dragEvent(['text/plain'])));
    expect(result.current.isDragging).toBe(false);
  });

  it('shows reject for a type that is not allowed and sets dropEffect none', () => {
    const { result } = setup({ allowedTypes: ['image/png'] });
    act(() =>
      result.current.bindings.onDragEnter(
        dragEvent(['Files'], [], [{ kind: 'file', type: 'application/pdf' }])
      )
    );
    expect(result.current.state).toBe('reject');
    const over = dragEvent();
    act(() => result.current.bindings.onDragOver(over));
    expect(over.dataTransfer.dropEffect).toBe('none');
  });

  it('hands the files to onDrop and resets', () => {
    const onDrop = vi.fn();
    const { result } = setup({ onDrop });
    act(() => result.current.bindings.onDragEnter(dragEvent()));
    const drop = dragEvent(['Files'], [png]);
    act(() => result.current.bindings.onDrop(drop));
    expect(onDrop).toHaveBeenCalledWith([png]);
    expect(drop.preventDefault).toHaveBeenCalled();
    expect(result.current.state).toBe('idle');
  });

  it('keeps only maxPerDrop files', () => {
    const onDrop = vi.fn();
    const { result } = setup({ maxPerDrop: 1, onDrop });
    act(() =>
      result.current.bindings.onDrop(dragEvent(['Files'], [png, new File(['y'], 'b.png')]))
    );
    expect(onDrop).toHaveBeenCalledWith([png]);
  });

  it('does nothing while disabled', () => {
    const onDrop = vi.fn();
    const { result } = setup({ disabled: true, onDrop });
    act(() => result.current.bindings.onDragEnter(dragEvent()));
    expect(result.current.state).toBe('idle');
    act(() => result.current.bindings.onDrop(dragEvent(['Files'], [png])));
    expect(onDrop).not.toHaveBeenCalled();
  });
});
