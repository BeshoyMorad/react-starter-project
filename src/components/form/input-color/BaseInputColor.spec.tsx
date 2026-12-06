import { describe, it, expect, vi } from 'vitest';
import { useState, type ReactNode } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BaseInputColor } from './BaseInputColor';
import type { BaseInputColorProps } from './types';

// Behavior of the color field across its variants: typing, validation, picking and the slots.

/** Renders the field the way a parent does, recording every value and validation result. */
const mount = (props: Partial<BaseInputColorProps> = {}) => {
  const values: string[] = [];
  const validations: boolean[] = [];
  function Host() {
    const [value, setValue] = useState<string | undefined>(
      'value' in props ? props.value : '#ff0000'
    );
    return (
      <BaseInputColor
        testId="color"
        {...props}
        value={value}
        onValueChange={(next) => {
          values.push(next);
          setValue(next);
        }}
        onValidate={(valid) => validations.push(valid)}
      />
    );
  }
  render(<Host />);
  return { values, validations };
};

const textInput = () =>
  document.querySelector('input[data-test-id="color"]') as HTMLInputElement | null;
const type = (value: string) => fireEvent.change(textInput()!, { target: { value } });

describe('default variant', () => {
  it('shows the color in the text input and the swatch', () => {
    mount();

    expect(textInput()?.value).toBe('#ff0000');
    expect(screen.getByTestId('color-swatch-trigger').getAttribute('style')).toContain(
      'rgb(255, 0, 0)'
    );
  });

  it('adds the missing # and reports a valid color', () => {
    const { values, validations } = mount();

    type('00ff00');

    expect(values).toEqual(['#00ff00']);
    expect(validations).toEqual([true]);
  });

  it('reports an invalid color and shows the message after the field is touched', () => {
    const { values, validations } = mount();

    type('zzz');

    expect(values).toEqual(['#zzz']);
    expect(validations).toEqual([false]);
    expect(document.body).toHaveTextContent('Please enter a valid hex color (e.g. #3b82f6).');
    expect(textInput()).toHaveAttribute('aria-invalid', 'true');
  });

  it('uses the given error message and validate function', () => {
    mount({
      errorMessage: 'Custom error',
      validate: (value: string) => (value === '#000000' ? 'Too dark' : true),
    });

    type('#000000');
    fireEvent.blur(textInput()!);

    expect(document.body).toHaveTextContent('Custom error');
  });

  it('shows the required message once an empty required field is touched', () => {
    mount({ value: '', required: true });
    expect(document.body).not.toHaveTextContent('Color is required.');

    fireEvent.blur(textInput()!);

    expect(document.body).toHaveTextContent('Color is required.');
  });

  it('does not validate when validate is false', () => {
    mount({ validate: false });

    type('zzz');

    expect(textInput()).not.toHaveAttribute('aria-invalid');
  });

  it('follows aria-invalid when given', () => {
    mount({ 'aria-invalid': true });
    expect(textInput()).toHaveAttribute('aria-invalid', 'true');
  });

  it('renders copy and eyedropper buttons according to props', () => {
    const view = (props: Partial<BaseInputColorProps>) => {
      const { unmount } = render(
        <BaseInputColor testId="color" value="#ff0000" onValueChange={() => {}} {...props} />
      );
      const found = {
        copy: Boolean(screen.queryByTestId('color-copy')),
        dropper: Boolean(screen.queryByTestId('color-eyedropper')),
      };
      unmount();
      return found;
    };
    expect(view({})).toEqual({ copy: true, dropper: false });
    expect(view({ showEyeDropper: true }).dropper).toBe(true);
    expect(view({ showCopy: false }).copy).toBe(false);
  });

  it('normalizes a 3-digit hex for the native picker and copies the color', async () => {
    const writeText = vi.fn(() => Promise.resolve());
    Object.assign(navigator, { clipboard: { writeText } });
    mount({ value: '#abc' });

    expect((document.querySelector('input[type="color"]') as HTMLInputElement).value).toBe(
      '#aabbcc'
    );

    fireEvent.click(screen.getByTestId('color-copy'));
    await waitFor(() => expect(writeText).toHaveBeenCalledWith('#abc'));
  });

  it('emits the value picked in the native color input', () => {
    const { values, validations } = mount();

    fireEvent.change(document.querySelector('input[type="color"]')!, {
      target: { value: '#123456' },
    });

    expect(values).toEqual(['#123456']);
    expect(validations).toEqual([true]);
  });

  it('falls back to defaultValue for the swatch when the text is not a color', () => {
    mount({ value: 'nope', defaultValue: '#0000ff' });
    expect(screen.getByTestId('color-swatch-trigger').getAttribute('style')).toContain(
      'rgb(0, 0, 255)'
    );
  });

  it('lets the actions, swatch and error render props replace their parts', () => {
    mount({
      value: 'zzz',
      required: true,
      renderActions: () => <span data-test-id="custom-actions">actions</span>,
      renderError: () => <span data-test-id="custom-error">error</span>,
    });
    fireEvent.blur(textInput()!);

    expect(screen.getByTestId('custom-actions')).toBeInTheDocument();
    expect(screen.queryByTestId('color-copy')).not.toBeInTheDocument();
    expect(screen.getByTestId('custom-error')).toBeInTheDocument();
  });
});

describe('wheel variant', () => {
  it('shows a wheel trigger, a display circle and no text input by default', () => {
    mount({ variant: 'wheel' });

    expect(screen.getByTestId('color-wheel-trigger')).toBeInTheDocument();
    expect(screen.getByTestId('color-display').getAttribute('style')).toContain('rgb(255, 0, 0)');
    expect(textInput()).toBeNull();
  });

  it('shows the text input when showInput is true', () => {
    const { values } = mount({ variant: 'wheel', showInput: true });
    type('00ff00');
    expect(values).toEqual(['#00ff00']);
  });
});

describe('swatch variant', () => {
  it('shows a swatch trigger and no text input by default', () => {
    mount({ variant: 'swatch', shape: 'circle' });

    expect(screen.getByTestId('color-swatch-trigger')).toHaveClass('rounded-full');
    expect(textInput()).toBeNull();
  });

  it('uses rounded-md for the square shape', () => {
    mount({ variant: 'swatch' });
    expect(screen.getByTestId('color-swatch-trigger')).toHaveClass('rounded-md');
  });
});

describe('renderTrigger', () => {
  it('replaces the whole field and receives the state', () => {
    mount({
      variant: 'wheel',
      renderTrigger: ({ color, isValid, disabled }): ReactNode => (
        <b data-test-id="slot">{`${color}|${isValid}|${disabled}`}</b>
      ),
    });

    expect(screen.getByTestId('slot')).toHaveTextContent('#ff0000|true|false');
    expect(screen.queryByTestId('color-wheel-trigger')).not.toBeInTheDocument();
  });
});

describe('palette popover', () => {
  const openPalette = () => userEvent.click(screen.getByTestId('color-swatch-trigger'));

  it('opens from the swatch and selects a preset', async () => {
    const { values } = mount({ presets: ['#112233', '#445566'] });
    await openPalette();

    await userEvent.click(screen.getByTitle('#445566'));

    expect(values).toEqual(['#445566']);
  });

  it('does not select a preset while readonly', async () => {
    const { values } = mount({ presets: ['#112233'], readOnly: true });
    await openPalette();

    await userEvent.click(screen.getByTitle('#112233'));

    expect(values).toEqual([]);
  });

  it('does not open the native picker when disabled', () => {
    const click = vi.spyOn(HTMLInputElement.prototype, 'click');
    mount({ disabled: true });
    fireEvent.click(screen.getByTestId('color-swatch-trigger'));
    expect(click).not.toHaveBeenCalled();
    click.mockRestore();
  });

  it('uses the given labels per variant', () => {
    const labels = {
      copyHex: 'نسخ',
      chooseColor: 'اختر',
      selectedColor: 'المحدد {color}',
      currentColor: 'الحالي {color}',
      openPalette: 'لوحة',
    };
    const titles = () =>
      [...document.querySelectorAll('[title]')].map((node) => node.getAttribute('title'));

    const a = render(
      <BaseInputColor testId="c" value="#ff0000" onValueChange={() => {}} labels={labels} />
    );
    expect(titles()).toContain('نسخ');
    a.unmount();
    const b = render(
      <BaseInputColor
        testId="c"
        value="#ff0000"
        onValueChange={() => {}}
        labels={labels}
        variant="wheel"
      />
    );
    expect(titles()).toEqual(expect.arrayContaining(['اختر', 'المحدد #ff0000']));
    b.unmount();
    render(
      <BaseInputColor
        testId="c"
        value="#ff0000"
        onValueChange={() => {}}
        labels={labels}
        variant="swatch"
      />
    );
    expect(titles()).toContain('الحالي #ff0000');
    expect(document.body).toHaveTextContent('لوحة');
  });
});
