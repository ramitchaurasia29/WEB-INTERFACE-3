import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

type Pt = { x: number; y: number };
type Stroke = { pts: Pt[]; endedAt: number | null };

const LINGER = 2000; // ms a finished stroke stays fully visible
const FADE = 800; // ms it then takes to fade away
const MAX_STROKES = 24;
const MAX_POINTS = 800;
const MIN_STEP = 2; // px between recorded points

export type SketchHandle = {
  begin: (x: number, y: number) => void;
  extend: (x: number, y: number) => void;
  end: () => void;
};

/** Freehand pencil strokes drawn on the backdrop; each fades a couple of seconds after the pen lifts. */
export const SketchLayer = forwardRef<SketchHandle>(function SketchLayer(_, ref) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const strokes = useRef<Stroke[]>([]);
  const kick = useRef<() => void>(() => {});

  useImperativeHandle(ref, () => ({
    begin(x, y) {
      strokes.current.push({ pts: [{ x, y }], endedAt: null });
      if (strokes.current.length > MAX_STROKES) strokes.current.shift();
      kick.current();
    },
    extend(x, y) {
      const s = strokes.current[strokes.current.length - 1];
      if (!s || s.endedAt != null || s.pts.length >= MAX_POINTS) return;
      const last = s.pts[s.pts.length - 1];
      if (Math.hypot(x - last.x, y - last.y) < MIN_STEP) return;
      s.pts.push({ x, y });
      kick.current();
    },
    end() {
      const s = strokes.current[strokes.current.length - 1];
      if (s && s.endedAt == null) s.endedAt = performance.now();
      kick.current();
    },
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    let w = 0;
    let h = 0;
    let color = '#c4ccd8';
    let raf = 0;

    const draw = () => {
      raf = 0;
      const now = performance.now();
      strokes.current = strokes.current.filter((s) => s.endedAt == null || now - s.endedAt < LINGER + FADE);
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = 1.4;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      for (const s of strokes.current) {
        const age = s.endedAt == null ? 0 : now - s.endedAt;
        ctx.globalAlpha = 0.8 * (1 - Math.min(1, Math.max(0, (age - LINGER) / FADE)));
        const p = s.pts;
        if (p.length === 1) {
          ctx.beginPath();
          ctx.arc(p[0].x, p[0].y, 0.9, 0, Math.PI * 2);
          ctx.fill();
          continue;
        }
        // smooth the hand-drawn path through the midpoints
        ctx.beginPath();
        ctx.moveTo(p[0].x, p[0].y);
        for (let i = 1; i < p.length - 1; i++) {
          ctx.quadraticCurveTo(p[i].x, p[i].y, (p[i].x + p[i + 1].x) / 2, (p[i].y + p[i + 1].y) / 2);
        }
        ctx.lineTo(p[p.length - 1].x, p[p.length - 1].y);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      if (strokes.current.length) raf = requestAnimationFrame(draw);
    };

    kick.current = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      color = getComputedStyle(document.documentElement).getPropertyValue('--c-doodle').trim() || color;
      kick.current();
    };

    resize();
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="backdrop__sketch" />;
});
