import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { BaseSlider } from './BaseSlider';
import type { BaseSliderProps } from './types';

const setup = (props: Partial<BaseSliderProps> = {}) => {
  const onValueChange = vi.fn();
  render(<BaseSlider testId="s" onValueChange={onValueChange} {...props} />);
  return onValueChange;
};
const thumbs = () => screen.getAllByRole('slider');
const press = (index: number, key: string) => {
  const thumb = thumbs()[index]!;
  thumb.focus();
  fireEvent.keyDown(thumb, { key });
};

describe('BaseSlider', () => {
  it('is a single slider for a number', () => {
    const onValueChange = setup({ value: 20 });
    expect(thumbs()).toHaveLength(1);
    press(0, 'ArrowRight');
    expect(onValueChange).toHaveBeenCalledWith(21);
  });

  it('is a range for an array, and for `range` without a value', () => {
    setup({ value: [10, 60] });
    expect(thumbs()).toHaveLength(2);
  });

  it('starts a range at both ends of min and max', () => {
    setup({ range: true, min: 5, max: 50 });
    expect(thumbs().map((thumb) => thumb.getAttribute('aria-valuenow'))).toEqual(['5', '50']);
  });

  it('emits the whole range, keeping the other end', () => {
    const onValueChange = setup({ value: [10, 60], step: 5 });
    press(1, 'ArrowLeft');
    expect(onValueChange).toHaveBeenCalledWith([10, 55]);
  });

  it('keeps thumbs minStepsBetweenThumbs apart', () => {
    const onValueChange = setup({ value: [10, 12], minStepsBetweenThumbs: 2 });
    press(0, 'ArrowRight');
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('follows the step and clamps a value outside min and max', () => {
    const onValueChange = setup({ value: 500, min: 0, max: 100, step: 10 });
    expect(thumbs()[0]).toHaveAttribute('aria-valuenow', '100');
    press(0, 'ArrowLeft');
    expect(onValueChange).toHaveBeenCalledWith(90);
  });

  it.each([{ disabled: true }, { readOnly: true }])('changes nothing when %o', (flag) => {
    const onValueChange = setup({ value: 20, ...flag });
    press(0, 'ArrowRight');
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('shows the value, formatted, for one thumb and for a range', () => {
    setup({ value: 20, showValue: true, formatValue: (v) => `${v}%` });
    expect(screen.getByRole('status')).toHaveTextContent('20%');
  });

  it('shows both ends of a range', () => {
    setup({ value: [10, 60], showValue: true, formatValue: (v) => `$${v}` });
    expect(screen.getByRole('status')).toHaveTextContent('$10 – $60');
  });

  it('reads formatted values and thumb names to a screen reader', () => {
    setup({ value: [10, 60], formatValue: (v) => `${v} USD` });
    expect(thumbs().map((thumb) => thumb.getAttribute('aria-valuetext'))).toEqual([
      '10 USD',
      '60 USD',
    ]);
    expect(thumbs().map((thumb) => thumb.getAttribute('aria-label'))).toEqual([
      'Minimum',
      'Maximum',
    ]);
  });

  it('draws marks: every step, labelled ones, and none when there would be too many', () => {
    const { unmount } = render(
      <BaseSlider testId="a" value={2} min={0} max={4} marks onValueChange={vi.fn()} />
    );
    expect(document.querySelector('[data-slot="slider-marks"]')).toHaveTextContent('01234');
    unmount();
    const labelled = render(
      <BaseSlider
        testId="b"
        value={0}
        marks={[
          { value: 0, label: 'Low' },
          { value: 100, label: 'High' },
        ]}
        onValueChange={vi.fn()}
      />
    );
    expect(document.querySelector('[data-slot="slider-marks"]')).toHaveTextContent('LowHigh');
    labelled.unmount();
    render(<BaseSlider testId="c" value={0} min={0} max={1000} marks onValueChange={vi.fn()} />);
    expect(document.querySelector('[data-slot="slider-marks"]')).toBeNull();
  });

  it('labels only some ticks when there are many, so the labels do not overlap', () => {
    setup({ value: 0, min: 0, max: 1000, step: 50, marks: true });
    const marks = document.querySelector('[data-slot="slider-marks"]')!;
    expect(marks.children).toHaveLength(21);
    expect(marks).toHaveTextContent('02004006008001000');
  });

  it('passes the orientation and direction to the control', () => {
    setup({ value: 20, orientation: 'vertical', dir: 'rtl' });
    const root = document.querySelector('[data-slot="slider"]')!;
    expect(root).toHaveAttribute('data-orientation', 'vertical');
    expect(root).toHaveAttribute('dir', 'rtl');
  });

  it('takes the test id and marks invalid', () => {
    setup({ value: 20, testId: 'volume', 'aria-invalid': true });
    expect(screen.getByTestId('volume')).toHaveAttribute('aria-invalid', 'true');
  });
});
