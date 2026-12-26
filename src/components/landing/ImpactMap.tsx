import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence, animate, useMotionTemplate, useMotionValue, useTransform } from 'motion/react';
import { geoPath, geoProjection } from 'd3-geo';
import type { GeoRawProjection } from 'd3-geo';
import { feature, merge, mesh } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import type { MultiPolygon, MultiLineString } from 'geojson';
import countriesTopo from 'world-atlas/countries-110m.json';
import { useColorTheme } from '../../theme/useTheme';
import type { ColorTheme } from '../../types';

/* ═════════════════════════ geography (computed once) ═════════════════════════ */

const topo = countriesTopo as unknown as Topology<{ countries: GeometryCollection }>;
const geoms = topo.objects.countries.geometries.filter((g) => g.id !== '010'); // drop Antarctica

/** Miller cylindrical: the familiar "wall map" shape used in the reference images. */
const millerRaw: GeoRawProjection = (lambda, phi) => [lambda, 1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * phi))];

const W = 1000;
const H = 600;
const LAND_GEO = merge(topo, geoms as never) as MultiPolygon;
const projection = geoProjection(millerRaw).fitExtent(
  [
    [4, 4],
    [W - 4, H - 4],
  ],
  feature(topo, { type: 'GeometryCollection', geometries: geoms } as never) as never
);
const pathGen = geoPath(projection);
const LAND = pathGen(LAND_GEO) ?? '';
const BORDERS = pathGen(mesh(topo, topo.objects.countries as never, (a, b) => a !== b) as MultiLineString) ?? '';
const px = (lonLat: [number, number]) => projection(lonLat) ?? [0, 0];

/* ───────── Nature: layered pine forest generated once (seeded, so it never changes) ───────── */

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const pine = (x: number, b: number, h: number) => {
  const w = h * 0.34;
  return `M${x} ${b - h}L${x + w * 0.45} ${b - h * 0.62}H${x + w * 0.22}L${x + w * 0.72} ${b - h * 0.3}H${x + w * 0.42}L${x + w} ${b}H${x - w}L${x - w * 0.42} ${b - h * 0.3}H${x - w * 0.72}L${x - w * 0.22} ${b - h * 0.62}H${x - w * 0.45}Z`;
};
/* Nature: one even green, with darker tree silhouettes layered from the back (top) to the front (bottom). */
const FOREST_ROWS = [
  { y: 0.2, hMin: 10, hMax: 22, color: 'var(--t-500)', opacity: 0.55 },
  { y: 0.3, hMin: 14, hMax: 28, color: 'var(--t-600)', opacity: 0.75 },
  { y: 0.4, hMin: 18, hMax: 36, color: 'var(--t-600)', opacity: 0.95 },
  { y: 0.5, hMin: 22, hMax: 44, color: 'var(--t-700)', opacity: 0.8 },
  { y: 0.6, hMin: 26, hMax: 52, color: 'var(--t-700)', opacity: 1 },
  { y: 0.72, hMin: 30, hMax: 62, color: 'var(--t-800)', opacity: 0.7 },
  { y: 0.85, hMin: 36, hMax: 74, color: 'var(--t-700)', opacity: 1 },
  { y: 0.98, hMin: 40, hMax: 84, color: 'var(--t-800)', opacity: 1 },
].map((row, ri) => {
  const rand = rng(17 + ri * 101);
  const base = row.y * H;
  let d = '';
  for (let x = -10; x < W + 10; x += 4 + rand() * 8) {
    const b = base + (rand() - 0.5) * 22;
    d += pine(x, b, row.hMin + rand() * (row.hMax - row.hMin));
  }
  d += `M-10 ${base}H${W + 10}V${H}H-10Z`; // fill below the tree line
  return { ...row, d, base };
});

/* ═════════════════════════ real statistics: one complete, sourced fact per pin ═════════════════════════ */

interface Pin {
  at: [number, number];
  place: string;
  value: string;
  note: string;
  source: string;
}

const PINS: Record<ColorTheme, Pin[]> = {
  nature: [
    { at: [-52, -3], place: 'Amazon, Brazil', value: '2.8M ha', note: 'of primary rainforest lost in 2024; about two-thirds of it was burned by fires.', source: 'WRI / Global Forest Watch, 2025' },
    { at: [-67, -21], place: 'Bolivia', value: '1.5M ha', note: 'of primary forest lost in 2024, up 200% in a single year, mostly to fires.', source: 'WRI / Global Forest Watch, 2025' },
    { at: [-105, 58], place: 'Canada', value: '15M ha', note: 'of forest burned in the 2023 wildfire season, about double the old 1989 record.', source: 'Natural Resources Canada' },
    { at: [23, -2], place: 'DR Congo', value: '590K ha', note: 'of primary forest lost in 2024, the highest ever recorded for the country.', source: 'WRI / Global Forest Watch, 2025' },
    { at: [114, 0], place: 'Indonesia', value: '−11%', note: 'drop in primary forest loss in 2024 (260K ha): a sign that protection can work.', source: 'WRI / Global Forest Watch, 2025' },
    { at: [147, -34], place: 'South-east Australia', value: '11.5M ha', note: 'burned in the 2019–20 “Black Summer” bushfires.', source: 'WWF-Australia / University of Sydney' },
  ],
  animal: [
    { at: [-60, -10], place: 'Latin America', value: '−95%', note: 'average fall in monitored wildlife populations since 1970, the steepest of any region.', source: 'WWF Living Planet Report 2024' },
    { at: [16, 1], place: 'Central Africa', value: '−86%', note: 'of African forest elephants lost over 31 years; the species is now Critically Endangered.', source: 'IUCN Red List, 2021' },
    { at: [79, 22], place: 'India', value: '3,682', note: 'wild tigers counted in 2022, up from 2,967 in 2018: about 75% of the world’s tigers.', source: 'NTCA tiger census, 2022' },
    { at: [147, -32], place: 'Australia', value: '3 billion', note: 'mammals, reptiles, birds and frogs killed or displaced by the 2019–20 bushfires.', source: 'WWF-Australia / University of Sydney' },
    { at: [-114.5, 31], place: 'Gulf of California', value: '6–8', note: 'vaquitas sighted in 2024. The world’s rarest porpoise is dying out in fishing gillnets.', source: 'IUCN SSC vaquita survey, 2024' },
    { at: [10, 50], place: 'European Union', value: '~600M', note: 'fewer breeding birds since 1980; house sparrows alone fell by 247 million.', source: 'RSPB / BirdLife, 2021' },
  ],
  aqua: [
    { at: [150, -19], place: 'Great Barrier Reef', value: '−30.6%', note: 'coral cover on the southern reef in 2024–25, its largest yearly drop on record, after mass bleaching.', source: 'AIMS annual reef report, 2025' },
    { at: [-68, 15], place: 'Coral reefs, worldwide', value: '84%', note: 'of the world’s reef area was hit by bleaching-level heat in 2023–25, the worst event on record.', source: 'NOAA Coral Reef Watch' },
    { at: [-90, 27], place: 'Gulf of Mexico', value: '6,705 sq mi', note: 'low-oxygen “dead zone” measured in summer 2024, fed by farm runoff from the Mississippi.', source: 'NOAA, 2024' },
    { at: [-142, 33], place: 'North Pacific', value: '1.6M km²', note: 'Great Pacific Garbage Patch: ~80,000 t of floating plastic over 3× the area of France.', source: 'The Ocean Cleanup, 2018' },
    { at: [60, 45], place: 'Aral Sea', value: '−90%', note: 'of the lake’s surface has dried up since the 1960s, after its rivers were diverted for irrigation.', source: 'UNCCD' },
    { at: [75, -18], place: 'Global fisheries', value: '37.7%', note: 'of the world’s assessed fish stocks were overfished in 2021, up from 10% in 1974.', source: 'FAO SOFIA report, 2024' },
  ],
};

/* ═════════════════════════ per-theme land artwork ═════════════════════════ */

const NatureLand: React.FC = () => (
  <g clipPath="url(#land-clip)" filter="url(#edge-wobble)">
    <rect width={W} height={H} style={{ fill: 'var(--t-600)' }} />
    {FOREST_ROWS.map((r, i) => (
      <g key={i}>
        {/* faint haze above each tree line gives depth without lightening the map */}
        <rect x={0} y={r.base - 50} width={W} height={50} fill="url(#mist)" opacity={0.1} />
        <path d={r.d} style={{ fill: r.color }} opacity={r.opacity} />
      </g>
    ))}
  </g>
);

const AquaLand: React.FC = () => (
  <g clipPath="url(#land-clip)" filter="url(#edge-wobble)">
    <rect width={W} height={H} style={{ fill: 'var(--t-400)' }} />
    <rect width={W} height={H} filter="url(#blot-dark)" />
    <rect width={W} height={H} filter="url(#blot-light)" />
    {/* pooled pigment along the coasts */}
    <path d={LAND} fill="none" style={{ stroke: 'var(--t-800)' }} strokeOpacity={0.35} strokeWidth={3} filter="url(#soft-blur)" />
  </g>
);

const AnimalLand: React.FC = () => (
  <g>
    <g clipPath="url(#land-clip)">
      <rect width={W} height={H} style={{ fill: 'color-mix(in srgb, var(--t-400) 45%, #b0804f)' }} filter="url(#leather)" />
      <rect width={W} height={H} filter="url(#grain)" opacity={0.5} />
    </g>
    <path d={BORDERS} fill="none" style={{ stroke: 'var(--t-900)' }} strokeOpacity={0.4} strokeWidth={0.6} />
    <path d={LAND} fill="none" style={{ stroke: 'var(--t-900)' }} strokeOpacity={0.35} strokeWidth={0.8} />
  </g>
);

const LAND_ART: Record<ColorTheme, React.FC> = { nature: NatureLand, aqua: AquaLand, animal: AnimalLand };

/* ═════════════════════════ component ═════════════════════════ */

const TYPE_START_MS = 250;
const TYPE_STEP_MS = 85;
const TITLE = [
  { text: 'Why ', className: 'text-[var(--text-primary)]' },
  { text: 'EARTHLY?', className: 'text-[var(--t-500)]' },
];
const TITLE_LEN = TITLE.reduce((n, p) => n + p.text.length, 0);
/** typing time + a short hold so the finished line can be read */
const INTRO_MS = TYPE_START_MS + TITLE_LEN * TYPE_STEP_MS + 900;

/** "Why EARTHLY?" typed out letter by letter with a blinking caret. */
const TypedTitle: React.FC = () => {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let n = 0;
    let iv = 0;
    const start = window.setTimeout(() => {
      iv = window.setInterval(() => {
        n += 1;
        setCount(n);
        if (n >= TITLE_LEN) window.clearInterval(iv);
      }, TYPE_STEP_MS);
    }, TYPE_START_MS);
    return () => {
      window.clearTimeout(start);
      window.clearInterval(iv);
    };
  }, []);

  let left = count;
  const typed = TITLE.map((part) => {
    const shown = part.text.slice(0, Math.max(0, left));
    left -= part.text.length;
    return { ...part, shown };
  });

  return (
    <h2
      aria-label="Why EARTHLY?"
      className="relative font-display font-extrabold tracking-[-0.02em] text-[clamp(2.6rem,5vw,4.25rem)] leading-none whitespace-nowrap"
    >
      {/* the full line, invisible, holds the width so typing never shifts the layout */}
      <span aria-hidden="true" className="invisible">
        {TITLE.map((p) => p.text).join('')}
      </span>
      <span aria-hidden="true" className="absolute inset-0 flex items-center">
        {typed.map((p) => (
          <span key={p.text} className={`${p.className} whitespace-pre`}>
            {p.shown}
          </span>
        ))}
        <span className="ml-[0.06em] inline-block w-[0.07em] h-[0.9em] rounded-full bg-[var(--t-500)] animate-caret" />
      </span>
    </h2>
  );
};
const EASE = [0.22, 1, 0.36, 1] as const;
const REVEAL_S = 1.8;

/** The SVG map, revealed with a soft fade that travels from the bottom edge to the top. */
const MapArt: React.FC<{ Land: React.FC }> = ({ Land }) => {
  const reveal = useMotionValue(0);
  const solid = useTransform(reveal, (v) => v * 140 - 40);
  const clear = useTransform(reveal, (v) => v * 140);
  const mask = useMotionTemplate`linear-gradient(to top, #000 ${solid}%, transparent ${clear}%)`;

  useEffect(() => {
    const c = animate(reveal, 1, { duration: REVEAL_S, ease: [0.4, 0, 0.2, 1] });
    return () => c.stop();
  }, [reveal]);

  return (
    <motion.svg
      viewBox={`0 0 ${W} ${H}`}
      className="absolute inset-0 w-full h-full"
      role="img"
      aria-label="World map with pins marking environmental statistics. Hover or focus a pin for details."
      initial={{ y: 22 }}
      animate={{ y: 0 }}
      transition={{ duration: REVEAL_S, ease: EASE }}
      style={{ maskImage: mask, WebkitMaskImage: mask }}
    >
      <defs>
        <clipPath id="land-clip">
          <path d={LAND} />
        </clipPath>
        {/* slightly irregular coastlines, like paint or paper */}
        <filter id="edge-wobble" x="-2%" y="-2%" width="104%" height="104%">
          <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="5" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="3" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id="soft-blur">
          <feGaussianBlur stdDeviation="2" />
        </filter>
        <linearGradient id="mist" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.85" />
        </linearGradient>
        {/* Aqua: watercolour blotches */}
        <filter id="blot-dark" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.007 0.012" numOctaves="5" seed="3" result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2.6 0 0 0 -1.05" result="a" />
          <feFlood style={{ floodColor: 'var(--t-700)' }} floodOpacity="0.7" result="c" />
          <feComposite in="c" in2="a" operator="in" />
        </filter>
        <filter id="blot-light" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.011 0.008" numOctaves="5" seed="11" result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2.0 0 0 0 -0.95" result="a" />
          <feFlood floodColor="#ffffff" floodOpacity="0.45" result="c" />
          <feComposite in="c" in2="a" operator="in" />
        </filter>
        {/* Animal: embossed leather + fine grain */}
        <filter id="leather" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="4" seed="7" result="n" />
          <feDiffuseLighting in="n" surfaceScale="7" lightingColor="#ffffff" result="light">
            <feDistantLight azimuth="235" elevation="55" />
          </feDiffuseLighting>
          <feComposite in="SourceGraphic" in2="light" operator="arithmetic" k1="1.25" k2="0" k3="0" k4="0" />
        </filter>
        <filter id="grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="2" result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.25  0 0 0 0 0.15  0 0 0 0 0.08  0 0 0 -1.4 0.9" />
        </filter>
      </defs>

      <Land />
    </motion.svg>
  );
};

/**
 * Landing hero visual: a short "Why EARTHLY?" on the page background, then a world map in the
 * theme's style that fades in from the bottom, with blinking pins. Hovering (or tapping / tabbing
 * to) a pin floats up one complete, sourced fact.
 */
export const ImpactMap: React.FC<{ onPinsStart?: () => void }> = ({ onPinsStart }) => {
  const { theme } = useColorTheme();
  const pins = PINS[theme.id];
  const Land = LAND_ART[theme.id];
  const [phase, setPhase] = useState<'intro' | 'map'>('intro');
  const [active, setActive] = useState<number | null>(null);
  const leaveTimer = useRef<number>(0);

  useEffect(() => {
    setPhase('intro');
    setActive(null);
    const t = window.setTimeout(() => setPhase('map'), INTRO_MS);
    return () => window.clearTimeout(t);
  }, [theme.id]);

  useEffect(() => () => window.clearTimeout(leaveTimer.current), []);

  // tell the page when the pins begin to appear, so the hero text can follow the map
  const pinsStartRef = useRef(onPinsStart);
  pinsStartRef.current = onPinsStart;
  useEffect(() => {
    if (phase !== 'map') return;
    const t = window.setTimeout(() => pinsStartRef.current?.(), REVEAL_S * 0.75 * 1000);
    return () => window.clearTimeout(t);
  }, [phase]);

  const positions = useMemo(() => pins.map((p) => px(p.at)), [pins]);

  const show = (i: number) => {
    window.clearTimeout(leaveTimer.current);
    setActive(i);
  };
  // a short grace period so the card doesn't flicker when the pointer brushes the pin's edge
  const hide = () => {
    window.clearTimeout(leaveTimer.current);
    leaveTimer.current = window.setTimeout(() => setActive(null), 140);
  };

  return (
    <div className="relative w-full">
      <AnimatePresence mode="wait">
        {phase === 'intro' ? (
          <motion.div
            key={`intro-${theme.id}`}
            className="aspect-[10/6] flex items-center justify-center"
            exit={{ opacity: 0, filter: 'blur(4px)', y: -4 }}
            transition={{ duration: 0.45, ease: [0.4, 0, 0.2, 1] }}
          >
            <TypedTitle />
          </motion.div>
        ) : (
          <motion.div key={`map-${theme.id}`} className="relative aspect-[10/6]" exit={{ opacity: 0, transition: { duration: 0.3 } }}>
            <MapArt Land={Land} />

            {/* Blinking pins, which arrive once the map has faded in */}
            {pins.map((p, i) => {
              const [x, y] = positions[i];
              const on = active === i;
              return (
                <button
                  key={p.place}
                  type="button"
                  aria-label={`${p.place}: ${p.value} ${p.note} Source: ${p.source}`}
                  onPointerEnter={() => show(i)}
                  onPointerLeave={hide}
                  onFocus={() => show(i)}
                  onBlur={hide}
                  onClick={() => show(i)}
                  className="absolute z-10 -translate-x-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center rounded-full cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--t-accent)]"
                  style={{ left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%` }}
                >
                  <motion.span
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: REVEAL_S * 0.75 + i * 0.12, type: 'spring', stiffness: 220, damping: 18 }}
                    className="relative flex items-center justify-center"
                  >
                    <span
                      className="absolute w-7 h-7 rounded-full bg-[var(--t-accent)] animate-ping-soft"
                      style={{ animationDelay: `${i * 0.35}s` }}
                    />
                    <span
                      className={`relative w-3 h-3 rounded-full bg-[var(--t-accent)] ring-[3px] ring-white/90 shadow-[0_2px_8px_rgba(0,0,0,0.35)] transition-transform duration-300 ${
                        on ? 'scale-[1.45]' : ''
                      }`}
                    />
                  </motion.span>
                </button>
              );
            })}

            {/* Fact cards: each floats up from just below its own pin */}
            <AnimatePresence>
              {active !== null &&
                (() => {
                  const p = pins[active];
                  const [x, y] = positions[active];
                  const leftPct = (x / W) * 100;
                  const topPct = (y / H) * 100;
                  const below = topPct < 30;
                  const anchor =
                    leftPct > 70 ? '-translate-x-[calc(100%-28px)]' : leftPct < 22 ? '-translate-x-[28px]' : '-translate-x-1/2';
                  return (
                    <div
                      key={p.place}
                      aria-hidden="true"
                      className="pointer-events-none absolute z-20"
                      style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                    >
                      <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10, transition: { duration: 0.2, ease: [0.4, 0, 1, 1] } }}
                        transition={{ duration: 0.45, ease: EASE }}
                        className={`absolute w-[min(260px,70vw)] ${anchor} ${below ? 'top-5' : 'bottom-5'} rounded-[14px] glass border border-[var(--border-subtle)] px-4 py-3 shadow-[0_18px_36px_-16px_rgba(0,0,0,0.4)]`}
                      >
                        <p className="font-subtle text-[10.5px] uppercase tracking-[0.16em] text-[var(--text-muted)]">{p.place}</p>
                        <p className="mt-1 font-display font-extrabold text-[22px] leading-none text-[var(--t-600)] dark:text-[var(--t-300)]">
                          {p.value}
                        </p>
                        <p className="mt-1.5 font-subtle text-[12.5px] leading-snug text-[var(--text-secondary)]">{p.note}</p>
                        <p className="mt-2 font-subtle text-[10px] text-[var(--text-muted)]">Source: {p.source}</p>
                      </motion.div>
                    </div>
                  );
                })()}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
