import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useSpring,
  useInView,
  useMotionValueEvent,
  animate,
  type MotionValue,
} from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BrandWordmark } from '../components/common/BrandWordmark';
import { Marquee } from '../components/common/Marquee';
import { WaveBand } from '../components/common/ThemeParticles';
import { AmbientBackground } from '../components/common/AmbientBackground';
import { ImpactMap } from '../components/landing/ImpactMap';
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
          <span className="text-[var(--t-500)]">{words[index]}</span>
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

/** Direction each card's colour sweeps in from, following the flow (1, 2 → from left; 3 → from top; 4 → from right). */
const FILL_AXIS: ('x' | 'y')[] = ['x', 'x', 'y', 'x'];
const FILL_SIGN = [-1, -1, -1, 1];

/**
 * One numbered card. Its colour fill is tied to the scroll position: card N fills
 * during the N-th quarter of the section's scroll range, so scrolling down fills
 * 1 → 2 → 3 → 4 in order, and scrolling back up empties them in reverse.
 */
const FlowCard: React.FC<{ stepIdx: number; progress: MotionValue<number> }> = ({ stepIdx, progress }) => {
  const start = stepIdx / 4;
  const fill = useTransform(progress, [start, start + 0.25], [0, 1], { clamp: true });
  const offset = useTransform(fill, (v) => `${FILL_SIGN[stepIdx] * 101 * (1 - v)}%`);
  const [on, setOn] = useState(false);
  useMotionValueEvent(fill, 'change', (v) => setOn(v > 0.55));

  return (
    <motion.div
      variants={reveal}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-40px' }}
      custom={stepIdx}
      className="@container group relative z-10 aspect-square rounded-[22px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden card-lift"
    >
      {/* Colour sweep, same colour as the Get started button */}
      <motion.span
        aria-hidden="true"
        className="absolute inset-0 bg-[var(--t-800)] dark:bg-[var(--t-600)]"
        style={FILL_AXIS[stepIdx] === 'x' ? { x: offset } : { y: offset }}
      />
      {/* Watermark number filling the card */}
      <span
        aria-hidden="true"
        className={`absolute inset-0 flex items-center justify-center font-display font-extrabold leading-none select-none text-[88cqw] tracking-[-0.06em] transition-all duration-500 ${
          on ? 'text-[var(--t-accent)] opacity-[0.22] scale-105' : 'text-[var(--t-500)] opacity-[0.14]'
        }`}
      >
        {stepIdx + 1}
      </span>
      <div className="relative h-full flex items-center justify-center text-center p-3">
        <h3
          className={`font-display font-extrabold uppercase text-[clamp(0.85rem,10cqw,1.7rem)] leading-[1.05] transition-colors duration-500 ${
            on ? 'text-white' : 'text-[var(--t-800)] dark:text-[var(--t-50)]'
          }`}
        >
          {STEPS[stepIdx]}
        </h3>
      </div>
    </motion.div>
  );
};

/**
 * Footer wordmark: hollow outline that fills with a moving theme gradient as the
 * footer scrolls into view, letters rising in one by one.
 */
const FooterWordmark: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] });
  const p = useSpring(scrollYProgress, { stiffness: 90, damping: 22 });
  const clip = useTransform(p, (v) => `inset(-20% ${100 - Math.min(1, v * 1.15) * 110}% -35% -5%)`);
  const letters = 'earthly.'.split('');
  const word = (cls: string) => (
    <span className={cls}>
      {letters.map((l, i) => (
        <motion.span
          key={i}
          className="inline-block"
          initial={{ y: '40%', opacity: 0 }}
          whileInView={{ y: '0%', opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.06, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          {l}
        </motion.span>
      ))}
    </span>
  );
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="relative mt-10 mx-auto w-fit font-display font-extrabold tracking-[-0.06em] leading-[0.85] text-[clamp(5rem,20vw,17rem)] select-none"
    >
      {word('block outline-text text-[var(--t-500)]/45')}
      <motion.span className="absolute inset-0 block" style={{ clipPath: clip }}>
        <span className="block text-gradient-flow pb-[0.25em] -mb-[0.25em] pr-[0.08em] -mr-[0.08em]">
          {/* padding gives the gradient room to paint the "y" tail; negative margin keeps alignment */}
          {/* same per-letter boxes as the outline layer so the two line up exactly */}
          {letters.map((l, i) => (
            <span key={i} className="inline-block">
              {l}
            </span>
          ))}
        </span>
      </motion.span>
    </div>
  );
};

/* ───────────────────────── page ───────────────────────── */

/** Hero text: fades in while rising from below; `custom` is the stagger delay in seconds. */
const RISE = {
  hidden: { opacity: 0, y: 36 },
  show: (d: number) => ({ opacity: 1, y: 0, transition: { delay: d, duration: 0.9, ease: [0.22, 1, 0.36, 1] as const } }),
};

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
  const textY = useTransform(heroProgress, [0, 1], [0, 60]);

  const flowRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: flowScroll } = useScroll({ target: flowRef, offset: ['start 0.62', 'start 0.08'] });
  const flowProgress = useSpring(flowScroll, { stiffness: 110, damping: 26, restDelta: 0.001 });

  /** On the landing page the logo scrolls back to the top instead of navigating. */
  const scrollToTop = (e: React.MouseEvent) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // hero order: "Why EARTHLY?" → map → (as the pins arrive) the text on the left
  const [heroTextIn, setHeroTextIn] = useState(false);

  const handleFooterNotice = (label: string) => {
    showToast(`${label} information is part of the upcoming public launch.`, 'info');
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] overflow-x-hidden">
      <AmbientBackground />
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

        <div className="relative max-w-[1240px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-[auto_minmax(0,1fr)] gap-14 lg:gap-10 items-center">
          {/* hidden until the map's pins start appearing, then rises in from below */}
          <motion.div
            style={{ y: textY }}
            initial="hidden"
            animate={heroTextIn ? 'show' : 'hidden'}
            className="lg:max-w-[540px]"
          >
            <motion.h1
              variants={RISE}
              custom={0}
              className="font-display font-extrabold text-[clamp(2.2rem,3.8vw,3.5rem)] leading-[1.02] tracking-[-0.02em] lg:whitespace-nowrap"
            >
              <span className="block">Find your people.</span>
              <RotatingWord />
              <span className="block">together.</span>
            </motion.h1>

            <motion.p
              variants={RISE}
              custom={0.15}
              className="mt-7 font-display font-extrabold uppercase text-[clamp(1.35rem,2.2vw,1.95rem)] leading-[1.1] tracking-[-0.01em]"
            >
              <span className="block text-[var(--text-primary)]">Care about the planet?</span>
              <span className="relative isolate inline-block text-[var(--t-500)]">
                Let's meet!
                <motion.span
                  aria-hidden="true"
                  variants={{
                    hidden: { scaleX: 0 },
                    show: { scaleX: 1, transition: { delay: 0.9, duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
                  }}
                  className="absolute -z-10 left-[-4px] right-[-4px] bottom-[0.06em] h-[0.38em] origin-left rounded-[6px] bg-[var(--t-accent)]/45"
                />
              </span>
            </motion.p>

            <motion.div variants={RISE} custom={0.3} className="mt-9">
              <Link
                to="/auth"
                className="group relative inline-flex items-center gap-2.5 h-[56px] px-8 rounded-[16px] bg-[var(--t-800)] dark:bg-[var(--t-500)] text-white font-display font-bold uppercase tracking-wide overflow-hidden shadow-[0_16px_32px_-14px_color-mix(in_srgb,var(--t-800)_80%,transparent)]"
              >
                <span className="absolute inset-0 -translate-x-full group-hover:translate-x-0 bg-[var(--t-500)] transition-transform duration-500 ease-out" />
                <span className="relative">Get started</span>
                <ArrowRight className="relative w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </motion.div>

            <motion.div variants={RISE} custom={0.45} className="mt-9 flex items-center gap-3">
              <div className="flex -space-x-2.5">
                {['var(--t-500)', 'var(--t-accent)', '#E88976', 'var(--t-300)', 'var(--t-800)'].map((c, i) => (
                  <motion.span
                    key={c}
                    variants={{
                      hidden: { scale: 0 },
                      show: { scale: 1, transition: { delay: 0.6 + i * 0.08, type: 'spring', stiffness: 400 } },
                    }}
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
          {/* map is free on the page background and bleeds a little past the grid on wide screens */}
          <div className="relative w-full max-w-[700px] mx-auto lg:mr-0">
            <ImpactMap onPinsStart={() => setHeroTextIn(true)} />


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

      {/* ───── Stats + How it works: one screen ───── */}
      <div className="relative z-10 min-h-[100svh] flex flex-col justify-center gap-10 lg:gap-12 py-14">
      <section className="relative z-10 w-full max-w-[1240px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {IMPACT_STATS.map((stat, i) => (
            <motion.div
              key={stat.label}
              variants={reveal}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: '-60px' }}
              custom={i}
              className="card-lift rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-5"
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
      <section id="how" className="relative z-10 w-full max-w-[1240px] mx-auto px-5 sm:px-8 scroll-mt-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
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
              <span className="block whitespace-nowrap text-[var(--t-500)]">to showing up.</span>
            </h2>
          </motion.div>

          {/* Right: 2×2 flow  [1][2] / [4][3] */}
          <div className="lg:col-span-7">
            {/* width is capped by the screen height so stats + cards fit in one view */}
            <div
              ref={flowRef}
              className="relative grid grid-cols-2 gap-6 sm:gap-10 w-full max-w-[min(100%,calc(100svh-330px))] min-w-[260px] mx-auto lg:mr-0"
            >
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
                <FlowCard key={STEPS[stepIdx]} stepIdx={stepIdx} progress={flowProgress} />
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
      </div>

      {/* ───── Footer ───── */}
      <footer className="relative z-10 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 pt-12 pb-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <p className="font-subtle text-[18px] text-[var(--text-secondary)] max-w-xs">
              The future is a shared responsibility.
            </p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 font-subtle text-[13px] text-[var(--text-secondary)]">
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
          <FooterWordmark />
          <p className="mt-6 text-center font-subtle text-xs text-[var(--text-muted)]">© 2026 earthly.</p>
        </div>
      </footer>
    </div>
  );
};
