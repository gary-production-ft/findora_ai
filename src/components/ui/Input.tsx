import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/cn';
import { resolveValidationMessage } from '@/lib/validation-i18n';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, hint, error, id, required, ...props }, ref) => {
    const { t } = useTranslation();
    const resolvedError = resolveValidationMessage(t, error);
    const generatedId = React.useId();
    const inputId = id ?? generatedId;
    const hintId = hint ? `${inputId}-hint` : undefined;
    const errorId = resolvedError ? `${inputId}-error` : undefined;
    const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

    return (
      <div className="flex w-full flex-col gap-1.5">
        {label ? (
          <label
            htmlFor={inputId}
            className="text-sm font-medium text-text-primary flex items-center gap-1"
          >
            <span>{label}</span>
            {required ? (
              <span className="text-primary" aria-hidden="true">
                *
              </span>
            ) : null}
          </label>
        ) : null}
        <input
          ref={ref}
          id={inputId}
          required={required}
          aria-invalid={resolvedError ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            'min-h-11 w-full rounded-[12px] border bg-surface-muted px-3.5 py-2 text-sm text-text-primary placeholder:text-text-muted/80 transition-colors motion-reduce:transition-none',
            'border-border-strong focus:border-primary',
            'disabled:cursor-not-allowed disabled:opacity-50',
            resolvedError ? 'border-danger focus:border-danger' : '',
            className,
          )}
          {...props}
        />
        {hint && !resolvedError ? (
          <p id={hintId} className="text-xs text-text-muted">
            {hint}
          </p>
        ) : null}
        {resolvedError ? (
          <p id={errorId} role="alert" className="text-xs font-medium text-danger">
            {resolvedError}
          </p>
        ) : null}
      </div>
    );
  },
);

Input.displayName = 'Input';
