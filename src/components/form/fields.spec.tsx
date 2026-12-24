import { describe, it, expect } from 'vitest';
import { useEffect, useState, type ComponentType } from 'react';
import { act, fireEvent, render, screen, waitFor, type RenderResult } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useForm, type UseFormReturn } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Form } from '@/components/ui/form';
import { Field } from '@/components/form';

// Every field, in the three ways a page binds it: `name` in a form, `value` + `onValueChange`
// alone, and both.

interface FieldCase {
  field: ComponentType<Record<string, unknown>>;
  props?: Record<string, unknown>;
  schema: yup.AnySchema;
  /** What an untouched field holds: what the user sees, never `undefined` for a toggle or list. */
  empty: unknown;
  /** Changes the value the way a user does. */
  act: () => Promise<void>;
  /** The value after `act`. */
  typed: unknown;
  /** A value set from code (the form or the parent's state). */
  pushed: unknown;
  /** What the control shows, to compare with `pushed`. */
  shown: () => unknown;
  shownPushed: unknown;
}

const options = [
  { value: 'a', label: 'A' },
  { value: 'b', label: 'B' },
];
const control = () => screen.getByTestId('field');
const input = () => (control().tagName === 'INPUT' ? control() : control().querySelector('input'))!;
const inputValue = () => (input() as HTMLInputElement).value;
const typeInto = (text: string) => async () => {
  await userEvent.type(input(), text);
};
const states = (role: string) => () =>
  screen.getAllByRole(role).map((el) => el.getAttribute('data-state'));

const cases: Record<string, FieldCase> = {
  Text: {
    field: Field.Text as never,
    schema: yup.string().required(),
    empty: undefined,
    act: typeInto('hello'),
    typed: 'hello',
    pushed: 'pushed',
    shown: inputValue,
    shownPushed: 'pushed',
  },
  Password: {
    field: Field.Password as never,
    schema: yup.string().required(),
    empty: undefined,
    act: typeInto('secret'),
    typed: 'secret',
    pushed: 'pushed',
    shown: inputValue,
    shownPushed: 'pushed',
  },
  Textarea: {
    field: Field.Textarea as never,
    schema: yup.string().required(),
    empty: undefined,
    act: async () => userEvent.type(control(), 'long'),
    typed: 'long',
    pushed: 'pushed',
    shown: () => (control() as HTMLTextAreaElement).value,
    shownPushed: 'pushed',
  },
  Number: {
    field: Field.Number as never,
    schema: yup.number().required(),
    empty: undefined,
    act: async () => {
      await userEvent.type(input(), '42');
      await userEvent.tab();
    },
    typed: 42,
    pushed: 7,
    shown: inputValue,
    shownPushed: '7',
  },
  Checkbox: {
    field: Field.Checkbox as never,
    props: { label: 'Agree' },
    schema: yup.boolean().oneOf([true]).required(),
    empty: false,
    act: async () => userEvent.click(screen.getByRole('checkbox')),
    typed: true,
    pushed: true,
    shown: states('checkbox'),
    shownPushed: ['checked'],
  },
  Switch: {
    field: Field.Switch as never,
    props: { label: 'On' },
    schema: yup.boolean().required(),
    empty: false,
    act: async () => userEvent.click(screen.getByRole('switch')),
    typed: true,
    pushed: true,
    shown: states('switch'),
    shownPushed: ['checked'],
  },
  Slider: {
    field: Field.Slider as never,
    props: { label: 'Volume' },
    schema: yup.number().required(),
    empty: 0,
    act: async () => {
      const thumb = screen.getByRole('slider');
      thumb.focus();
      fireEvent.keyDown(thumb, { key: 'ArrowRight' });
    },
    typed: 1,
    pushed: 40,
    shown: () => screen.getByRole('slider').getAttribute('aria-valuenow'),
    shownPushed: '40',
  },
  CheckboxGroup: {
    field: Field.CheckboxGroup as never,
    props: { options },
    schema: yup.array().of(yup.string()).min(1).required(),
    empty: [],
    act: async () => userEvent.click(screen.getAllByRole('checkbox')[1]!),
    typed: ['b'],
    pushed: ['a'],
    shown: states('checkbox'),
    shownPushed: ['checked', 'unchecked'],
  },
  RadioGroup: {
    field: Field.RadioGroup as never,
    props: { options },
    schema: yup.string().required(),
    empty: undefined,
    act: async () => userEvent.click(screen.getAllByRole('radio')[1]!),
    typed: 'b',
    pushed: 'a',
    shown: states('radio'),
    shownPushed: ['checked', 'unchecked'],
  },
  Otp: {
    field: Field.Otp as never,
    props: { length: 4 },
    schema: yup.string().length(4).required(),
    empty: '',
    act: typeInto('1234'),
    typed: '1234',
    pushed: '9876',
    shown: inputValue,
    shownPushed: '9876',
  },
  Phone: {
    field: Field.Phone as never,
    schema: yup.string().required(),
    empty: '',
    act: typeInto('5551234567'),
    typed: '+15551234567',
    pushed: '+201001234567',
    shown: inputValue,
    shownPushed: '1001234567',
  },
  TagsInput: {
    field: Field.TagsInput as never,
    schema: yup.array().of(yup.string()).min(1).required(),
    empty: [],
    act: async () => {
      await userEvent.type(input(), 'vue{Enter}');
    },
    typed: ['vue'],
    pushed: ['x', 'y'],
    shown: () => control().textContent,
    shownPushed: 'xy',
  },
  Color: {
    field: Field.Color as never,
    schema: yup.string().required(),
    // The field's default colour is what the user sees, so it is also the form's value.
    empty: '#3b82f6',
    act: async () => {
      fireEvent.change(control(), { target: { value: '#ff0000' } });
    },
    typed: '#ff0000',
    pushed: '#00ff00',
    shown: inputValue,
    shownPushed: '#00ff00',
  },
};

function renderInForm(c: FieldCase, extra: Record<string, unknown> = {}, defaultValues = {}) {
  const ref: { form?: UseFormReturn<{ f?: unknown }> } = {};
  function Host() {
    const form = useForm<{ f?: unknown }>({
      resolver: yupResolver(yup.object({ f: c.schema })) as never,
      defaultValues,
    });
    ref.form = form;
    return (
      <Form form={form} onSubmit={() => {}}>
        <c.field name="f" testId="field" {...c.props} {...extra} />
      </Form>
    );
  }
  const view = render(<Host />);
  return { view, form: () => ref.form! };
}

function renderWithModel(c: FieldCase, withName: boolean) {
  const ref: {
    model?: unknown;
    setModel?: (value: unknown) => void;
    form?: UseFormReturn<{ f?: unknown }>;
  } = {};
  function Host() {
    const [model, setModel] = useState<unknown>(undefined);
    const form = useForm<{ f?: unknown }>({
      resolver: yupResolver(yup.object({ f: c.schema })) as never,
    });
    useEffect(() => {
      ref.model = model;
    });
    ref.setModel = setModel;
    ref.form = form;
    const field = (
      <c.field
        {...(withName ? { name: 'f' } : {})}
        testId="field"
        {...c.props}
        value={model}
        onValueChange={setModel}
      />
    );
    return withName ? (
      <Form form={form} onSubmit={() => {}}>
        {field}
      </Form>
    ) : (
      field
    );
  }
  const view: RenderResult = render(<Host />);
  return {
    view,
    model: () => ref.model,
    push: (value: unknown) => act(() => ref.setModel!(value)),
    formValue: () => ref.form!.getValues('f'),
    form: () => ref.form!,
  };
}

describe.each(Object.entries(cases))('Field.%s', (_, c) => {
  it('holds its empty value before the user touches it, and resets to it', async () => {
    const { form } = renderInForm(c);
    expect(form().getValues('f')).toEqual(c.empty);

    await c.act();
    act(() => form().reset());

    await waitFor(() => expect(form().getValues('f')).toEqual(c.empty));
  });

  it('writes what the user enters to the form, with the right type, and validates it', async () => {
    const { form } = renderInForm(c);
    await c.act();

    expect(form().getValues('f')).toEqual(c.typed);
    expect(await act(() => form().trigger())).toBe(true);
  });

  it('shows a value the form sets', async () => {
    const { form } = renderInForm(c);
    act(() => form().setValue('f', c.pushed));

    await waitFor(() => expect(c.shown()).toEqual(c.shownPushed));
  });

  it('starts from the form default values instead of its own empty value', async () => {
    const { form } = renderInForm(c, {}, { f: c.pushed });

    expect(form().getValues('f')).toEqual(c.pushed);
    await waitFor(() => expect(c.shown()).toEqual(c.shownPushed));
  });

  it('works with value + onValueChange alone', async () => {
    const { model, push } = renderWithModel(c, false);
    await c.act();
    expect(model()).toEqual(c.typed);

    push(c.pushed);
    await waitFor(() => expect(c.shown()).toEqual(c.shownPushed));
  });

  it('keeps value and the form in sync when it has both name and value', async () => {
    const { model, push, formValue } = renderWithModel(c, true);
    await c.act();
    expect(model()).toEqual(c.typed);
    expect(formValue()).toEqual(c.typed);

    push(c.pushed);
    await waitFor(() => expect(formValue()).toEqual(c.pushed));
    expect(c.shown()).toEqual(c.shownPushed);
  });

  it('tells the parent about a value the form sets, when it has both name and value', async () => {
    const { model, form } = renderWithModel(c, true);

    act(() => form().setValue('f', c.pushed));

    await waitFor(() => expect(model()).toEqual(c.pushed));
  });
});

describe('Field in a form', () => {
  it('shows the schema error under the field after a failed submit', async () => {
    renderInForm(cases.Text!);
    await userEvent.click(document.body);
    act(() => {
      (screen.getByTestId('field').closest('form') as HTMLFormElement).requestSubmit();
    });

    await waitFor(() =>
      expect(document.querySelector('[data-slot="form-message"]')).not.toBeNull()
    );
    expect(document.querySelector('[data-slot="form-message"]')?.textContent).not.toBe('');
    expect(screen.getByTestId('field')).toHaveAttribute('aria-invalid', 'true');
  });

  it('marks a required field with an asterisk and leaves validation to the schema', () => {
    renderInForm(cases.Text!, { label: 'Name', required: true });

    expect(screen.getByText('Name').closest('label')).toHaveTextContent('*');
    // A native `required` would make the browser block the submit before the schema runs.
    expect(screen.getByTestId('field')).not.toHaveAttribute('required');
  });

  it('passes a required boolean that the user left off', async () => {
    const { form } = renderInForm(cases.Switch!);
    expect(await act(() => form().trigger())).toBe(true);
  });

  it('keeps the DatePicker value empty until a date is chosen, and shows a date the form sets', async () => {
    const { form } = renderInForm({
      ...cases.Text!,
      field: Field.DatePicker as never,
      schema: yup.date().required(),
    });

    expect(form().getValues('f')).toBeNull();
    act(() => form().setValue('f', new Date(2024, 0, 15)));
    await waitFor(() => expect(screen.getByTestId('field')).toHaveTextContent('15 Jan, 2024'));
  });
});
