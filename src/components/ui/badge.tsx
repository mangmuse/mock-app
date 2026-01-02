import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--ring)] focus:ring-offset-2',
  {
    variants: {
      variant: {
        default:
          'border-transparent bg-[var(--primary)] text-[var(--primary-foreground)]',
        secondary:
          'border-transparent bg-[var(--secondary)] text-[var(--secondary-foreground)]',
        destructive:
          'border-transparent bg-[var(--destructive)] text-[var(--destructive-foreground)]',
        outline: 'text-[var(--foreground)]',
        verdict_true: 'border-transparent bg-[var(--verdict-true-bg)] text-[var(--verdict-true)]',
        verdict_false: 'border-transparent bg-[var(--verdict-false-bg)] text-[var(--verdict-false)]',
        opinion: 'border-transparent bg-[var(--verdict-opinion-bg)] text-[var(--verdict-opinion)]',
        applied: 'border-transparent bg-[var(--verdict-applied-bg)] text-[var(--verdict-applied)]',
        ignored: 'border-transparent bg-[var(--verdict-ignored-bg)] text-[var(--verdict-ignored)]',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
