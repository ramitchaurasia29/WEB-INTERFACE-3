import { useEffect, useRef } from 'react';
import { UI_SELECTOR, rootPx } from './backdropShared';
import { DoodleRipples } from './doodleRipple';

type Point = { x: number; y: number; t: number };

/* wave shape: small, local, quick to settle */
const AMP = 5; // px peak displacement
const RADIUS = 90; // px gaussian reach of one trail point
const WAVELENGTH = 42; // px between crests
const SPEED = 0.12; // px per ms the rings travel outward
const DECAY = 800; // ms amplitude time constant
const LIFE = 1600; // ms a trail point is kept
const REACH = RADIUS * 3;
const K = (2 * Math.PI) / WAVELENGTH;
const OMEGA = K * SPEED;

const STEP = 8; // px between polyline vertices on a disturbed line
const MIN_GAP = 12; // px the pointer must travel before a new trail point
const MAX_POINTS = 32;

/**
 * The backdrop grid, drawn on a canvas so its lines ripple like water along the
 * path the pointer takes over empty space. Only plain hovering ripples: while a
 * button is held the pointer is sketching (see SketchLayer), and the grid stays calm.
 */
export function WaterGrid({ paused }: { paused: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const defsRef = useRef<SVGDefsElement>(null);
  const pausedRef = useRef(paused);
  const kickRef = useRef<() => void>(() => {});
  pausedRef.current = paused;

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || !defsRef.current) return;
    const ripples = new DoodleRipples(defsRef.current);

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const trail: Point[] = [];
    let w = 0;
    let h = 0;
    let cell = 28;
    let color = 'rgba(140, 120, 80, 0.075)';
    let raf = 0;
    let last: { x: number; y: number } | null = null;

    /** Sum of the damped radial waves from every nearby trail point. */
    const displace = (x: number, y: number, now: number, pts: Point[]): [number, number] => {
      let dx = 0;
      let dy = 0;
      for (const p of pts) {
        const ax = x - p.x;
        const ay = y - p.y;
        const r2 = ax * ax + ay * ay;
        if (r2 > REACH * REACH) continue;
        const r = Math.sqrt(r2);
        if (r < 0.5) continue;
        const age = now - p.t;
        const amp =
          AMP *
          Math.exp(-age / DECAY) *
          Math.exp(-r2 / (RADIUS * RADIUS)) *
          Math.sin(K * r - OMEGA * age) *
          Math.min(1, r / 14); // calm the exact centre
        dx += (ax / r) * amp;
        dy += (ay / r) * amp;
      }
      return [dx, dy];
    };

    const draw = (now: number) => {
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.beginPath();

      // vertical lines (1px, centred half a pixel before each cell edge, like the old CSS grid)
      for (let x0 = cell - 0.5; x0 < w; x0 += cell) {
        const near = trail.filter((p) => Math.abs(p.x - x0) < REACH);
        if (!near.length) {
          ctx.moveTo(x0, 0);
          ctx.lineTo(x0, h);
          continue;
        }
        for (let y = 0; y <= h + STEP; y += STEP) {
          const [dx, dy] = displace(x0, y, now, near);
          if (y === 0) ctx.moveTo(x0 + dx, y + dy);
          else ctx.lineTo(x0 + dx, y + dy);
        }
      }

      // horizontal lines
      for (let y0 = cell - 0.5; y0 < h; y0 += cell) {
        const near = trail.filter((p) => Math.abs(p.y - y0) < REACH);
        if (!near.length) {
          ctx.moveTo(0, y0);
          ctx.lineTo(w, y0);
          continue;
        }
        for (let x = 0; x <= w + STEP; x += STEP) {
          const [dx, dy] = displace(x, y0, now, near);
          if (x === 0) ctx.moveTo(x + dx, y0 + dy);
          else ctx.lineTo(x + dx, y0 + dy);
        }
      }

      ctx.stroke();
    };

    const tick = () => {
      raf = 0;
      if (pausedRef.current) return;
      const now = performance.now();
      while (trail.length && now - trail[0].t > LIFE) trail.shift();
      draw(now); // an empty trail draws the final, flat frame
      ripples.update(canvas.parentElement ?? document, trail, now); // rings bend the doodles' strokes
      if (trail.length) raf = requestAnimationFrame(tick);
    };

    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    kickRef.current = kick;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cell = 1.75 * rootPx();
      color = getComputedStyle(document.documentElement).getPropertyValue('--c-grid').trim() || color;
      draw(performance.now());
    };

    const onMove = (e: PointerEvent) => {
      if (reduce.matches || pausedRef.current) return;
      // a held button means the pointer is sketching, not hovering
      if (e.buttons !== 0) {
        last = null;
        return;
      }
      const target = e.target as Element | null;
      if (target?.closest(UI_SELECTOR)) {
        last = null;
        return;
      }
      if (last && Math.hypot(e.clientX - last.x, e.clientY - last.y) < MIN_GAP) return;
      last = { x: e.clientX, y: e.clientY };
      trail.push({ x: e.clientX, y: e.clientY, t: performance.now() });
      if (trail.length > MAX_POINTS) trail.shift();
      kick();
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      ripples.dispose();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  // resume a ripple that was mid-flight when the tab was hidden
  useEffect(() => {
    if (!paused) kickRef.current();
  }, [paused]);

  return (
    <>
      <canvas ref={canvasRef} className="backdrop__grid" />
      {/* per-doodle water ripple filters live here (see doodleRipple.ts) */}
      <svg className="wave-defs" width="0" height="0" focusable="false">
        <defs ref={defsRef} />
      </svg>
    </>
  );
}
