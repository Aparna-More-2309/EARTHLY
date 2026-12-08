import React, { useState } from 'react';
import { ArtworkVariant } from '../../types';

interface MediaCoverProps {
  src?: string;
  alt: string;
  variant?: ArtworkVariant;
  className?: string;
  label?: string;
}

const ARTWORK_PALETTE: Record<
  ArtworkVariant,
  { bg: string; accent: string; secondary: string; stroke: string }
> = {
  botanical: {
    bg: '#1E3D32',
    accent: '#4E9472',
    secondary: '#E8B85C',
    stroke: '#DCEADF',
  },
  arch: {
    bg: '#5B3A29',
    accent: '#C48A62',
    secondary: '#E8B85C',
    stroke: '#F3E7DC',
  },
  library: {
    bg: '#243C4F',
    accent: '#5E85A3',
    secondary: '#E8B85C',
    stroke: '#E4EDF4',
  },
  cycling: {
    bg: '#374226',
    accent: '#7D9254',
    secondary: '#E8B85C',
    stroke: '#EAF0DF',
  },
  pottery: {
    bg: '#6B4E34',
    accent: '#C68B59',
    secondary: '#E88976',
    stroke: '#F5ECE2',
  },
  civic: {
    bg: '#1E3440',
    accent: '#4C7F8F',
    secondary: '#E8B85C',
    stroke: '#DFECEF',
  },
  compost: {
    bg: '#234438',
    accent: '#529076',
    secondary: '#E88976',
    stroke: '#E3EFE9',
  },
  shelter: {
    bg: '#6C3D31',
    accent: '#C97B63',
    secondary: '#E8B85C',
    stroke: '#F7E7E2',
  },
};

const EditorialArtwork: React.FC<{ variant: ArtworkVariant; label?: string }> = ({
  variant,
  label,
}) => {
  const p = ARTWORK_PALETTE[variant] || ARTWORK_PALETTE.botanical;

  return (
    <div
      style={{ backgroundColor: p.bg }}
      className="relative w-full h-full overflow-hidden flex items-end p-5 select-none"
    >
      <svg
        viewBox="0 0 640 360"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="absolute inset-0 w-full h-full object-cover"
        aria-hidden="true"
      >
        <defs>
          <pattern id={`grid-${variant}`} width="32" height="32" patternUnits="userSpaceOnUse">
            <path
              d="M 32 0 L 0 0 0 32"
              fill="none"
              stroke={p.stroke}
              strokeOpacity="0.08"
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect width="640" height="360" fill={`url(#grid-${variant})`} />

        {variant === 'cycling' && (
          <>
            <circle cx="480" cy="110" r="78" fill={p.secondary} fillOpacity="0.22" />
            <circle cx="210" cy="240" r="68" stroke={p.stroke} strokeOpacity="0.4" strokeWidth="2.5" />
            <circle cx="430" cy="240" r="68" stroke={p.stroke} strokeOpacity="0.4" strokeWidth="2.5" />
            <path
              d="M210 240 L300 140 L410 140 L430 240 M300 140 L330 240 L210 240"
              stroke={p.stroke}
              strokeOpacity="0.5"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M40 310 Q 180 265, 320 290 T 600 265"
              stroke={p.accent}
              strokeWidth="6"
              strokeLinecap="round"
            />
          </>
        )}

        {variant === 'pottery' && (
          <>
            <circle cx="490" cy="95" r="72" fill={p.secondary} fillOpacity="0.24" />
            <path
              d="M250 300 C215 245, 225 165, 275 130 L345 130 C395 165, 405 245, 370 300 Z"
              fill={p.accent}
              fillOpacity="0.55"
            />
            <ellipse cx="310" cy="130" rx="35" ry="10" fill={p.stroke} fillOpacity="0.3" />
            <path
              d="M150 300 C130 260, 140 210, 175 190 L215 190 C245 210, 255 260, 235 300 Z"
              stroke={p.stroke}
              strokeOpacity="0.45"
              strokeWidth="2"
            />
            <line x1="90" y1="302" x2="550" y2="302" stroke={p.stroke} strokeOpacity="0.3" strokeWidth="2" />
          </>
        )}

        {variant === 'civic' && (
          <>
            <path
              d="M60 280 L180 180 L300 220 L430 110 L580 155"
              stroke={p.secondary}
              strokeWidth="3"
              strokeDasharray="6 6"
            />
            <circle cx="180" cy="180" r="14" fill={p.accent} stroke={p.stroke} strokeWidth="2.5" />
            <circle cx="300" cy="220" r="18" fill={p.secondary} fillOpacity="0.85" />
            <circle cx="430" cy="110" r="14" fill={p.accent} stroke={p.stroke} strokeWidth="2.5" />
            <rect x="120" y="95" width="90" height="54" rx="8" stroke={p.stroke} strokeOpacity="0.25" strokeWidth="1.5" />
            <rect x="400" y="210" width="120" height="68" rx="8" stroke={p.stroke} strokeOpacity="0.25" strokeWidth="1.5" />
          </>
        )}

        {(variant === 'botanical' || variant === 'compost') && (
          <>
            <circle cx="495" cy="95" r="76" fill={p.secondary} fillOpacity="0.22" />
            <path
              d="M320 330 C320 230, 320 150, 320 85"
              stroke={p.stroke}
              strokeOpacity="0.45"
              strokeWidth="2.5"
            />
            <path
              d="M320 250 C250 245, 205 195, 215 140 C268 145, 310 190, 320 250 Z"
              fill={p.accent}
              fillOpacity="0.6"
            />
            <path
              d="M320 215 C390 210, 435 160, 425 105 C372 110, 330 155, 320 215 Z"
              fill={p.accent}
              fillOpacity="0.45"
            />
            <path
              d="M320 155 C270 150, 240 110, 250 72 C288 78, 314 112, 320 155 Z"
              stroke={p.stroke}
              strokeOpacity="0.45"
              strokeWidth="2"
            />
          </>
        )}

        {(variant === 'arch' || variant === 'library' || variant === 'shelter') && (
          <>
            <circle cx="505" cy="95" r="70" fill={p.secondary} fillOpacity="0.22" />
            <path
              d="M170 315 L170 175 C170 115, 235 80, 320 80 C405 80, 470 115, 470 175 L470 315"
              stroke={p.stroke}
              strokeOpacity="0.42"
              strokeWidth="2.5"
            />
            <path
              d="M225 315 L225 190 C225 145, 268 122, 320 122 C372 122, 415 145, 415 190 L415 315"
              fill={p.accent}
              fillOpacity="0.42"
            />
            <line x1="110" y1="315" x2="530" y2="315" stroke={p.stroke} strokeOpacity="0.35" strokeWidth="2" />
          </>
        )}
      </svg>

      {label && (
        <span className="relative z-10 text-xs font-medium tracking-wide text-white/85">
          {label}
        </span>
      )}
    </div>
  );
};

export const MediaCover: React.FC<MediaCoverProps> = ({
  src,
  alt,
  variant = 'botanical',
  className = '',
  label,
}) => {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div className={`w-full h-full overflow-hidden ${className}`}>
        <EditorialArtwork variant={variant} label={label} />
      </div>
    );
  }

  return (
    <div className={`relative w-full h-full overflow-hidden bg-[var(--bg-subtle)] ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className="w-full h-full object-cover"
      />
    </div>
  );
};
