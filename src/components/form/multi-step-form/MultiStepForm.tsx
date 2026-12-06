import { useId, useImperativeHandle, type Ref } from 'react';
import { FormProvider } from 'react-hook-form';
import { useAutoAnimate } from '@formkit/auto-animate/react';
import { Button } from '@/components/ui/button';
import { cn } from '@/utils';
import { useMultiStepForm, type UseMultiStepFormReturn } from './useMultiStepForm';
import { StepIndicator } from './StepIndicator';
import type { FormPersistenceConfig, FormPersistenceOption, MultiStepFormProps } from './types';

const resolvePersistOption = (
  testId: string,
  option?: FormPersistenceOption
): string | FormPersistenceConfig | undefined => {
  if (!option) return undefined;
  return option === true ? `${testId}-form-session` : option;
};

/**
 * A form split into steps: each step validates its own fields before the next one opens, and the
 * last one submits. Pass `ref` to drive it from code (`next`, `goTo`, `handleApiError`, ...).
 */
export function MultiStepForm({
  testId,
  steps,
  renderStep,
  onSubmit,
  initialValues,
  nextLabel = 'Next',
  backLabel = 'Back',
  submitLabel = 'Submit',
  stepsLabel = 'Form steps',
  stepLabel = 'Step {number}: {title}',
  loading = false,
  showStepper = true,
  bodyClass,
  persist,
  renderHeader,
  renderFooter,
  ref,
}: MultiStepFormProps & { ref?: Ref<UseMultiStepFormReturn> }) {
  const formId = `${useId()}-multi-step-form`;
  const [animateRef] = useAutoAnimate<HTMLFormElement>();
  const multiStep = useMultiStepForm({
    steps,
    initialValues,
    persist: resolvePersistOption(testId, persist),
  });
  const { currentStep, totalSteps, completedSteps, isFirstStep, isLastStep } = multiStep;

  useImperativeHandle(ref, () => multiStep);

  const submit = () => multiStep.submit(onSubmit);

  return (
    <div data-test-id={testId} className="flex w-full flex-col gap-6">
      {showStepper &&
        (renderHeader?.({ currentStep, totalSteps, completedSteps, goTo: multiStep.goTo }) ?? (
          <StepIndicator
            testId={testId}
            steps={steps}
            currentStep={currentStep}
            completedSteps={completedSteps}
            stepsLabel={stepsLabel}
            stepLabel={stepLabel}
            onGoTo={(step) => void multiStep.goTo(step)}
          />
        ))}

      <FormProvider {...multiStep.form}>
        <form
          ref={animateRef}
          id={formId}
          noValidate
          data-test-id={`${testId}-form`}
          className={cn('w-full', bodyClass)}
          onSubmit={(event) => {
            event.preventDefault();
            void (isLastStep ? submit() : multiStep.next());
          }}
        >
          {/* Every step stays mounted (hidden when inactive) so its fields keep their state. */}
          {steps.map((step, index) => (
            <div key={index} hidden={index !== currentStep}>
              {renderStep(step, index)}
            </div>
          ))}
        </form>
      </FormProvider>

      {renderFooter?.({
        currentStep,
        isFirstStep,
        isLastStep,
        next: multiStep.next,
        back: multiStep.back,
        submit,
        loading,
      }) ?? (
        <div className="flex items-center justify-end gap-3">
          <Button
            testId={`${testId}-back-button`}
            variant="ghost"
            className={cn('min-w-28', isFirstStep && 'invisible')}
            onClick={multiStep.back}
          >
            {backLabel}
          </Button>

          {isLastStep ? (
            <Button
              testId={`${testId}-submit-button`}
              type="submit"
              form={formId}
              className="min-w-28"
              loading={loading}
            >
              {submitLabel}
            </Button>
          ) : (
            <Button
              testId={`${testId}-next-button`}
              type="submit"
              form={formId}
              className="min-w-28"
            >
              {nextLabel}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
