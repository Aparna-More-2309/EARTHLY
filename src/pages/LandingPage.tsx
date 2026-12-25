import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useSpring,
  useInView,
  animate,
} from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BrandWordmark } from '../components/common/BrandWordmark';
import { Marquee } from '../components/common/Marquee';
import { ThemeParticles, WaveBand } from '../components/common/ThemeParticles';
import { ThemeSwitcher } from '../components/common/ThemeSwitcher';
import { CursorEffects } from '../components/common/CursorEffects';
import { useColorTheme } from '../theme/useTheme';

/* ───────────────────────── content ───────────────────────── */

/**
 * Steps of the "How Earthly works" loop.
 * Laid out as a 2×2 grid:   [1][2]
 *                           [4][3]   → the connector runs 1→2→3→4 (and loops back to 1)
 */
const STEPS = ['Discover', 'Connect', 'Participate', 'Make it count'];
const GRID_ORDER = [0, 1, 3, 2]; // DOM order of STEPS inside the 2×2 grid

const IMPACT_STATS = [
  { value: 12400, suffix: '+', label: 'Neighbours across 9 Indian cities' },
  { value: 86, suffix: '', label: 'Local & campus communities' },
  { value: 340, suffix: '+', label: 'Real-world events in 2026' },
  { value: 4.8, suffix: ' hrs', decimals: 1, label: 'Avg. monthly hands-on time' },
];

/* ───────────────────────── small motion helpers ───────────────────────── */

const reveal = {
  hidden: { opacity: 0, y: 28 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: i * 0.1, ease: [0.2, 0.8, 0.2, 1] as const },
  }),
};

const CountUp: React.FC<{ value: number; suffix?: string; decimals?: number }> = ({
  value,
  suffix = '',
  decimals = 0,
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, value, {
      duration: 1.8,
      ease: [0.2, 0.8, 0.2, 1],
      onUpdate: (v) => setDisplay(v),
    });
    return () => controls.stop();
  }, [inView, value]);

  return (
    <span ref={ref} className="tabular-nums">
      {display.toLocaleString('en-IN', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })}
      {suffix}
    </span>
  );
};

const RotatingWord: React.FC = () => {
  const { theme } = useColorTheme();
  const words = theme.rotatingWords;
  const [index, setIndex] = useState(0);
  useEffect(() => setIndex(0), [theme.id]);
  useEffect(() => {
    const id = setInterval(() => setIndex((i) => (i + 1) % words.length), 2400);
    return () => clearInterval(id);
  }, [words.length]);

  return (
    <span className="relative block h-[1.12em] overflow-hidden">
      <AnimatePresence mode="wait">
        <motion.span
          key={words[index]}
          initial={{ y: '100%', opacity: 0 }}
          animate={{ y: '0%', opacity: 1 }}
          exit={{ y: '-100%', opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
          className="block whitespace-nowrap"
        >
          <span className="text-gradient-earth">{words[index]}</span>
        </motion.span>
      </AnimatePresence>
    </span>
  );
};

/** Arrow chip sitting in a gap of the 2×2 grid, pointing along the flow. */
const FlowArrow: React.FC<{ className: string; rotate: number; dashed?: boolean; delay: number }> = ({
  className,
  rotate,
  dashed,
  delay,
}) => (
  <span className={`absolute z-20 -translate-x-1/2 -translate-y-1/2 ${className}`}>
    <motion.span
      initial={{ opacity: 0, scale: 0.4 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ delay, type: 'spring', stiffness: 300, damping: 18 }}
      className={`w-9 h-9 rounded-full flex items-center justify-center shadow-md ${
        dashed
          ? 'bg-[var(--bg-surface)] border border-dashed border-[var(--t-400)] text-[var(--t-400)]'
          : 'bg-[var(--t-800)] dark:bg-[var(--t-500)] text-[var(--t-accent)]'
      }`}
    >
      <ArrowRight className="w-4 h-4" style={{ transform: `rotate(${rotate}deg)` }} />
    </motion.span>
  </span>
);

/**
 * Drives the "How it works" colour sweep: while the grid is on screen, cards fill
 * one after another in flow order (1 → 2 → 3 → 4), hold, clear, and repeat.
 * Returns how many cards are currently filled (0–4).
 */
function useFlowSequence(ref: React.RefObject<HTMLElement | null>): number {
  const inView = useInView(ref, { margin: '-120px' });
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!inView) {
      setCount(0);
      return;
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let n = 0;
    let timer: number;
    const tick = () => {
      n = n >= 4 ? 0 : n + 1;
      setCount(n);
      // pause longer when all four are filled, and briefly when cleared
      timer = window.setTimeout(tick, n === 4 ? 1800 : n === 0 ? 700 : 850);
    };
    timer = window.setTimeout(tick, 500);
    return () => window.clearTimeout(timer);
  }, [inView]);

  return count;
}

/** Direction each card's colour sweeps in from, following the flow. */
const FILL_FROM = [
  'translateX(-101%)', // 1 — left → right
  'translateX(-101%)', // 2 — left → right
  'translateY(-101%)', // 3 — top → bottom
  'translateX(101%)', //  4 — right → left
];

const FlowCard: React.FC<{ stepIdx: number; filled: boolean }> = ({ stepIdx, filled }) => {
  const [hover, setHover] = useState(false);
  const on = filled || hover;
  return (
    <motion.div
      variants={reveal}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-40px' }}
      custom={stepIdx}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      className="group relative z-10 aspect-square rounded-[26px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden card-lift"
    >
      {/* Colour sweep, same style as the Get started button */}
      <span
        aria-hidden="true"
        className="absolute inset-0 bg-[var(--t-800)] dark:bg-[var(--t-600)] transition-transform duration-700 ease-out"
        style={{ transform: on ? 'translate(0, 0)' : FILL_FROM[stepIdx] }}
      />
      {/* Watermark number filling the card */}
      <span
        aria-hidden="true"
        className={`absolute inset-0 flex items-center justify-center font-display font-extrabold leading-none select-none text-[clamp(9rem,24vw,21rem)] tracking-[-0.06em] transition-all duration-700 ${
          on ? 'text-[var(--t-accent)] opacity-[0.22] scale-105' : 'text-[var(--t-500)] opacity-[0.14]'
        }`}
      >
        {stepIdx + 1}
      </span>
      <div className="relative h-full flex items-center justify-center text-center p-4">
        <h3
          className={`font-display font-extrabold uppercase text-[clamp(1.05rem,2.4vw,1.9rem)] leading-[1.05] transition-colors duration-500 ${
            on ? 'text-white' : 'text-[var(--t-800)] dark:text-[var(--t-50)]'
          }`}
        >
          {STEPS[stepIdx]}
        </h3>
      </div>
    </motion.div>
  );
};

/* ───────────────────────── page ───────────────────────── */

export const LandingPage: React.FC = () => {
  const { showToast } = useApp();
  const { theme } = useColorTheme();
  const MotifIcon = theme.motifIcon;

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const imageY = useTransform(heroProgress, [0, 1], ['0%', '18%']);
  const textY = useTransform(heroProgress, [0, 1], [0, 60]);

  const flowRef = useRef<HTMLDivElement>(null);
  const filledCount = useFlowSequence(flowRef);

  /** On the landing page the logo scrolls back to the top instead of navigating. */
  const scrollToTop = (e: React.MouseEvent) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFooterNotice = (label: string) => {
    showToast(`${label} information is part of the upcoming public launch.`, 'info');
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] overflow-x-hidden">
      <CursorEffects />

      {/* Scroll progress */}
      <motion.div
        style={{ scaleX: progress }}
        className="fixed top-0 inset-x-0 h-[3px] origin-left z-50 bg-gradient-to-r from-[var(--t-500)] via-[var(--t-300)] to-[var(--t-accent)]"
      />

      {/* ───── Logo + theme button (no navbar) ───── */}
      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
        className="fixed top-0 left-0 z-40 p-4 sm:p-6 flex items-center gap-3"
      >
        <a
          href="/"
          onClick={scrollToTop}
          aria-label="Earthly — back to top"
          className="glass border border-[var(--border-subtle)] rounded-[14px] px-4 h-11 inline-flex items-center shadow-[0_10px_28px_-18px_color-mix(in_srgb,var(--t-800)_60%,transparent)]"
        >
          <BrandWordmark size="md" />
        </a>
      </motion.header>

      {/* Theme button: the spinning badge, top right — vertically centred on the logo row */}
      <motion.div
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.4, type: 'spring', stiffness: 200, damping: 16 }}
        className="fixed top-5 right-0 z-40 p-4 sm:p-6"
      >
        <div className="h-11 flex items-center">
          <ThemeSwitcher variant="badge" align="right" />
        </div>
      </motion.div>

      {/* ───── Hero ───── */}
      <section ref={heroRef} className="relative z-10 pt-[120px] pb-20 lg:pt-[140px] lg:pb-28">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-24 -left-24 w-[520px] h-[520px] bg-[var(--t-300)]/25 blur-3xl animate-blob" />
          <div
            className="absolute top-20 right-[-120px] w-[480px] h-[480px] bg-[var(--t-accent)]/20 blur-3xl animate-blob"
            style={{ animationDelay: '-7s' }}
          />
          <div
            className="absolute bottom-[-160px] left-1/3 w-[420px] h-[420px] bg-[var(--t-500)]/15 blur-3xl animate-blob"
            style={{ animationDelay: '-12s' }}
          />
        </div>
        <ThemeParticles />

        <div className="relative max-w-[1240px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-10 items-center">
          <motion.div style={{ y: textY }} className="lg:col-span-6">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="inline-flex items-center gap-2.5 pl-2 pr-3.5 py-1.5 rounded-full border border-[var(--border-subtle)] glass font-subtle text-[13px] text-[var(--text-secondary)]"
            >
              <span className="relative flex h-2 w-2 ml-1">
                <span className="absolute inline-flex h-full w-full rounded-full bg-[var(--t-500)] animate-ping-soft" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--t-500)]" />
              </span>
              Live in Pune, Bengaluru, Mumbai &amp; beyond
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
              className="mt-6 font-display font-extrabold text-[clamp(2.3rem,4.6vw,4rem)] leading-[1.02] tracking-[-0.02em]"
            >
              <span className="block">Find your people.</span>
              <RotatingWord />
              <span className="block">together.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="mt-6 font-subtle text-[17px] sm:text-lg leading-[1.7] text-[var(--text-secondary)] max-w-[500px]"
            >
              Care about the planet?
              Let's meet!
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="mt-9"
            >
              <Link
                to="/auth"
                className="group relative inline-flex items-center gap-2.5 h-[56px] px-8 rounded-[16px] bg-[var(--t-800)] dark:bg-[var(--t-500)] text-white font-display font-bold uppercase tracking-wide overflow-hidden shadow-[0_16px_32px_-14px_color-mix(in_srgb,var(--t-800)_80%,transparent)]"
              >
                <span className="absolute inset-0 -translate-x-full group-hover:translate-x-0 bg-[var(--t-500)] transition-transform duration-500 ease-out" />
                <span className="relative">Get started</span>
                <ArrowRight className="relative w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
              className="mt-9 flex items-center gap-3"
            >
              <div className="flex -space-x-2.5">
                {['var(--t-500)', 'var(--t-accent)', '#E88976', 'var(--t-300)', 'var(--t-800)'].map((c, i) => (
                  <motion.span
                    key={c}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.8 + i * 0.08, type: 'spring', stiffness: 400 }}
                    style={{ backgroundColor: c }}
                    className="w-9 h-9 rounded-full border-2 border-[var(--bg-canvas)] text-white text-[11px] font-bold flex items-center justify-center"
                  >
                    {['AM', 'RK', 'SP', 'NV', 'JD'][i]}
                  </motion.span>
                ))}
              </div>
              <p className="text-sm leading-tight">
                <span className="font-display font-bold uppercase text-[var(--text-primary)]">12,400+ neighbours</span>
                <br />
                <span className="font-subtle text-[var(--text-secondary)]">already showing up</span>
              </p>
            </motion.div>
          </motion.div>

          {/* Visual collage */}
          <div className="lg:col-span-6 relative">
            <motion.div
              initial={{ opacity: 0, scale: 0.94, rotate: -2 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ delay: 0.3, duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}
              className="relative h-[380px] sm:h-[480px] rounded-[28px] overflow-hidden border border-[var(--border-subtle)] shadow-[0_40px_80px_-40px_color-mix(in_srgb,var(--t-800)_60%,transparent)]"
            >
              <motion.img
                style={{ y: imageY, scale: 1.15 }}
                key={theme.heroImage}
                src={theme.heroImage}
                alt={theme.heroImageAlt}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 text-white">
                <p className="font-subtle text-xs uppercase tracking-[0.16em] text-white/75">{theme.heroCaption.kicker}</p>
                <p className="font-display text-lg font-bold uppercase">{theme.heroCaption.title}</p>
              </div>
            </motion.div>


          </div>
        </div>
      </section>

      {theme.particles === 'bubbles' && <WaveBand className="relative z-10 -mt-14 h-14" />}

      {/* ───── Activity marquee band (straight) ───── */}
      <section className="relative z-10 bg-gradient-earth-animated text-white py-7 shadow-[0_20px_50px_-30px_rgba(0,0,0,0.6)]">
        <Marquee duration={45} fade={false} gapClassName="gap-10">
          {theme.activities.map((a, i) => (
            <span key={a} className="flex items-center gap-10">
              <span
                className={`font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-tight whitespace-nowrap ${
                  i % 2 ? 'outline-text text-[var(--t-200)]' : ''
                }`}
              >
                {a}
              </span>
              <MotifIcon className="w-7 h-7 text-[var(--t-accent)] shrink-0" />
            </span>
          ))}
        </Marquee>
      </section>

      {/* ───── Stats ───── */}
      <section className="relative z-10 max-w-[1240px] mx-auto px-5 sm:px-8 pt-24 pb-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {IMPACT_STATS.map((stat, i) => (
            <motion.div
              key={stat.label}
              variants={reveal}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: '-60px' }}
              custom={i}
              className="card-lift rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6"
            >
              <p className="font-display text-3xl sm:text-[42px] font-extrabold tracking-tight text-[var(--t-800)] dark:text-[var(--t-50)] leading-none">
                <CountUp value={stat.value} suffix={stat.suffix} decimals={stat.decimals} />
              </p>
              <p className="mt-3 font-subtle text-sm text-[var(--text-secondary)] leading-snug">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ───── How it works ───── */}
      <section id="how" className="relative z-10 max-w-[1240px] mx-auto px-5 sm:px-8 py-24 lg:py-32 scroll-mt-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-12 items-center">
          {/* Left: heading on two lines */}
          <motion.div
            variants={reveal}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="lg:col-span-5"
          >
            <p className="font-subtle text-sm uppercase tracking-[0.22em] text-[var(--t-500)]">How Earthly works</p>
            <h2 className="mt-4 font-display font-extrabold text-[clamp(1.9rem,3.7vw,3.4rem)] leading-[1] tracking-[-0.02em]">
              <span className="block whitespace-nowrap">From scrolling,</span>
              <span className="block whitespace-nowrap text-gradient-earth">to showing up.</span>
            </h2>
          </motion.div>

          {/* Right: 2×2 flow  [1][2] / [4][3] */}
          <div className="lg:col-span-7">
            <div ref={flowRef} className="relative grid grid-cols-2 gap-8 sm:gap-12">
              {/* Connector through the card centres: 1 → 2 → 3 → 4, dashed 4 → 1 closes the loop */}
              <svg
                aria-hidden="true"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="absolute inset-0 w-full h-full z-0 overflow-visible"
              >
                <motion.path
                  d="M25 25 H75 V75 H25"
                  fill="none"
                  style={{ stroke: 'var(--t-500)' }}
                  strokeWidth={0.7}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  viewport={{ once: true, margin: '-80px' }}
                  transition={{ duration: 1.6, ease: [0.2, 0.8, 0.2, 1] }}
                />
                <motion.path
                  d="M25 75 V25"
                  fill="none"
                  style={{ stroke: 'var(--t-300)' }}
                  strokeWidth={0.6}
                  strokeDasharray="1.6 1.6"
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 1.6, duration: 0.6 }}
                />
              </svg>

              {GRID_ORDER.map((stepIdx) => (
                <FlowCard key={STEPS[stepIdx]} stepIdx={stepIdx} filled={filledCount > stepIdx} />
              ))}

              {/* Arrows in the gaps, showing direction of the flow */}
              <FlowArrow className="left-1/2 top-1/4" rotate={0} delay={0.5} />
              <FlowArrow className="left-3/4 top-1/2" rotate={90} delay={0.9} />
              <FlowArrow className="left-1/2 top-3/4" rotate={180} delay={1.3} />
              <FlowArrow className="left-1/4 top-1/2" rotate={-90} delay={1.8} dashed />
            </div>
          </div>
        </div>
      </section>

      {/* ───── Footer ───── */}
      <footer className="relative z-10 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 pt-12 pb-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <p className="font-subtle text-sm text-[var(--text-secondary)] max-w-xs">
              Connect with people. Discover communities. Act locally.
            </p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 font-subtle text-sm text-[var(--text-secondary)]">
              {['Contact', 'Privacy', 'Terms', 'Instagram', 'LinkedIn'].map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => handleFooterNotice(l)}
                  className="hover:text-[var(--text-primary)] cursor-pointer"
                >
                  {l}
                </button>
              ))}
            </div>
          </div>
          <p
            aria-hidden="true"
            className="mt-10 font-display font-extrabold tracking-[-0.06em] leading-[0.8] text-[clamp(5rem,20vw,17rem)] text-center outline-text text-[var(--t-500)]/40 select-none"
          >
            earthly.
          </p>
          <p className="mt-6 text-center font-subtle text-xs text-[var(--text-muted)]">© 2026 earthly.</p>
        </div>
      </footer>
    </div>
  );
};
