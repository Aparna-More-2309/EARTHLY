import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useSpring,
  useInView,
  useMotionValue,
  animate,
} from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  MapPin,
  Users,
  Compass,
  Sprout,
  HeartHandshake,
  BadgeCheck,
  Leaf,
  Menu,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { IMAGES } from '../data/assets';
import { BrandWordmark } from '../components/common/BrandWordmark';
import { MediaCover } from '../components/common/MediaCover';
import { Marquee } from '../components/common/Marquee';

/* ───────────────────────── content ───────────────────────── */

const ROTATING_ACTIONS = [
  'Plant trees',
  'Clean lakes',
  'Walk trails',
  'Restore parks',
  'Grow gardens',
];

const ACTIVITIES = [
  'Tree Plantation',
  'Lake Cleanups',
  'Nature Walks',
  'Heritage Trails',
  'Composting Circles',
  'Beach Drives',
  'Seed Swaps',
  'Sunrise Cycling',
  'Waste Audits',
  'Bird Counts',
];

const HOW_IT_WORKS = [
  {
    icon: Compass,
    title: 'Discover',
    description:
      'Find plantation drives, cleanups and nature walks happening near you — filtered by city, cause and date.',
  },
  {
    icon: Users,
    title: 'Connect',
    description:
      'Join local, campus and cause-based communities of people who care about the same things you do.',
  },
  {
    icon: Sprout,
    title: 'Participate',
    description:
      'Register in two clicks, see who else is going, and show up. Or host your own drive in minutes.',
  },
  {
    icon: BadgeCheck,
    title: 'Make it count',
    description:
      'Every event an organiser verifies you attended lands on your Earthly Passport — real impact, no vanity metrics.',
  },
];

const IMPACT_STATS = [
  { value: 12400, suffix: '+', label: 'Neighbours across 9 Indian cities' },
  { value: 86, suffix: '', label: 'Local & campus communities' },
  { value: 340, suffix: '+', label: 'Real-world events in 2026' },
  { value: 4.8, suffix: ' hrs', decimals: 1, label: 'Avg. monthly hands-on time' },
];

/* Deterministic "random" leaves so renders are stable */
const LEAVES = Array.from({ length: 14 }, (_, i) => ({
  left: (i * 37) % 100,
  delay: -((i * 2.3) % 18),
  duration: 14 + ((i * 7) % 10),
  size: 14 + ((i * 5) % 14),
  drift: ((i % 2 ? 1 : -1) * (40 + ((i * 13) % 80))),
  spin: 360 + ((i * 90) % 360),
  color: ['#347A5A', '#6FBF8E', '#E8B85C', '#9CCB9F'][i % 4],
}));

/* ───────────────────────── small motion helpers ───────────────────────── */

const reveal = {
  hidden: { opacity: 0, y: 28 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: i * 0.08, ease: [0.2, 0.8, 0.2, 1] as const },
  }),
};

const LeafIcon: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={color} aria-hidden="true">
    <path d="M20.5 3.5C11 3.5 4 8.5 4 16c0 1.5.4 2.9 1 4.1C6.6 13.8 11 10 16 8c-4.3 2.6-7.7 6.4-9.5 11.5 1.3.8 2.8 1.2 4.5 1.2 7.5 0 9.5-8 9.5-17.2z" />
  </svg>
);

const FallingLeaves: React.FC<{ count?: number }> = ({ count = LEAVES.length }) => (
  <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
    {LEAVES.slice(0, count).map((leaf, i) => (
      <span
        key={i}
        className="absolute top-0"
        style={
          {
            left: `${leaf.left}%`,
            animation: `leaf-fall ${leaf.duration}s linear ${leaf.delay}s infinite`,
            '--drift': `${leaf.drift}px`,
            '--spin': `${leaf.spin}deg`,
            opacity: 0,
          } as React.CSSProperties
        }
      >
        <LeafIcon size={leaf.size} color={leaf.color} />
      </span>
    ))}
  </div>
);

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

/** Card that tilts toward the cursor. */
const TiltCard: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => {
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 200, damping: 18 });
  const sry = useSpring(ry, { stiffness: 200, damping: 18 });

  return (
    <motion.div
      style={{ rotateX: srx, rotateY: sry, transformPerspective: 900 }}
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        ry.set(((e.clientX - r.left) / r.width - 0.5) * 10);
        rx.set(-((e.clientY - r.top) / r.height - 0.5) * 10);
      }}
      onMouseLeave={() => {
        rx.set(0);
        ry.set(0);
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

const RotatingWord: React.FC = () => {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setIndex((i) => (i + 1) % ROTATING_ACTIONS.length), 2400);
    return () => clearInterval(id);
  }, []);

  return (
    <span className="relative block h-[1.18em] overflow-hidden">
      <AnimatePresence mode="wait">
        <motion.span
          key={ROTATING_ACTIONS[index]}
          initial={{ y: '100%', opacity: 0 }}
          animate={{ y: '0%', opacity: 1 }}
          exit={{ y: '-100%', opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
          className="block whitespace-nowrap pb-[0.1em]"
        >
          <span className="text-gradient-earth">{ROTATING_ACTIONS[index]}</span>
        </motion.span>
      </AnimatePresence>
    </span>
  );
};

const CircularBadge: React.FC = () => (
  <div className="relative w-[112px] h-[112px]">
    <svg viewBox="0 0 100 100" className="absolute inset-0 animate-spin-slow" aria-hidden="true">
      <defs>
        <path id="circle-path" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
      </defs>
      <text className="fill-[#183D32] dark:fill-[#E7F0E9]" fontSize="10.5" fontWeight="700" letterSpacing="2.6">
        <textPath href="#circle-path">JOIN • ACT • BELONG • GROW • </textPath>
      </text>
    </svg>
    <div className="absolute inset-[30px] rounded-full bg-[#E8B85C] flex items-center justify-center shadow-lg">
      <Leaf className="w-6 h-6 text-[#183D32]" />
    </div>
  </div>
);

/* ───────────────────────── page ───────────────────────── */

export const LandingPage: React.FC = () => {
  const { communities, events, showToast } = useApp();
  const featuredCommunities = communities.filter((c) => c.featured).slice(0, 3);
  const upcomingEvents = events.slice(0, 6);
  const [mobileOpen, setMobileOpen] = useState(false);

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const imageY = useTransform(heroProgress, [0, 1], ['0%', '18%']);
  const cardY = useTransform(heroProgress, [0, 1], [0, -90]);
  const textY = useTransform(heroProgress, [0, 1], [0, 60]);

  const handleFooterNotice = (label: string) => {
    showToast(`${label} information is part of the upcoming public launch.`, 'info');
  };

  const navLinks = [
    { href: '#how', label: 'How it works' },
    { href: '/communities', label: 'Communities' },
    { href: '/events', label: 'Events' },
  ];

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] overflow-x-hidden">
      {/* Scroll progress */}
      <motion.div
        style={{ scaleX: progress }}
        className="fixed top-0 inset-x-0 h-[3px] origin-left z-50 bg-gradient-to-r from-[#347A5A] via-[#6FBF8E] to-[#E8B85C]"
      />

      {/* ───── Floating nav ───── */}
      <header className="fixed top-0 inset-x-0 z-40 px-3 sm:px-5 pt-3">
        <motion.div
          initial={{ y: -30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
          className="max-w-[1240px] mx-auto glass border border-[var(--border-subtle)] rounded-[20px] shadow-[0_12px_32px_-20px_rgba(24,61,50,0.5)]"
        >
          <div className="h-[62px] px-4 sm:px-5 flex items-center justify-between gap-6">
            <Link to="/" aria-label="Earthly Home">
              <BrandWordmark size="md" />
            </Link>
            <nav aria-label="Primary" className="hidden md:flex items-center gap-1 text-sm font-medium">
              {navLinks.map((l) =>
                l.href.startsWith('#') ? (
                  <a
                    key={l.href}
                    href={l.href}
                    className="px-3.5 py-2 rounded-[10px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors"
                  >
                    {l.label}
                  </a>
                ) : (
                  <Link
                    key={l.href}
                    to={l.href}
                    className="px-3.5 py-2 rounded-[10px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors"
                  >
                    {l.label}
                  </Link>
                )
              )}
            </nav>
            <div className="flex items-center gap-2">
              <Link
                to="/home"
                className="hidden sm:inline-flex px-3.5 py-2 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                Log in
              </Link>
              <Link
                to="/home"
                className="group inline-flex items-center gap-1.5 h-10 px-4 rounded-[12px] bg-[#183D32] dark:bg-[#347A5A] text-white text-sm font-semibold hover:bg-[#122F26] transition-colors"
              >
                Join Earthly
                <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
              <button
                type="button"
                aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
                onClick={() => setMobileOpen((o) => !o)}
                className="md:hidden w-10 h-10 inline-flex items-center justify-center rounded-[12px] hover:bg-[var(--bg-subtle)] cursor-pointer"
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
          <AnimatePresence>
            {mobileOpen && (
              <motion.nav
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="md:hidden overflow-hidden border-t border-[var(--border-subtle)]"
              >
                <div className="p-3 flex flex-col">
                  {navLinks.map((l) =>
                    l.href.startsWith('#') ? (
                      <a
                        key={l.href}
                        href={l.href}
                        onClick={() => setMobileOpen(false)}
                        className="px-3 py-2.5 rounded-[10px] text-sm font-medium hover:bg-[var(--bg-subtle)]"
                      >
                        {l.label}
                      </a>
                    ) : (
                      <Link
                        key={l.href}
                        to={l.href}
                        className="px-3 py-2.5 rounded-[10px] text-sm font-medium hover:bg-[var(--bg-subtle)]"
                      >
                        {l.label}
                      </Link>
                    )
                  )}
                </div>
              </motion.nav>
            )}
          </AnimatePresence>
        </motion.div>
      </header>

      {/* ───── Hero ───── */}
      <section ref={heroRef} className="relative pt-[120px] pb-20 lg:pt-[140px] lg:pb-28">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-24 -left-24 w-[520px] h-[520px] bg-[#6FBF8E]/25 blur-3xl animate-blob" />
          <div
            className="absolute top-20 right-[-120px] w-[480px] h-[480px] bg-[#E8B85C]/20 blur-3xl animate-blob"
            style={{ animationDelay: '-7s' }}
          />
          <div
            className="absolute bottom-[-160px] left-1/3 w-[420px] h-[420px] bg-[#347A5A]/15 blur-3xl animate-blob"
            style={{ animationDelay: '-12s' }}
          />
        </div>
        <FallingLeaves />

        <div className="relative max-w-[1240px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-10 items-center">
          <motion.div style={{ y: textY }} className="lg:col-span-6">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="inline-flex items-center gap-2.5 pl-2 pr-3.5 py-1.5 rounded-full border border-[var(--border-subtle)] glass text-[13px] font-medium text-[var(--text-secondary)]"
            >
              <span className="relative flex h-2 w-2 ml-1">
                <span className="absolute inline-flex h-full w-full rounded-full bg-[#347A5A] animate-ping-soft" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#347A5A]" />
              </span>
              Live in Pune, Bengaluru, Mumbai &amp; beyond
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
              className="mt-6 font-display font-extrabold text-[clamp(2.5rem,5.2vw,4.4rem)] leading-[1.04] tracking-[-0.035em]"
            >
              <span className="block">Find your people.</span>
              <RotatingWord />
              <span className="block">together.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="mt-6 text-[17px] sm:text-lg leading-[1.65] text-[var(--text-secondary)] max-w-[520px]"
            >
              Earthly connects people who care about the planet with local communities and
              real-world activities — so caring turns into showing up.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="mt-9 flex flex-wrap items-center gap-3.5"
            >
              <Link
                to="/home"
                className="group relative inline-flex items-center gap-2 h-[52px] px-7 rounded-[14px] bg-[#183D32] dark:bg-[#347A5A] text-white font-semibold overflow-hidden shadow-[0_16px_32px_-14px_rgba(24,61,50,0.8)]"
              >
                <span className="absolute inset-0 -translate-x-full group-hover:translate-x-0 bg-[#347A5A] transition-transform duration-500 ease-out" />
                <span className="relative">Get started — it&apos;s free</span>
                <ArrowRight className="relative w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                to="/events"
                className="inline-flex items-center gap-2 h-[52px] px-6 rounded-[14px] border border-[var(--border-strong)] bg-[var(--bg-surface)] font-semibold hover:bg-[var(--bg-subtle)] transition-colors"
              >
                <Calendar className="w-4 h-4" />
                Browse events
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
              className="mt-9 flex items-center gap-3"
            >
              <div className="flex -space-x-2.5">
                {['#347A5A', '#E8B85C', '#E88976', '#5E85A3', '#183D32'].map((c, i) => (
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
              <p className="text-sm text-[var(--text-secondary)] leading-tight">
                <span className="font-semibold text-[var(--text-primary)]">12,400+ neighbours</span>
                <br />
                already showing up
              </p>
            </motion.div>
          </motion.div>

          {/* Visual collage */}
          <div className="lg:col-span-6 relative">
            <motion.div
              initial={{ opacity: 0, scale: 0.94, rotate: -2 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ delay: 0.3, duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}
              className="relative h-[380px] sm:h-[480px] rounded-[28px] overflow-hidden border border-[var(--border-subtle)] shadow-[0_40px_80px_-40px_rgba(24,61,50,0.6)]"
            >
              <motion.img
                style={{ y: imageY, scale: 1.15 }}
                src={IMAGES.heroGathering}
                alt="Community members sharing plants together at a sunlit park"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 text-white">
                <p className="text-xs uppercase tracking-[0.14em] text-white/75">Last Sunday</p>
                <p className="font-display text-lg font-bold">Plant Swap · Lalbagh East Lawn</p>
              </div>
            </motion.div>

            {/* Floating cards */}
            <motion.div
              style={{ y: cardY }}
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.8, duration: 0.6 }}
              className="absolute -left-4 sm:-left-10 top-10"
            >
              <div className="animate-float glass border border-[var(--border-subtle)] rounded-[18px] p-3.5 pr-5 flex items-center gap-3 shadow-xl">
                <span className="w-11 h-11 rounded-[12px] bg-[var(--bg-sage)] flex items-center justify-center">
                  <Sprout className="w-5 h-5 text-[#347A5A]" />
                </span>
                <div>
                  <p className="text-[11px] text-[var(--text-muted)]">Verified attendees this month</p>
                  <p className="font-display text-lg font-extrabold">
                    <CountUp value={1286} />
                  </p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 1, duration: 0.6 }}
              className="absolute -right-2 sm:-right-6 bottom-24"
            >
              <div
                className="animate-float glass border border-[var(--border-subtle)] rounded-[18px] p-3.5 w-[230px] shadow-xl"
                style={{ animationDelay: '-3s' }}
              >
                <p className="text-[11px] font-semibold text-[#347A5A] uppercase tracking-wide">
                  Up next · Sun 7:00 AM
                </p>
                <p className="mt-1 text-sm font-bold leading-snug">Agara Lake Community Cleanup</p>
                <div className="mt-2.5 h-1.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: '72%' }}
                    transition={{ delay: 1.4, duration: 1.4, ease: 'easeOut' }}
                    className="h-full rounded-full bg-gradient-to-r from-[#347A5A] to-[#E8B85C]"
                  />
                </div>
                <p className="mt-1.5 text-[11px] text-[var(--text-muted)]">43 of 60 spots filled</p>
              </div>
            </motion.div>

            <div className="absolute -top-8 right-6 hidden sm:block">
              <CircularBadge />
            </div>
          </div>
        </div>
      </section>

      {/* ───── Activity marquee band ───── */}
      <section className="relative bg-gradient-earth-animated text-white py-7 -rotate-[1.2deg] scale-[1.03] shadow-[0_20px_50px_-30px_rgba(0,0,0,0.6)]">
        <Marquee duration={45} fade={false} gapClassName="gap-10">
          {ACTIVITIES.map((a, i) => (
            <span key={a} className="flex items-center gap-10">
              <span
                className={`font-display text-3xl sm:text-5xl font-extrabold tracking-tight whitespace-nowrap ${
                  i % 2 ? 'outline-text text-[#9CCB9F]' : ''
                }`}
              >
                {a}
              </span>
              <Leaf className="w-7 h-7 text-[#E8B85C] shrink-0" />
            </span>
          ))}
        </Marquee>
      </section>

      {/* ───── Stats ───── */}
      <section className="max-w-[1240px] mx-auto px-5 sm:px-8 pt-24 pb-6">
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
              <p className="font-display text-3xl sm:text-[42px] font-extrabold tracking-tight text-[#183D32] dark:text-[#E7F0E9] leading-none">
                <CountUp value={stat.value} suffix={stat.suffix} decimals={stat.decimals} />
              </p>
              <p className="mt-3 text-sm text-[var(--text-secondary)] leading-snug">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ───── How it works ───── */}
      <section id="how" className="max-w-[1240px] mx-auto px-5 sm:px-8 py-20 lg:py-28 scroll-mt-24">
        <motion.div
          variants={reveal}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="max-w-2xl"
        >
          <p className="text-sm font-semibold text-[#347A5A] uppercase tracking-[0.14em]">How Earthly works</p>
          <h2 className="mt-3 font-display text-3xl sm:text-5xl font-extrabold tracking-[-0.03em] text-balance">
            From scrolling <span className="text-gradient-earth">to showing up.</span>
          </h2>
        </motion.div>

        <div className="mt-14 relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <motion.div
            aria-hidden="true"
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.4, ease: [0.2, 0.8, 0.2, 1] }}
            className="hidden lg:block absolute top-[46px] left-[8%] right-[8%] h-[2px] origin-left bg-gradient-to-r from-[#347A5A] via-[#6FBF8E] to-[#E8B85C]"
          />
          {HOW_IT_WORKS.map((item, i) => (
            <motion.div
              key={item.title}
              variants={reveal}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: '-40px' }}
              custom={i + 1}
              className="group relative card-lift rounded-[22px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 hover:border-[#347A5A]/50"
            >
              <div className="relative z-10 w-14 h-14 rounded-[16px] bg-[var(--bg-sage)] flex items-center justify-center transition-all duration-300 group-hover:bg-[#183D32] group-hover:rotate-[-8deg]">
                <item.icon className="w-6 h-6 text-[#347A5A] transition-colors group-hover:text-[#E8B85C]" />
              </div>
              <span className="absolute top-5 right-6 font-display text-5xl font-extrabold text-[var(--bg-subtle)] select-none">
                0{i + 1}
              </span>
              <h3 className="mt-6 font-display text-xl font-bold">{item.title}</h3>
              <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
                {item.description}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ───── Featured communities ───── */}
      <section className="relative bg-[var(--bg-surface)] border-y border-[var(--border-subtle)] py-20 lg:py-28 overflow-hidden">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
          <motion.div
            variants={reveal}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="flex flex-col sm:flex-row sm:items-end justify-between gap-5"
          >
            <div>
              <p className="text-sm font-semibold text-[#347A5A] uppercase tracking-[0.14em]">Communities</p>
              <h2 className="mt-3 font-display text-3xl sm:text-5xl font-extrabold tracking-[-0.03em]">
                Groups already
                <br />
                building together
              </h2>
            </div>
            <Link
              to="/communities"
              className="group inline-flex items-center gap-2 text-sm font-semibold hover:text-[#347A5A] transition-colors"
            >
              Browse all communities
              <span className="w-9 h-9 rounded-full border border-[var(--border-strong)] flex items-center justify-center transition-all group-hover:bg-[#183D32] group-hover:text-white group-hover:border-transparent">
                <ArrowRight className="w-4 h-4" />
              </span>
            </Link>
          </motion.div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredCommunities.map((community, i) => (
              <motion.div
                key={community.id}
                variants={reveal}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, margin: '-40px' }}
                custom={i}
              >
                <TiltCard>
                  <Link
                    to={`/communities/${community.id}`}
                    className="group block rounded-[22px] overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:shadow-[0_30px_60px_-30px_rgba(24,61,50,0.55)] transition-shadow"
                  >
                    <div className="relative aspect-[16/11] overflow-hidden">
                      <MediaCover
                        src={community.coverImage}
                        alt={community.name}
                        variant={community.artworkVariant}
                        className="group-hover:scale-[1.07] transition-transform duration-700"
                      />
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full glass text-[11px] font-semibold">
                        {community.category}
                      </span>
                      <span className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 text-[#183D32] flex items-center justify-center opacity-0 -translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all">
                        <ArrowUpRight className="w-4 h-4" />
                      </span>
                    </div>
                    <div className="p-5">
                      <h3 className="font-display text-lg font-bold group-hover:text-[#347A5A] transition-colors">
                        {community.name}
                      </h3>
                      <p className="mt-1.5 text-sm text-[var(--text-secondary)] leading-relaxed line-clamp-2">
                        {community.description}
                      </p>
                      <div className="mt-4 flex items-center justify-between text-xs text-[var(--text-muted)] tabular-nums">
                        <span className="inline-flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5" />
                          {community.memberCount.toLocaleString()} members
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" />
                          {community.location}
                        </span>
                      </div>
                    </div>
                  </Link>
                </TiltCard>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ───── Upcoming events carousel ───── */}
      <section className="py-20 lg:py-28">
        <motion.div
          variants={reveal}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="max-w-[1240px] mx-auto px-5 sm:px-8 flex flex-col sm:flex-row sm:items-end justify-between gap-5"
        >
          <div>
            <p className="text-sm font-semibold text-[#347A5A] uppercase tracking-[0.14em]">This weekend</p>
            <h2 className="mt-3 font-display text-3xl sm:text-5xl font-extrabold tracking-[-0.03em]">
              Step outside.
            </h2>
            <p className="mt-2 text-[var(--text-secondary)]">Hover to pause · click to see details</p>
          </div>
          <Link
            to="/events"
            className="group inline-flex items-center gap-2 text-sm font-semibold hover:text-[#347A5A] transition-colors"
          >
            See all events
            <span className="w-9 h-9 rounded-full border border-[var(--border-strong)] flex items-center justify-center transition-all group-hover:bg-[#183D32] group-hover:text-white group-hover:border-transparent">
              <ArrowRight className="w-4 h-4" />
            </span>
          </Link>
        </motion.div>

        <Marquee duration={55} className="mt-12" gapClassName="gap-5">
          {upcomingEvents.map((event) => {
            const filled = Math.round((event.registeredUserIds.length / event.maxParticipants) * 100);
            return (
              <Link
                key={event.id}
                to={`/events/${event.id}`}
                className="group w-[290px] sm:w-[320px] shrink-0 rounded-[22px] overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-surface)] card-lift"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <MediaCover
                    src={event.coverImage}
                    alt={event.title}
                    variant={event.artworkVariant}
                    className="group-hover:scale-[1.07] transition-transform duration-700"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-[10px] bg-white text-[#183D32] text-[12px] font-bold shadow">
                    {event.displayDate}
                  </span>
                </div>
                <div className="p-4">
                  <p className="text-xs font-semibold text-[#347A5A]">{event.category}</p>
                  <h3 className="mt-1 font-display text-base font-bold line-clamp-1 group-hover:text-[#347A5A] transition-colors">
                    {event.title}
                  </h3>
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                    <MapPin className="w-3.5 h-3.5" />
                    {event.city} · {event.startTime}
                  </p>
                  <div className="mt-3 h-1.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#347A5A] to-[#E8B85C]"
                      style={{ width: `${Math.max(6, filled)}%` }}
                    />
                  </div>
                  <p className="mt-1.5 text-[11px] text-[var(--text-muted)] tabular-nums">
                    {event.registeredUserIds.length} going · {event.maxParticipants - event.registeredUserIds.length} spots left
                  </p>
                </div>
              </Link>
            );
          })}
        </Marquee>
      </section>

      {/* ───── Principle strip ───── */}
      <section className="border-y border-[var(--border-subtle)] bg-[var(--bg-sage)]/60 py-5">
        <Marquee duration={35} reverse gapClassName="gap-8">
          {[
            'Real-world impact over likes',
            'Verified participation',
            'Beginner-friendly events',
            'Local first',
            'Community over competition',
            'Show up, not just scroll',
          ].map((t) => (
            <span key={t} className="flex items-center gap-8 text-sm sm:text-base font-semibold text-[#183D32] dark:text-[#E7F0E9] whitespace-nowrap">
              {t}
              <HeartHandshake className="w-4 h-4 text-[#347A5A]" />
            </span>
          ))}
        </Marquee>
      </section>

      {/* ───── CTA ───── */}
      <section className="max-w-[1240px] mx-auto px-5 sm:px-8 py-20 lg:py-28">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
          className="relative overflow-hidden rounded-[32px] bg-gradient-earth-animated text-white px-7 py-16 sm:px-14 sm:py-24 text-center"
        >
          <FallingLeaves count={9} />
          <div aria-hidden="true" className="absolute -top-20 -right-20 w-72 h-72 rounded-full border border-white/10" />
          <div aria-hidden="true" className="absolute -bottom-24 -left-16 w-80 h-80 rounded-full border border-white/10" />
          <div className="relative">
            <h2 className="font-display text-3xl sm:text-6xl font-extrabold tracking-[-0.035em] text-balance max-w-3xl mx-auto">
              Your community is already out there.
            </h2>
            <p className="mt-5 text-base sm:text-lg text-white/80 max-w-xl mx-auto">
              Join neighbours, students and organisers turning weekends into shared purpose.
            </p>
            <div className="mt-10 flex flex-wrap justify-center gap-3">
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}>
                <Link
                  to="/home"
                  className="inline-flex items-center gap-2 h-[54px] px-8 rounded-[14px] bg-[#E8B85C] text-[#183D32] font-bold shadow-[0_18px_40px_-16px_rgba(232,184,92,0.8)]"
                >
                  Join Earthly
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </motion.div>
              <Link
                to="/communities"
                className="inline-flex items-center gap-2 h-[54px] px-7 rounded-[14px] border border-white/30 font-semibold hover:bg-white/10 transition-colors"
              >
                Explore communities
              </Link>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ───── Footer ───── */}
      <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 pt-12 pb-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <p className="text-sm text-[var(--text-secondary)] max-w-xs">
              Connect with people. Discover communities. Act locally.
            </p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[var(--text-secondary)]">
              <a href="#how" className="hover:text-[var(--text-primary)]">How it works</a>
              <Link to="/explore" className="hover:text-[var(--text-primary)]">Explore</Link>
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
            className="mt-10 font-display font-extrabold tracking-[-0.06em] leading-[0.8] text-[clamp(5rem,20vw,17rem)] text-center outline-text text-[#347A5A]/40 select-none"
          >
            earthly.
          </p>
          <p className="mt-6 text-center text-xs text-[var(--text-muted)]">© 2026 earthly.</p>
        </div>
      </footer>
    </div>
  );
};
