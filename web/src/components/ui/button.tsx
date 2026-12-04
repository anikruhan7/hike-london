import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-[15px] font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A88F] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]',
  {
    variants: {
      variant: {
        default:
          'bg-[#0A356B] text-white hover:bg-[#082A56] active:bg-[#051B38] shadow-sm hover:shadow-md',
        teal:
          'bg-[#007F6B] text-white hover:bg-[#006958] active:bg-[#005547] shadow-sm hover:shadow-md disabled:bg-[#007F6B]/70 disabled:opacity-75',
        ice:
          'bg-[#6CE8D2] text-[#051B38] hover:bg-[#52DFC6] active:bg-[#3BD2B8] shadow-sm font-semibold',
        outline:
          'border border-[#007F6B] bg-white text-[#006958] hover:bg-[#E6FAF6]',
        secondary:
          'bg-[#F6FAFB] text-[#071D3B] border border-[#D3DAE4] hover:bg-[#E6FAF6]/70',
        ghost: 'hover:bg-slate-100 text-[#071D3B]',
        link: 'text-[#00A88F] underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-11 px-6 py-2.5',
        sm: 'h-9 rounded-md px-4 text-sm',
        lg: 'h-12 rounded-lg px-7 text-base',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';

export { Button, buttonVariants };
