import React from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'subtle' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#183D32] text-white hover:bg-[#122F26] dark:bg-[#347A5A] dark:hover:bg-[#2B664B] border border-transparent',
  secondary:
    'bg-[#347A5A] text-white hover:bg-[#296348] border border-transparent',
  outline:
    'bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-strong)] hover:bg-[var(--bg-subtle)]',
  subtle:
    'bg-[#E7F0E9] text-[#183D32] hover:bg-[#DAE7DD] dark:bg-[#1E3329] dark:text-[#DCECE0] dark:hover:bg-[#254033] border border-transparent',
  ghost:
    'bg-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] border border-transparent',
  danger:
    'bg-[#FCECE9] text-[#9E3524] hover:bg-[#F8DBD5] dark:bg-[#3B1E1A] dark:text-[#F4A698] border border-transparent',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'px-3.5 py-1.5 text-[13px] min-h-[34px] rounded-[10px]',
  md: 'px-4 py-2 text-sm min-h-[40px] rounded-[12px]',
  lg: 'px-6 py-3 text-[15px] min-h-[46px] rounded-[12px]',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  children,
  type = 'button',
  ...props
}) => {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#347A5A] disabled:opacity-50 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${
        fullWidth ? 'w-full' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};
