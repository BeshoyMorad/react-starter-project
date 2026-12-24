import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { EmojiPickerPanel } from './EmojiPickerPanel';
import { BaseEmojiPicker } from './BaseEmojiPicker';

vi.mock('./emojiLocales', () => {
  const data = [
    {
      hexcode: '1F600',
      label: 'grinning face',
      unicode: '😀',
      group: 0,
      order: 1,
      tags: ['smile'],
    },
    { hexcode: '1F622', label: 'crying face', unicode: '😢', group: 0, order: 2, tags: ['sad'] },
    {
      hexcode: '1F44B',
      label: 'waving hand',
      unicode: '👋',
      group: 1,
      order: 3,
      tags: ['hello'],
      skins: [{ hexcode: '1F44B-1F3FF', label: 'waving hand: dark skin tone', unicode: '👋🏿' }],
    },
    { hexcode: '1F436', label: 'dog face', unicode: '🐶', group: 3, order: 4 },
  ];
  return { emojiLoaders: { en: () => Promise.resolve({ default: data }) } };
});

const cells = () =>
  Array.from(document.querySelectorAll('[data-emoji]')).map((b) => b.getAttribute('data-emoji'));
const cell = (emoji: string) =>
  Array.from(document.querySelectorAll('[data-emoji]')).find(
    (b) => b.getAttribute('data-emoji') === emoji
  ) as HTMLElement;
const ready = () => screen.findByRole('group', { name: /Smileys|Recently|Animals|People|Search/ });

beforeEach(() => localStorage.clear());

describe('EmojiPickerPanel', () => {
  it('shows a loading state, then the first group', async () => {
    render(<EmojiPickerPanel recent={false} onSelect={vi.fn()} />);
    expect(screen.getByRole('status')).toBeTruthy();
    await ready();
    expect(cells()).toEqual(['😀', '😢']);
  });

  it('switches category', async () => {
    render(<EmojiPickerPanel recent={false} onSelect={vi.fn()} />);
    await ready();
    fireEvent.click(screen.getByTestId('emoji-picker-tab-animals'));
    expect(cells()).toEqual(['🐶']);
  });

  it('searches names and tags, and says when nothing matches', async () => {
    render(<EmojiPickerPanel recent={false} onSelect={vi.fn()} />);
    await ready();
    const search = screen.getByRole('searchbox');
    fireEvent.change(search, { target: { value: 'hello' } });
    expect(cells()).toEqual(['👋']);
    fireEvent.change(search, { target: { value: 'zzz' } });
    expect(cells()).toEqual([]);
    expect(screen.getByText('No emojis found')).toBeTruthy();
  });

  it('calls onSelect with the name and code', async () => {
    const onSelect = vi.fn();
    render(<EmojiPickerPanel recent={false} onSelect={onSelect} />);
    await ready();
    fireEvent.click(cell('😢'));
    expect(onSelect).toHaveBeenCalledWith({ emoji: '😢', label: 'crying face', hexcode: '1F622' });
  });

  it('applies the skin tone to the grid and reports the change', async () => {
    const onSkinToneChange = vi.fn();
    render(
      <EmojiPickerPanel recent={false} onSelect={vi.fn()} onSkinToneChange={onSkinToneChange} />
    );
    await ready();
    fireEvent.click(screen.getByTestId('emoji-picker-tab-people'));
    fireEvent.click(screen.getByTestId('emoji-picker-tone-5'));
    expect(cells()).toEqual(['👋🏿']);
    expect(onSkinToneChange).toHaveBeenCalledWith(5);
  });

  it('remembers chosen emojis and opens on them', async () => {
    const first = render(<EmojiPickerPanel onSelect={vi.fn()} />);
    await ready();
    fireEvent.click(cell('😢'));
    first.unmount();
    render(<EmojiPickerPanel onSelect={vi.fn()} />);
    await ready();
    expect(cells()).toEqual(['😢']);
    expect(screen.getByTestId('emoji-picker-tab-recent')).toBeTruthy();
  });

  it('does not remember when recent is off', async () => {
    render(<EmojiPickerPanel recent={false} onSelect={vi.fn()} />);
    await ready();
    fireEvent.click(cell('😢'));
    expect(localStorage.getItem('emoji-picker:recent')).toBeNull();
  });

  it('hides excluded emojis and marks the chosen one', async () => {
    render(<EmojiPickerPanel recent={false} exclude={['😀']} value="😢" onSelect={vi.fn()} />);
    await ready();
    expect(cells()).toEqual(['😢']);
    expect(cell('😢').getAttribute('aria-pressed')).toBe('true');
  });

  it('moves with the arrow keys', async () => {
    render(<EmojiPickerPanel recent={false} onSelect={vi.fn()} />);
    const grid = await ready();
    cell('😀').focus();
    fireEvent.keyDown(grid, { key: 'ArrowRight' });
    expect(document.activeElement).toBe(cell('😢'));
  });
});

describe('BaseEmojiPicker', () => {
  it('shows the placeholder, then the chosen emoji', () => {
    const { rerender } = render(
      <BaseEmojiPicker testId="ep" recent={false} onValueChange={vi.fn()} />
    );
    expect(screen.getByTestId('ep').textContent).toContain('Pick an emoji');
    rerender(<BaseEmojiPicker testId="ep" recent={false} value="😀" onValueChange={vi.fn()} />);
    expect(screen.getByTestId('ep').textContent).toContain('😀');
  });

  it('clears the emoji, only when clearable and editable', async () => {
    const onValueChange = vi.fn();
    const { rerender } = render(
      <BaseEmojiPicker
        testId="ep"
        recent={false}
        value="😀"
        clearable
        onValueChange={onValueChange}
      />
    );
    await userEvent.click(screen.getByTestId('ep-clear'));
    expect(onValueChange).toHaveBeenCalledWith('');
    for (const extra of [{ clearable: false }, { disabled: true }, { readOnly: true }]) {
      rerender(
        <BaseEmojiPicker
          testId="ep"
          recent={false}
          value="😀"
          clearable
          onValueChange={vi.fn()}
          {...extra}
        />
      );
      expect(screen.queryByTestId('ep-clear')).toBeNull();
    }
  });

  it('is not openable when read only', () => {
    render(<BaseEmojiPicker testId="ep" recent={false} readOnly onValueChange={vi.fn()} />);
    expect((screen.getByTestId('ep') as HTMLButtonElement).disabled).toBe(true);
  });
});
