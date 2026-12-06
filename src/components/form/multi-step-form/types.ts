import type { ReactNode } from 'react';
import type * as yup from 'yup';

export type FormValues = Record<string, unknown>;
export type StorageType = 'session' | 'local';

export interface FormPersistenceConfig {
  /** Unique key used in storage. */
  key: string;
  /** Storage mechanism to use. Defaults to 'session'. */
  storage?: StorageType;
  /** Whether to persist and restore the active step index. Defaults to true. */
  persistStep?: boolean;
  /** Whether to automatically clear storage upon successful form submission. Defaults to true. */
  clearOnSubmit?: boolean;
  /** List of field names to exclude from storage (e.g. passwords, sensitive data). */
  excludeFields?: string[];
  /** Optional custom transformer hook before saving values to storage. */
  beforeSave?: (values: FormValues) => FormValues;
}

export type FormPersistenceOption = boolean | string | FormPersistenceConfig;

export interface StepDefinition {
  title: string;
  description?: string;
  /** Field names that belong to this step (used for per-step validation). */
  fields: string[];
  schema: yup.ObjectSchema<FormValues>;
}

export interface MultiStepFormOptions<T extends FormValues = FormValues> {
  steps: StepDefinition[];
  initialValues?: T;
  /**
   * Configuration for persisting form state in session or local storage.
   * Can be a string key or a FormPersistenceConfig object.
   */
  persist?: string | FormPersistenceConfig;
}

export interface MultiStepFooterState {
  currentStep: number;
  isFirstStep: boolean;
  isLastStep: boolean;
  next: () => Promise<boolean>;
  back: () => void;
  submit: () => Promise<boolean>;
  loading: boolean;
}

export interface MultiStepFormProps {
  testId: string;
  steps: StepDefinition[];
  /** Renders the fields of one step. Every step stays mounted, so its values and errors stay. */
  renderStep: (step: StepDefinition, index: number) => ReactNode;
  /** Runs with all values once every step is valid. */
  onSubmit: (values: FormValues) => void | Promise<void>;
  initialValues?: FormValues;
  nextLabel?: string;
  backLabel?: string;
  submitLabel?: string;
  stepsLabel?: string;
  stepLabel?: string;
  loading?: boolean;
  showStepper?: boolean;
  /** CSS class applied to the form body area. */
  bodyClass?: string;
  /**
   * Persist form state and step in session storage (or local storage).
   * Can be:
   * - `true`: enables session persistence using a key derived from testId
   * - `string`: custom storage key
   * - `FormPersistenceConfig`: custom configuration object
   */
  persist?: FormPersistenceOption;
  /** Replaces the step indicator. */
  renderHeader?: (state: {
    currentStep: number;
    totalSteps: number;
    completedSteps: Set<number>;
    goTo: (step: number) => Promise<void>;
  }) => ReactNode;
  /** Replaces the Back / Next / Submit buttons. */
  renderFooter?: (state: MultiStepFooterState) => ReactNode;
}
