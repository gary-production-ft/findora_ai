import { Check } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface StepItem {
  id: string;
  label: string;
  description?: string;
}

export interface StepperProps {
  steps: readonly StepItem[];
  currentStepIndex: number;
  onStepSelect?: (index: number) => void;
  ariaLabel?: string;
}

export function Stepper({
  steps,
  currentStepIndex,
  onStepSelect,
  ariaLabel = 'Progress steps',
}: StepperProps) {
  return (
    <nav aria-label={ariaLabel} className="w-full">
      <ol
        className={cn(
          'grid grid-cols-1 gap-2 sm:grid-cols-2',
          steps.length >= 5 ? 'lg:grid-cols-5' : 'lg:grid-cols-4',
        )}
      >
        {steps.map((step, index) => {
          const isCompleted = index < currentStepIndex;
          const isCurrent = index === currentStepIndex;
          const isClickable = Boolean(onStepSelect) && isCompleted;

          const content = (
            <div className="flex items-start gap-3">
              <span
                className={cn(
                  'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-mono font-semibold',
                  isCompleted
                    ? 'border-success bg-success-surface text-success'
                    : isCurrent
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border-strong bg-surface-muted text-text-muted',
                )}
              >
                {isCompleted ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : index + 1}
              </span>
              <span className="min-w-0 text-left">
                <span
                  className={cn(
                    'block text-sm font-semibold',
                    isCurrent ? 'text-text-primary' : 'text-text-secondary',
                  )}
                >
                  {step.label}
                </span>
                {step.description ? (
                  <span className="mt-0.5 block text-xs text-text-muted">{step.description}</span>
                ) : null}
              </span>
            </div>
          );

          return (
            <li
              key={step.id}
              aria-current={isCurrent ? 'step' : undefined}
              className={cn(
                'rounded-[12px] border p-3 transition-colors motion-reduce:transition-none',
                isCurrent
                  ? 'border-primary/70 bg-surface-elevated'
                  : isCompleted
                    ? 'border-success/40 bg-surface/80'
                    : 'border-border bg-surface-muted/60',
              )}
            >
              {isClickable ? (
                <button
                  type="button"
                  onClick={() => {
                    onStepSelect?.(index);
                  }}
                  className="w-full cursor-pointer text-left"
                >
                  {content}
                </button>
              ) : (
                content
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
