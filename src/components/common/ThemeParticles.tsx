import React from 'react';

/** Animated wave strip used under the Aqua hero. (The old floating leaves / paws / bubbles were removed.) */
export const WaveBand: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div aria-hidden="true" className={`pointer-events-none overflow-hidden ${className}`}>
    <div className="flex w-[200%]" style={{ animation: 'wave-slide 12s linear infinite' }}>
      {[0, 1].map((k) => (
        <svg key={k} viewBox="0 0 1200 60" preserveAspectRatio="none" className="w-1/2 h-full">
          <path
            d="M0 30 Q150 0 300 30 T600 30 T900 30 T1200 30 V60 H0 Z"
            style={{ fill: 'var(--t-300)', opacity: 0.35 }}
          />
          <path
            d="M0 38 Q150 12 300 38 T600 38 T900 38 T1200 38 V60 H0 Z"
            style={{ fill: 'var(--t-500)', opacity: 0.35 }}
          />
        </svg>
      ))}
    </div>
  </div>
);
