import type * as React from 'react';
import { cn } from '@/lib/cn';

export function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'animate-pulse rounded-[10px] bg-surface-elevated/80 motion-reduce:animate-none',
        className,
      )}
      {...props}
    />
  );
}
