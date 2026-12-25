import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check } from 'lucide-react';
import { useColorTheme } from '../../theme/useTheme';
import { THEMES, THEME_ORDER } from '../../theme/themes';

interface ThemeSwitcherProps {
  /** Which edge of the button the menu lines up with. Use 'left' when the button sits near the left edge of the screen. */
  align?: 'left' | 'right';
  /**
   * 'icon'  — small square button (navbar).
   * 'badge' — the spinning circular text badge with the theme motif in the middle (landing page, top right).
   */
  variant?: 'icon' | 'badge';
}

/** Spinning circular text with the theme's motif in the middle. Used as the 'badge' trigger. */
const BadgeFace: React.FC<{ open: boolean }> = ({ open }) => {
  const { theme } = useColorTheme();
  const Motif = theme.motifIcon;
  return (
    <span className="relative block w-[100px] h-[100px] sm:w-[110px] sm:h-[110px]">
      <svg
        viewBox="0 0 100 100"
        className="absolute inset-0 animate-spin-slow group-hover:[animation-duration:6s]"
        aria-hidden="true"
      >
        <defs>
          <path id="theme-badge-path" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
        </defs>
        <text className="fill-[var(--t-800)] dark:fill-[var(--t-50)]" fontSize="10" fontWeight="700" letterSpacing="2.4">
          <textPath href="#theme-badge-path">{theme.badgeText}</textPath>
        </text>
      </svg>
      <span
        className={`absolute inset-[24%] rounded-full bg-[var(--t-accent)] flex items-center justify-center shadow-lg transition-transform duration-300 group-hover:scale-110 ${
          open ? 'scale-110 ring-4 ring-[var(--t-500)]/25' : ''
        }`}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={theme.id}
            initial={{ rotate: -90, scale: 0, opacity: 0 }}
            animate={{ rotate: 0, scale: 1, opacity: 1 }}
            exit={{ rotate: 90, scale: 0, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 22 }}
            className="flex"
          >
            <Motif className="w-5 h-5 text-[var(--t-800)]" />
          </motion.span>
        </AnimatePresence>
      </span>
    </span>
  );
};

/** Button that opens a menu with the three colour themes. */
export const ThemeSwitcher: React.FC<ThemeSwitcherProps> = ({ align = 'right', variant = 'icon' }) => {
  const { theme, setTheme } = useColorTheme();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const Icon = theme.icon;

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <motion.button
        type="button"
        whileTap={{ scale: 0.92 }}
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Theme: ${theme.label}. Change theme`}
        title="Change theme"
        className={
          variant === 'badge'
            ? 'group relative block rounded-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--t-500)]'
            : 'relative w-10 h-10 inline-flex items-center justify-center rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-sage)] text-[var(--t-500)] hover:border-[var(--t-300)] transition-colors cursor-pointer'
        }
      >
        {variant === 'badge' ? (
          <BadgeFace open={open} />
        ) : (
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={theme.id}
            initial={{ rotate: -90, scale: 0, opacity: 0 }}
            animate={{ rotate: 0, scale: 1, opacity: 1 }}
            exit={{ rotate: 90, scale: 0, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 22 }}
            className="flex"
          >
            <Icon className="w-[19px] h-[19px]" />
          </motion.span>
        </AnimatePresence>
        )}
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            aria-label="Choose a theme"
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className={`absolute ${align === 'left' ? 'left-0 origin-top-left' : 'right-0 origin-top-right'} mt-2 w-64 max-w-[calc(100vw-2rem)] rounded-[18px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[0_24px_48px_-20px_rgba(0,0,0,0.35)] p-2 z-50`}
          >
            <p className="px-3 pt-1.5 pb-2 text-[11px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
              Theme
            </p>
            {THEME_ORDER.map((id) => {
              const t = THEMES[id];
              const TIcon = t.icon;
              const active = id === theme.id;
              return (
                <button
                  key={id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={active}
                  onClick={() => {
                    setTheme(id);
                    setOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-2.5 py-2.5 rounded-[12px] text-left transition-colors cursor-pointer ${
                    active ? 'bg-[var(--bg-sage)]' : 'hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  <span
                    className="w-10 h-10 shrink-0 rounded-[11px] flex items-center justify-center text-white"
                    style={{ background: `linear-gradient(135deg, ${t.swatches[0]}, ${t.swatches[1]})` }}
                  >
                    <TIcon className="w-[18px] h-[18px]" />
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block text-sm text-[var(--text-primary)]">{t.label}</span>
                    <span className="flex items-center gap-1 mt-1">
                      {t.swatches.map((c) => (
                        <span key={c} className="w-3.5 h-3.5 rounded-full border border-black/5" style={{ background: c }} />
                      ))}
                      <span className="ml-1.5 text-[11px] text-[var(--text-muted)] truncate">{t.tagline}</span>
                    </span>
                  </span>
                  {active && <Check className="w-4 h-4 text-[var(--t-500)] shrink-0" />}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
