import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors',
  {
    variants: {
      variant: {
        default: 'border-[#D7F4EE] bg-[#E6FAF6] text-[#0A356B]',
        teal: 'border-[#A7EAE0] bg-[#E6FAF6] text-[#007564]',
        dark: 'border-[#6CE8D2]/25 bg-[#0A2A52] text-[#6CE8D2]',
        outline: 'border-[#D3DAE4] bg-white text-[#334155]',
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
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
