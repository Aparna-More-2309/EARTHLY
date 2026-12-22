import React from 'react';

interface MarqueeProps {
  children: React.ReactNode;
  /** Seconds for one full loop. Higher = slower. */
  duration?: number;
  reverse?: boolean;
  pauseOnHover?: boolean;
  fade?: boolean;
  className?: string;
  gapClassName?: string;
}

/**
 * Infinite horizontal scroller. Content is rendered twice and the track
 * slides by -50%, so the loop is seamless.
 */
export const Marquee: React.FC<MarqueeProps> = ({
  children,
  duration = 40,
  reverse = false,
  pauseOnHover = true,
  fade = true,
  className = '',
  gapClassName = 'gap-4',
}) => {
  return (
    <div
      className={`relative overflow-hidden ${fade ? 'mask-fade-x' : ''} ${
        pauseOnHover ? 'marquee-pause' : ''
      } ${className}`}
    >
      <div
        className={`flex w-max ${reverse ? 'animate-marquee-reverse' : 'animate-marquee'}`}
        style={{ '--marquee-duration': `${duration}s` } as React.CSSProperties}
      >
        <div className={`flex shrink-0 items-center pr-4 ${gapClassName}`}>{children}</div>
        <div className={`flex shrink-0 items-center pr-4 ${gapClassName}`} aria-hidden="true">
          {children}
        </div>
      </div>
    </div>
  );
};
