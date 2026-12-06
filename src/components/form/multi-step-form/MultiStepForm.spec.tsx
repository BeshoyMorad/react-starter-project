import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as yup from 'yup';
import { Field } from '@/components/form';
import { MultiStepForm } from './MultiStepForm';
import type { StepDefinition } from './types';

const steps: StepDefinition[] = [
  {
    title: 'Account',
    fields: ['email'],
    schema: yup.object({ email: yup.string().required('Email is required') }),
  },
  {
    title: 'Profile',
    fields: ['name'],
    schema: yup.object({ name: yup.string().required('Name is required') }),
  },
];

const renderWizard = (onSubmit = vi.fn()) => {
  render(
    <MultiStepForm
      testId="wizard"
      steps={steps}
      onSubmit={onSubmit}
      renderStep={(step) =>
        step.fields.map((field) => (
          <Field.Text key={field} name={field} testId={field} label={field} />
        ))
      }
    />
  );
  return onSubmit;
};

describe('MultiStepForm', () => {
  it('shows one step at a time and blocks Next until the step is valid', async () => {
    renderWizard();
    expect(screen.getByTestId('email')).toBeVisible();
    expect(screen.getByTestId('name')).not.toBeVisible();

    await userEvent.click(screen.getByTestId('wizard-next-button'));
    expect(await screen.findByText('Email is required')).toBeInTheDocument();
    expect(screen.getByTestId('email')).toBeVisible();

    await userEvent.type(screen.getByTestId('email'), 'a@b.co');
    await userEvent.click(screen.getByTestId('wizard-next-button'));

    await waitFor(() => expect(screen.getByTestId('name')).toBeVisible());
    expect(screen.getByTestId('wizard-step-0-check')).toBeInTheDocument();
  });

  it('goes back, keeps the values, and submits every step once all are valid', async () => {
    const onSubmit = renderWizard();
    await userEvent.type(screen.getByTestId('email'), 'a@b.co');
    await userEvent.click(screen.getByTestId('wizard-next-button'));
    await waitFor(() => expect(screen.getByTestId('name')).toBeVisible());

    await userEvent.click(screen.getByTestId('wizard-back-button'));
    expect(screen.getByTestId('email')).toHaveValue('a@b.co');
    await userEvent.click(screen.getByTestId('wizard-next-button'));
    await waitFor(() => expect(screen.getByTestId('name')).toBeVisible());

    await userEvent.type(screen.getByTestId('name'), 'Sara');
    await userEvent.click(screen.getByTestId('wizard-submit-button'));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ email: 'a@b.co', name: 'Sara' }));
  });

  it('names the steps in the indicator', () => {
    renderWizard();
    expect(screen.getByRole('button', { name: 'Step 2: Profile' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Form steps' })).toBeInTheDocument();
  });
});
