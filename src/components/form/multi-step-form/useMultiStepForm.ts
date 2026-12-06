import { useEffect, useRef, useState } from 'react';
import { useForm, type FieldErrors, type UseFormReturn } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { applyApiErrorToForm, getApiFieldErrors } from '@/utils/apiError';
import type { FormValues, MultiStepFormOptions } from './types';
import {
  loadPersistedData,
  removePersistedData,
  resolveInitialStepState,
  resolvePersistenceConfig,
  saveToStorage,
} from './persistence';

export interface UseMultiStepFormReturn {
  /** The underlying react-hook-form form (values, errors, setValue, ...). */
  form: UseFormReturn<FormValues>;

  currentStep: number;
  totalSteps: number;
  isFirstStep: boolean;
  isLastStep: boolean;
  progress: number;
  completedSteps: Set<number>;

  /** Validate current step's fields, advance if valid. Returns `true` if advanced. */
  next: () => Promise<boolean>;
  /** Move to the previous step (no validation). */
  back: () => void;
  /** Jump to a step: forward only through valid steps, backward freely. */
  goTo: (step: number) => Promise<void>;
  /**
   * Validate all steps, then call the provided `onSubmit` callback.
   * If validation fails, auto-navigates to the first step with errors.
   * Returns `true` if submission was triggered.
   */
  submit: (onSubmit: (values: FormValues) => void | Promise<void>) => Promise<boolean>;
  /** Navigates to the first step containing an active error in the form. */
  goToStepWithError: (errors?: Record<string, unknown>) => void;
  /** Applies an API error response to form fields and navigates to the first step with an error. */
  handleApiError: (err: unknown, fallbackField?: string) => void;
  /** Clear persisted form state from storage. */
  clearStorage: () => void;
}

/** Build a single Yup schema by merging the `fields` from every step's schema. */
function buildCombinedSchema(steps: MultiStepFormOptions['steps']) {
  const shape = steps.reduce<Record<string, yup.Schema>>(
    (all, step) => Object.assign(all, step.schema.fields),
    {}
  );
  return yup.object(shape);
}

/** Whether an error map (nested from the form, or flat paths from the API) touches a field. */
const hasError = (errors: Record<string, unknown>, field: string) =>
  Object.keys(errors).some(
    (key) =>
      errors[key] && (key === field || key.startsWith(`${field}.`) || field.startsWith(`${key}.`))
  );

// eslint-disable-next-line max-lines-per-function
export function useMultiStepForm(options: MultiStepFormOptions): UseMultiStepFormReturn {
  const { steps } = options;
  const totalSteps = steps.length;

  // Read once: the storage and the initial step only matter on the first render.
  const [setup] = useState(() => {
    const persistConfig = resolvePersistenceConfig(options.persist);
    const persisted = loadPersistedData(persistConfig);
    const values = { ...options.initialValues, ...(persisted?.values ?? {}) };
    return {
      persistConfig,
      values,
      schema: buildCombinedSchema(steps),
      ...resolveInitialStepState(persistConfig, persisted?.step, steps, values),
    };
  });
  const { persistConfig } = setup;

  const form = useForm<FormValues>({
    resolver: yupResolver(setup.schema) as never,
    defaultValues: setup.values,
  });

  // State for rendering, refs for the async steps (a `goTo` reads the step it just set).
  const [currentStep, setCurrentStepState] = useState(setup.initialStep);
  const [completedSteps, setCompletedState] = useState(setup.initialCompleted);
  const stepRef = useRef(setup.initialStep);
  const completedRef = useRef(setup.initialCompleted);
  const setStep = (step: number) => {
    stepRef.current = step;
    setCurrentStepState(step);
  };
  const setCompleted = (next: Set<number>) => {
    completedRef.current = next;
    setCompletedState(next);
  };

  const validateStep = (index: number) => {
    const step = steps[index];
    return step ? form.trigger(step.fields as never) : Promise.resolve(true);
  };

  const firstStepWithError = (errors: Record<string, unknown>, fallback: number) => {
    const index = steps.findIndex((step) => step.fields.some((f) => hasError(errors, f)));
    return index === -1 ? fallback : index;
  };

  const clearStorage = () => removePersistedData(persistConfig);

  // Save the values and the step on every change.
  useEffect(() => {
    if (!persistConfig) return;
    saveToStorage(persistConfig, form.getValues(), currentStep);
    return form.subscribe({
      formState: { values: true },
      callback: ({ values }) => saveToStorage(persistConfig, values, stepRef.current),
    });
  }, [form, persistConfig, currentStep]);

  const next = async () => {
    const index = stepRef.current;
    if (!steps[index] || !(await validateStep(index))) return false;
    setCompleted(new Set([...completedRef.current, index]));
    if (index < totalSteps - 1) setStep(index + 1);
    return true;
  };

  const back = () => {
    if (stepRef.current > 0) setStep(stepRef.current - 1);
  };

  const goTo = async (target: number) => {
    if (target < 0 || target >= totalSteps) return;
    for (let i = 0; i < target; i++) {
      if (!(await validateStep(i))) {
        setCompleted(new Set([...completedRef.current].filter((step) => step < i)));
        setStep(i);
        return;
      }
      setCompleted(new Set([...completedRef.current, i]));
    }
    setStep(target);
  };

  const submit = async (onSubmit: (values: FormValues) => void | Promise<void>) => {
    const valid = await form.trigger();
    if (!valid) {
      await goTo(firstStepWithError(form.formState.errors as FieldErrors, stepRef.current));
      return false;
    }
    setCompleted(new Set(steps.map((_, i) => i)));
    await form.handleSubmit(async (values) => {
      await onSubmit(values);
      if (persistConfig?.clearOnSubmit !== false) clearStorage();
    })();
    return true;
  };

  const goToStepWithError = (errors?: Record<string, unknown>) => {
    setStep(firstStepWithError(errors ?? (form.formState.errors as FieldErrors), stepRef.current));
  };

  const handleApiError = (err: unknown, fallbackField?: string) => {
    applyApiErrorToForm(
      err,
      (errors) =>
        Object.entries(errors).forEach(([field, message]) =>
          form.setError(field, {
            type: 'server',
            message: Array.isArray(message) ? message[0] : message,
          })
        ),
      fallbackField as never
    );
    goToStepWithError(getApiFieldErrors(err) ?? undefined);
  };

  return {
    form,
    currentStep,
    totalSteps,
    isFirstStep: currentStep === 0,
    isLastStep: currentStep === totalSteps - 1,
    progress: Math.round(((currentStep + 1) / totalSteps) * 100),
    completedSteps,
    next,
    back,
    goTo,
    submit,
    goToStepWithError,
    handleApiError,
    clearStorage,
  };
}
