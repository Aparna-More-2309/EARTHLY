import React from 'react';
import { useColorTheme } from '../../theme/useTheme';

/* Deterministic pseudo-random values so renders are stable */
const SEEDS = Array.from({ length: 16 }, (_, i) => ({
  left: (i * 37 + 11) % 100,
  top: (i * 53 + 7) % 100,
  delay: -((i * 2.3) % 18),
  duration: 14 + ((i * 7) % 10),
  size: 14 + ((i * 5) % 14),
  drift: (i % 2 ? 1 : -1) * (30 + ((i * 13) % 70)),
  spin: (i * 47) % 360,
  color: `var(--t-particle-${(i % 4) + 1})`,
}));

const LeafShape: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ fill: color }} aria-hidden="true">
    <path d="M20.5 3.5C11 3.5 4 8.5 4 16c0 1.5.4 2.9 1 4.1C6.6 13.8 11 10 16 8c-4.3 2.6-7.7 6.4-9.5 11.5 1.3.8 2.8 1.2 4.5 1.2 7.5 0 9.5-8 9.5-17.2z" />
  </svg>
);

const PawShape: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ fill: color }} aria-hidden="true">
    <ellipse cx="12" cy="16.5" rx="5" ry="4.2" />
    <ellipse cx="5.2" cy="10.5" rx="2.1" ry="2.7" />
    <ellipse cx="9.3" cy="6.4" rx="2.1" ry="2.8" />
    <ellipse cx="14.7" cy="6.4" rx="2.1" ry="2.8" />
    <ellipse cx="18.8" cy="10.5" rx="2.1" ry="2.7" />
  </svg>
);

const Bubble: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <span
    aria-hidden="true"
    className="block rounded-full"
    style={{
      width: size,
      height: size,
      border: `1.5px solid ${color}`,
      background: `radial-gradient(circle at 30% 30%, rgba(255,255,255,0.85), transparent 45%), color-mix(in srgb, ${color} 18%, transparent)`,
    }}
  />
);

interface ThemeParticlesProps {
  count?: number;
  className?: string;
}

/**
 * Decorative animated layer that matches the active theme:
 * Nature → falling leaves · Animal → paw prints appearing · Aqua → rising bubbles.
 * Parent must be `relative`.
 */
export const ThemeParticles: React.FC<ThemeParticlesProps> = ({ count = 14, className = '' }) => {
  const { theme } = useColorTheme();
  const seeds = SEEDS.slice(0, count);

  return (
    <div
      aria-hidden="true"
      key={theme.id}
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {theme.particles === 'leaves' &&
        seeds.map((p, i) => (
          <span
            key={i}
            className="absolute top-0"
            style={
              {
                left: `${p.left}%`,
                animation: `leaf-fall ${p.duration}s linear ${p.delay}s infinite`,
                '--drift': `${p.drift}px`,
                '--spin': `${360 + p.spin}deg`,
                opacity: 0,
              } as React.CSSProperties
            }
          >
            <LeafShape size={p.size} color={p.color} />
          </span>
        ))}

      {theme.particles === 'paws' &&
        seeds.map((p, i) => (
          <span
            key={i}
            className="absolute"
            style={
              {
                left: `${p.left}%`,
                top: `${p.top}%`,
                animation: `paw-walk ${6 + (i % 5)}s ease-in-out ${p.delay / 3}s infinite`,
                '--spin': `${(i % 2 ? 1 : -1) * (15 + (p.spin % 40))}deg`,
                opacity: 0,
              } as React.CSSProperties
            }
          >
            <PawShape size={p.size + 4} color={p.color} />
          </span>
        ))}

      {theme.particles === 'bubbles' &&
        seeds.map((p, i) => (
          <span
            key={i}
            className="absolute bottom-[-40px]"
            style={
              {
                left: `${p.left}%`,
                animation: `bubble-rise ${p.duration}s ease-in ${p.delay}s infinite`,
                '--drift': `${p.drift}px`,
                opacity: 0,
              } as React.CSSProperties
            }
          >
            <Bubble size={p.size} color={p.color} />
          </span>
        ))}
    </div>
  );
};

/** Animated SVG waves — used along section edges in the Aqua theme. */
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
