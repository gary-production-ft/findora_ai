import type * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/cn';

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium tracking-wide',
  {
    variants: {
      variant: {
        default: 'border-border-strong bg-surface-elevated text-text-secondary',
        primary: 'border-primary/40 bg-[#32192b] text-[#ff99bf]',
        secondary: 'border-secondary/40 bg-[#2d1a38] text-[#f3a6ee]',
        success: 'border-success/40 bg-success-surface text-success',
        warning: 'border-warning/40 bg-warning-surface text-warning',
        danger: 'border-danger/40 bg-danger-surface text-danger',
        info: 'border-info/40 bg-info-surface text-info',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {
  icon?: React.ReactNode;
}

export function Badge({ className, variant, icon, children, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props}>
      {icon ? (
        <span className="shrink-0" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      <span>{children}</span>
    </span>
  );
}
