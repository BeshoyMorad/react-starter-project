import { describe, it, expect } from 'vitest';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useForm, type UseFormReturn } from 'react-hook-form';
import { Form } from '@/components/ui/form';
import { BaseEditor } from './BaseEditor';
import { Editor } from './Editor';

const content = () => document.querySelector('.ProseMirror') as HTMLElement;

describe('BaseEditor', () => {
  it('shows the given HTML and follows a new value from outside', async () => {
    const { rerender } = render(
      <BaseEditor testId="ed" value="<p>Hello</p>" onValueChange={() => {}} />
    );
    expect(content()).toHaveTextContent('Hello');

    rerender(<BaseEditor testId="ed" value="<p>Bye</p>" onValueChange={() => {}} />);

    await waitFor(() => expect(content()).toHaveTextContent('Bye'));
  });

  it('hides the toolbar and stops editing while read-only', () => {
    render(<BaseEditor testId="ed" value="<p>Text</p>" onValueChange={() => {}} readOnly />);

    expect(screen.queryByTestId('ed-bold-btn')).not.toBeInTheDocument();
    expect(content()).toHaveAttribute('contenteditable', 'false');
  });

  it('names every toolbar button for screen readers', () => {
    render(<BaseEditor testId="ed" value="" onValueChange={() => {}} />);

    expect(screen.getByRole('button', { name: 'Bold (Ctrl+B)' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Link' })).toBeInTheDocument();
  });
});

describe('EditorToolbar labels', () => {
  const popoverText = async (labels?: Record<string, string>) => {
    render(<BaseEditor testId="ed" value="" onValueChange={() => {}} toolbarLabels={labels} />);
    await userEvent.click(screen.getByTestId('ed-link-btn'));
    return document.body.textContent ?? '';
  };

  it('uses English defaults in the link popover', async () => {
    const text = await popoverText();
    expect(text).toContain('Insert or Edit Link');
    expect(text).toContain('Apply');
  });

  it('uses the given labels', async () => {
    const text = await popoverText({ linkTitle: 'إدراج رابط', linkApply: 'تطبيق' });
    expect(text).toContain('إدراج رابط');
    expect(text).toContain('تطبيق');
  });
});

describe('Field.Editor', () => {
  it('shows a value the form sets and starts from the form default', async () => {
    const ref: { form?: UseFormReturn<{ body: string }> } = {};
    function Host() {
      const form = useForm({ defaultValues: { body: '<p>Draft</p>' } });
      ref.form = form;
      return (
        <Form form={form} onSubmit={() => {}}>
          <Editor name="body" testId="body" />
        </Form>
      );
    }
    render(<Host />);
    expect(content()).toHaveTextContent('Draft');

    act(() => ref.form!.setValue('body', '<p>From the form</p>'));

    await waitFor(() => expect(content()).toHaveTextContent('From the form'));
  });
});
