import React, { useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { useColorTheme } from '../../theme/useTheme';

/**
 * Full-screen canvas (pointer-events: none) that draws cursor effects:
 *  • every theme  → a short fading trail behind the cursor
 *  • Animal       → paw prints that follow the cursor and fade slowly
 *  • Aqua         → a realistic water drop where you click the page background:
 *                   a train of crests and troughs spreading out, plus splash droplets
 *                   that land and make their own small ripples
 *  • Nature       → a splash of leaves bursting out on every click
 * The canvas sits BEHIND page content (z-0): give content sections `relative z-10`
 * so effects never cover text, images or buttons.
 * Disabled for users who prefer reduced motion.
 */

interface TrailPoint { x: number; y: number; t: number }
interface Paw { x: number; y: number; angle: number; t: number; side: 1 | -1 }
interface Ripple { x: number; y: number; t: number; scale: number }
interface Droplet { x: number; y: number; vx: number; vy: number; floor: number; t: number }
interface LeafP { x: number; y: number; vx: number; vy: number; rot: number; vr: number; t: number; color: string; size: number }

const TRAIL_MS = 420;
/** How quickly the trail head catches up with the pointer (higher = tighter). */
const FOLLOW = 14;
const PAW_LIFE = 1800;
const RIPPLE_LIFE = 2400;
const RIPPLE_CRESTS = 5;
const PERSPECTIVE = 0.7; // ellipse height / width: water seen at a slight angle
const LEAF_LIFE = 1400;

const LEAF_PATH = new Path2D(
  'M20.5 3.5C11 3.5 4 8.5 4 16c0 1.5.4 2.9 1 4.1C6.6 13.8 11 10 16 8c-4.3 2.6-7.7 6.4-9.5 11.5 1.3.8 2.8 1.2 4.5 1.2 7.5 0 9.5-8 9.5-17.2z'
);

/** True when the click landed on empty page background (not text, media or controls). */
function isBackground(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return true;
  return !target.closest(
    'a, button, input, textarea, select, label, img, svg, video, h1, h2, h3, h4, h5, h6, p, li, [role="menu"], [data-no-fx]'
  );
}

function readVar(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || '#347A5A';
}

function drawPaw(ctx: CanvasRenderingContext2D, p: Paw, alpha: number, color: string) {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.angle + Math.PI / 2);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  const s = 0.62;
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.ellipse(0, 6, 7, 6, 0, 0, Math.PI * 2); // pad
  ctx.fill();
  const toes: [number, number, number][] = [[-9, -3, -0.35], [-3.5, -9, -0.1], [3.5, -9, 0.1], [9, -3, 0.35]];
  for (const [tx, ty, r] of toes) {
    ctx.beginPath();
    ctx.ellipse(tx, ty, 2.8, 3.8, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export const CursorEffects: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { theme } = useColorTheme();
  const { settings } = useApp();
  const modeRef = useRef(theme.particles);
  const colorsRef = useRef({ trail: '#4DA47B', main: '#347A5A', light: '#DAE7DD', deep: '#296348', particles: ['#347A5A'] });

  // Refresh colours whenever theme or light/dark mode changes
  useEffect(() => {
    modeRef.current = theme.particles;
    // wait a frame so the new data-theme / .dark class has applied
    const id = requestAnimationFrame(() => {
      colorsRef.current = {
        trail: readVar('--t-400'),
        main: readVar('--t-500'),
        light: readVar('--t-100'),
        deep: readVar('--t-600'),
        particles: [1, 2, 3, 4].map((i) => readVar(`--t-particle-${i}`)),
      };
    });
    return () => cancelAnimationFrame(id);
  }, [theme.particles, settings.theme]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
    };
    resize();

    const trail: TrailPoint[] = [];
    const paws: Paw[] = [];
    const ripples: Ripple[] = [];
    const droplets: Droplet[] = [];
    const leaves: LeafP[] = [];
    let lastPaw: { x: number; y: number } | null = null;
    // eased trail head that glides after the pointer
    let head: { x: number; y: number } | null = null;
    let target: { x: number; y: number } | null = null;
    let lastMove = 0;
    let lastFrame = performance.now();
    let pawSide: 1 | -1 = 1;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const now = performance.now();
      const { clientX: x, clientY: y } = e;
      target = { x, y };
      if (!head) head = { x, y };
      lastMove = now;

      if (modeRef.current === 'paws') {
        if (!lastPaw) lastPaw = { x, y };
        const dx = x - lastPaw.x;
        const dy = y - lastPaw.y;
        if (Math.hypot(dx, dy) > 34) {
          const angle = Math.atan2(dy, dx);
          const off = 9 * pawSide;
          paws.push({
            x: x + Math.cos(angle + Math.PI / 2) * off,
            y: y + Math.sin(angle + Math.PI / 2) * off,
            angle,
            t: now,
            side: pawSide,
          });
          pawSide = pawSide === 1 ? -1 : 1;
          lastPaw = { x, y };
        }
      }
    };

    const onDown = (e: PointerEvent) => {
      const now = performance.now();
      if (modeRef.current === 'bubbles') {
        // Aqua: a ripple only when clicking the background
        if (!isBackground(e.target)) return;
        const { clientX: x, clientY: y } = e;
        ripples.push({ x, y, t: now, scale: 1 });
        // a second, weaker wave from the water rebounding at the centre
        ripples.push({ x, y, t: now + 260, scale: 0.55 });
        // splash droplets: arc up, fall back and make their own small ripple
        const n = 5 + Math.floor(Math.random() * 3);
        for (let i = 0; i < n; i++) {
          const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2;
          const sp = 2.4 + Math.random() * 2.6;
          droplets.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1.5, floor: y + (Math.random() - 0.3) * 26, t: now });
        }
        return;
      }
      if (modeRef.current !== 'leaves') return;
      const cols = colorsRef.current.particles;
      for (let i = 0; i < 14; i++) {
        const a = (Math.PI * 2 * i) / 14 + Math.random() * 0.4;
        const speed = 2.2 + Math.random() * 3.4;
        leaves.push({
          x: e.clientX,
          y: e.clientY,
          vx: Math.cos(a) * speed,
          vy: Math.sin(a) * speed - 1.6,
          rot: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 0.25,
          t: now,
          color: cols[i % cols.length],
          size: 0.55 + Math.random() * 0.5,
        });
      }
    };

    let raf = 0;
    const frame = () => {
      const now = performance.now();
      const dt = Math.min((now - lastFrame) / 1000, 0.05);
      lastFrame = now;
      // glide the head towards the pointer (frame-rate independent easing)
      if (head && target) {
        const k = 1 - Math.exp(-FOLLOW * dt);
        head.x += (target.x - head.x) * k;
        head.y += (target.y - head.y) * k;
        const prev = trail[trail.length - 1];
        if (!prev || Math.hypot(head.x - prev.x, head.y - prev.y) > 0.6) {
          trail.push({ x: head.x, y: head.y, t: now });
        } else if (now - lastMove > 600) {
          head = null; // settled: stop until the next move
        }
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const { trail: trailColor, main } = colorsRef.current;

      // Water ripples (drawn first so they sit "behind")
      const { light, deep } = colorsRef.current;
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        const age = (now - r.t) / 1000; // seconds
        if (age < 0) continue; // delayed rebound wave not started yet
        const k = age / ((RIPPLE_LIFE / 1000) * (0.6 + 0.4 * r.scale));
        if (k >= 1) { ripples.splice(i, 1); continue; }

        // leading front slows down a little as it spreads (energy loss)
        const front = r.scale * (10 + 175 * age - 22 * age * age);
        // crests drift apart over time (dispersion)
        const spacing = r.scale * (9 + 14 * age);
        const fade = Math.pow(1 - k, 1.6);

        // faint disturbed-water sheen inside the wave
        const grad = ctx.createRadialGradient(r.x, r.y, 0, r.x, r.y, Math.max(front, 1));
        grad.addColorStop(0, 'rgba(255,255,255,0)');
        grad.addColorStop(0.85, light);
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.save();
        ctx.translate(r.x, r.y);
        ctx.scale(1, PERSPECTIVE);
        ctx.translate(-r.x, -r.y);
        ctx.globalAlpha = 0.3 * fade;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(r.x, r.y, Math.max(front, 1), 0, Math.PI * 2);
        ctx.fill();

        for (let c = 0; c < RIPPLE_CRESTS; c++) {
          const rad = front - c * spacing;
          if (rad < 2) break;
          // the 2nd crest is the tallest; amplitude also drops with distance (≈ 1/√r)
          const shape = c === 0 ? 0.7 : 1 - (c - 1) / RIPPLE_CRESTS;
          const amp = fade * shape * Math.min(1, 28 / Math.sqrt(rad + 40)) * r.scale ** 0.5;
          if (amp < 0.02) continue;
          const w = Math.max(0.8, 3 * amp + 0.6);
          // trough: darker band just behind the crest
          ctx.globalAlpha = Math.min(1, 0.6 * amp);
          ctx.strokeStyle = deep;
          ctx.lineWidth = w * 1.8;
          ctx.beginPath();
          ctx.arc(r.x, r.y, Math.max(rad - w * 1.6, 0.5), 0, Math.PI * 2);
          ctx.stroke();
          // crest: bright highlight catching the light
          ctx.globalAlpha = 0.75 * amp;
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = w;
          ctx.beginPath();
          ctx.arc(r.x, r.y, rad, 0, Math.PI * 2);
          ctx.stroke();
          // soft tint on the crest so it reads on light backgrounds too
          ctx.globalAlpha = Math.min(1, 0.55 * amp);
          ctx.strokeStyle = main;
          ctx.lineWidth = w * 0.6;
          ctx.beginPath();
          ctx.arc(r.x, r.y, rad + w * 0.9, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Splash droplets
      for (let i = droplets.length - 1; i >= 0; i--) {
        const d = droplets[i];
        d.vy += 0.32;
        d.x += d.vx;
        d.y += d.vy;
        if (d.vy > 0 && d.y >= d.floor) {
          ripples.push({ x: d.x, y: d.floor, t: now, scale: 0.22 + Math.random() * 0.1 });
          droplets.splice(i, 1);
          continue;
        }
        if (now - d.t > 2000) { droplets.splice(i, 1); continue; }
        ctx.globalAlpha = 0.85;
        ctx.fillStyle = main;
        ctx.beginPath();
        ctx.ellipse(d.x, d.y, 1.6, 2.2, Math.atan2(d.vy, d.vx) + Math.PI / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(d.x - 0.5, d.y - 0.6, 0.6, 0, Math.PI * 2);
        ctx.fill();
      }

      // Paw prints
      for (let i = paws.length - 1; i >= 0; i--) {
        const p = paws[i];
        const k = (now - p.t) / PAW_LIFE;
        if (k >= 1) { paws.splice(i, 1); continue; }
        drawPaw(ctx, p, (1 - k) * 0.7, main);
      }

      // Leaf splash
      for (let i = leaves.length - 1; i >= 0; i--) {
        const l = leaves[i];
        const k = (now - l.t) / LEAF_LIFE;
        if (k >= 1) { leaves.splice(i, 1); continue; }
        l.vy += 0.12;
        l.vx *= 0.985;
        l.x += l.vx;
        l.y += l.vy;
        l.rot += l.vr;
        ctx.save();
        ctx.translate(l.x, l.y);
        ctx.rotate(l.rot);
        ctx.scale(l.size, l.size);
        ctx.translate(-12, -12);
        ctx.globalAlpha = 1 - k * k;
        ctx.fillStyle = l.color;
        ctx.fill(LEAF_PATH);
        ctx.restore();
      }

      // Trail (all themes)
      while (trail.length && now - trail[0].t > TRAIL_MS) trail.shift();
      // smooth tapered curve: quadratic segments through the midpoints
      ctx.strokeStyle = trailColor;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let i = 2; i < trail.length; i++) {
        const p0 = trail[i - 2];
        const p1 = trail[i - 1];
        const p2 = trail[i];
        const k = 1 - (now - p1.t) / TRAIL_MS;
        if (k <= 0) continue;
        const ease = k * k * (3 - 2 * k); // smoothstep fade
        ctx.globalAlpha = ease * 0.5;
        ctx.lineWidth = 0.8 + ease * 4.2;
        ctx.beginPath();
        ctx.moveTo((p0.x + p1.x) / 2, (p0.y + p1.y) / 2);
        ctx.quadraticCurveTo(p1.x, p1.y, (p1.x + p2.x) / 2, (p1.y + p2.y) / 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
    />
  );
};
