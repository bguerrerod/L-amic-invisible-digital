import * as React from 'react';
import {cva, type VariantProps} from 'class-variance-authority';
import {cn} from '../../lib/utils';

const buttonVariants = cva(
  'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 transition-all duration-150 ease-out cursor-pointer disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6c5ce7] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0a] hover:scale-[1.01] active:scale-[0.99]',
  {
    variants: {
      variant: {
        default:
          'bg-[#6c5ce7] text-white border border-[#6c5ce7] shadow-[0_1px_2px_rgba(0,0,0,0.3)] hover:bg-[#5b4bd6] hover:border-[#7d6ff0]',
        outline:
          'bg-transparent text-[#f5f5f5] border border-[#333333] shadow-[0_1px_2px_rgba(0,0,0,0.3)] hover:bg-[#161616] hover:border-[#6c5ce7]/70',
        ghost:
          'bg-transparent text-[#a0a0a0] hover:bg-[#161616] hover:text-[#f5f5f5]',
      },
      size: {
        default: 'px-5 py-2.5',
        sm: 'min-h-[40px] px-4 py-2 text-xs',
        lg: 'min-h-[48px] px-6 py-3 text-base',
        icon: 'h-11 w-11 p-0',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({className, variant, size, ...props}, ref) => {
    return (
      <button
        ref={ref}
        className={cn(buttonVariants({variant, size, className}))}
        {...props}
      />
    );
  },
);
Button.displayName = 'Button';

export {buttonVariants};
