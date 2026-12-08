import React from 'react';

interface AvatarProps {
  name: string;
  initials: string;
  color: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_MAP = {
  xs: 'w-7 h-7 text-[11px]',
  sm: 'w-9 h-9 text-xs',
  md: 'w-11 h-11 text-sm',
  lg: 'w-14 h-14 text-base',
  xl: 'w-20 h-20 text-2xl',
};

export const Avatar: React.FC<AvatarProps> = ({
  name,
  initials,
  color,
  size = 'md',
  className = '',
}) => {
  return (
    <div
      role="img"
      aria-label={name}
      title={name}
      style={{ backgroundColor: color }}
      className={`relative inline-flex items-center justify-center rounded-full font-display font-bold text-white tracking-tight shrink-0 select-none ${SIZE_MAP[size]} ${className}`}
    >
      {initials}
    </div>
  );
};
