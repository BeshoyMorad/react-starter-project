import { Icon } from '@/components/icon';
import { cn } from '@/utils';
import { fillLabel } from '@/utils/labels';

interface StepIndicatorProps {
  testId: string;
  /** Ordered list of step labels. */
  steps: { title: string; description?: string }[];
  /** 0-based index of the active step. */
  currentStep: number;
  /** Indices of steps that have been validated successfully. */
  completedSteps: Set<number>;
  /** Accessible name of the stepper navigation. */
  stepsLabel?: string;
  /** `{number}` is the 1-based step and `{title}` its title. */
  stepLabel?: string;
  onGoTo: (step: number) => void;
}

export function StepIndicator({
  testId,
  steps,
  currentStep,
  completedSteps,
  stepsLabel = 'Form steps',
  stepLabel = 'Step {number}: {title}',
  onGoTo,
}: StepIndicatorProps) {
  const stateOf = (index: number) =>
    completedSteps.has(index) ? 'completed' : index === currentStep ? 'active' : 'pending';

  return (
    <nav data-test-id={`${testId}-step-indicator`} className="w-full" aria-label={stepsLabel}>
      <ol className="flex items-center">
        {steps.map((step, index) => {
          const state = stateOf(index);
          return (
            <li
              key={index}
              className={cn('flex items-center', index < steps.length - 1 && 'flex-1')}
            >
              <button
                type="button"
                data-test-id={`${testId}-step-${index}`}
                className="group flex shrink-0 cursor-pointer items-center gap-3 outline-none"
                aria-current={index === currentStep ? 'step' : undefined}
                aria-label={fillLabel(stepLabel, { number: index + 1, title: step.title })}
                onClick={() => onGoTo(index)}
              >
                <span
                  className={cn(
                    'flex size-9 shrink-0 items-center justify-center rounded-full border-2 text-sm font-semibold transition-all duration-200',
                    {
                      'border-bg-primary-default bg-bg-primary-default text-text-base':
                        state === 'completed',
                      'border-bg-primary-default text-text-primary bg-transparent':
                        state === 'active',
                      'border-border-default text-text-placeholder bg-transparent':
                        state === 'pending',
                    }
                  )}
                >
                  {state === 'completed' ? (
                    <Icon
                      testId={`${testId}-step-${index}-check`}
                      icon="hugeicons--checkmark-circle-02"
                      className="size-5"
                    />
                  ) : (
                    <span>{index + 1}</span>
                  )}
                </span>

                <span className="hidden flex-col items-start sm:flex">
                  <span
                    className={cn(
                      'text-sm font-medium transition-colors duration-200',
                      state === 'pending' ? 'text-text-placeholder' : 'text-text-primary'
                    )}
                  >
                    {step.title}
                  </span>
                  {step.description && (
                    <span className="text-text-disabled text-xs">{step.description}</span>
                  )}
                </span>
              </button>

              {index < steps.length - 1 && (
                <div
                  className={cn(
                    'mx-3 h-0.5 flex-1 rounded-full transition-colors duration-300',
                    completedSteps.has(index) ? 'bg-bg-primary-default' : 'bg-border-default'
                  )}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
