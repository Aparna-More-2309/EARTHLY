import React from 'react';

interface AmbientBackgroundProps {
  /** 'strong' for the landing and auth pages, 'soft' behind the app pages. */
  intensity?: 'strong' | 'soft';
}

const BLOBS = [
  { cls: 'animate-aurora-1 -top-[20%] -left-[14%] w-[66vw] h-[66vw] max-w-[960px] max-h-[960px]', color: 'var(--t-300)', mix: 85, opacity: 0.9 },
  { cls: 'animate-aurora-2 top-[4%] -right-[20%] w-[60vw] h-[60vw] max-w-[880px] max-h-[880px]', color: 'var(--t-accent)', mix: 75, opacity: 0.75 },
  { cls: 'animate-aurora-3 bottom-[-28%] left-[20%] w-[64vw] h-[64vw] max-w-[920px] max-h-[920px]', color: 'var(--t-500)', mix: 60, opacity: 0.7 },
  { cls: 'animate-aurora-4 top-[38%] -left-[22%] w-[46vw] h-[46vw] max-w-[680px] max-h-[680px]', color: 'var(--t-400)', mix: 70, opacity: 0.65 },
];

/**
 * Drifting colour fields in the current theme's palette.
 * Fixed behind everything (z-0); page content should sit in `relative z-10`.
 */
export const AmbientBackground: React.FC<AmbientBackgroundProps> = ({ intensity = 'strong' }) => {
  const o = intensity === 'strong' ? 1 : 0.55;
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden dark:opacity-60">
      {BLOBS.map((b) => (
        <div key={b.cls} className={`aurora-blob ${b.cls}`} style={{ opacity: b.opacity * o }}>
          <div
            className="absolute inset-0 rounded-full"
            style={{
              background: `radial-gradient(circle, color-mix(in srgb, ${b.color} ${b.mix}%, transparent) 0%, color-mix(in srgb, ${b.color} ${Math.round(b.mix * 0.45)}%, transparent) 38%, transparent 68%)`,
            }}
          />
        </div>
      ))}
    </div>
  );
};
