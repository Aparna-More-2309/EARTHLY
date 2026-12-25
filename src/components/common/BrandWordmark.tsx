import React from 'react';

interface BrandWordmarkProps {
  size?: 'sm' | 'md' | 'lg';
  inverted?: boolean;
}

export const BrandWordmark: React.FC<BrandWordmarkProps> = ({
  size = 'md',
  inverted = false,
}) => {
  const sizeClass =
    size === 'lg'
      ? 'text-[1.75rem]'
      : size === 'sm'
      ? 'text-[1.2rem]'
      : 'text-[1.45rem]';

  return (
    <span
      className={`font-display font-extrabold tracking-[-0.035em] leading-none select-none whitespace-nowrap shrink-0 ${sizeClass} ${
        inverted ? 'text-white' : 'text-[var(--t-800)] dark:text-[var(--t-50)]'
      }`}
    >
      earthly
      <span className="text-[var(--t-500)] dark:text-[var(--t-accent)]">.</span>
    </span>
  );
};
