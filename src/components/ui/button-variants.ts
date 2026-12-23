import { cva } from 'class-variance-authority';

export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-[12px] text-sm font-semibold transition-colors cursor-pointer disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none',
  {
    variants: {
      variant: {
        primary:
          'bg-primary text-primary-foreground hover:bg-primary-hover shadow-[0_6px_20px_rgba(255,72,139,0.22)]',
        secondary:
          'bg-surface-elevated text-text-primary border border-border-strong hover:border-primary/60 hover:bg-surface',
        outline: 'border border-border-strong bg-transparent text-text-primary hover:bg-surface/80',
        ghost: 'bg-transparent text-text-secondary hover:bg-surface/80 hover:text-text-primary',
        danger: 'bg-danger-surface text-danger border border-danger/40 hover:bg-danger/20',
      },
      size: {
        sm: 'min-h-10 px-3 text-xs',
        md: 'min-h-11 px-4 text-sm',
        lg: 'min-h-12 px-6 text-base',
        icon: 'h-11 w-11 p-0',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
);
