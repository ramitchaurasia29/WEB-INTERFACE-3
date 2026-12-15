import { useCallback, useEffect, useRef, useState, type AnimationEvent, type CSSProperties } from 'react';
import { DOODLES, type Doodle, type Shape, type Subject } from './doodles';
import { AVOID_SELECTOR, UI_SELECTOR, rootPx } from './backdropShared';
import { SketchLayer, type SketchHandle } from './SketchLayer';
import { WaterGrid } from './WaterGrid';

type Item = {
  key: number;
  doodle: Doodle;
  x: number;
  y: number;
  w: number;
  h: number;
  rot: number;
  life: number;
  delay: number;
  /** set when the doodle was summoned by a click: the click point, relative to the doodle box */
  burst?: { ox: number; oy: number };
  /** cleared away early because a click doodle landed on top of it */
  leaving?: boolean;
};

type Ripple = { key: number; x: number; y: number };

type Rect = { x: number; y: number; w: number; h: number };

/** words typed onto the backdrop while the mouse button is held on empty space */
type Note = { key: number; x: number; y: number; alignRight: boolean; text: string; done: boolean };

const EDGE = 16;
/** extra doodles clicks may add on top of the ambient population */
const MAX_SUMMONED = 6;
const MAX_NOTES = 4;
const MAX_NOTE_CHARS = 48;
/** px the pointer must travel while held before it counts as drawing rather than a click */
const DRAG_START = 4;

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const overlaps = (a: Rect, b: Rect, pad = 0) =>
  a.x < b.x + b.w + pad && a.x + a.w + pad > b.x && a.y < b.y + b.h + pad && a.y + a.h + pad > b.y;

/** Rendered footprint of a doodle in px. */
function footprint(d: Doodle, rem: number) {
  if (d.text) {
    const fs = d.size * rem;
    return { w: Math.ceil(d.text.replace(/_/g, '').length * fs * 0.52 + fs * 0.4), h: Math.ceil(fs * 1.9) };
  }
  const w = d.size * rem;
  return { w: Math.ceil(w), h: Math.ceil((w * d.h) / d.w) };
}

function targetCount() {
  const a = window.innerWidth * window.innerHeight;
  if (window.innerWidth < 720) return 3;
  if (a < 1_000_000) return 5;
  if (a < 1_600_000) return 7;
  return 9;
}

export function StudyBackdrop({ subject }: { subject: Subject }) {
  const [items, setItems] = useState<Item[]>([]);
  const itemsRef = useRef<Item[]>([]);
  const keyRef = useRef(0);
  const subjectRef = useRef(subject);
  const pausedRef = useRef(false);
  const [paused, setPaused] = useState(false);
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  /** the mouse button is down on empty space: where, and the note being typed there (if any) */
  const holdRef = useRef<{ x: number; y: number; noteKey: number | null; drawing: boolean } | null>(null);
  const sketchRef = useRef<SketchHandle>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);

  subjectRef.current = subject;
  itemsRef.current = items;

  const pick = useCallback((taken: Set<string>): Doodle => {
    const subj = subjectRef.current;
    const fav = DOODLES.filter((d) => d.subjects.includes(subj) && !taken.has(d.id));
    const any = DOODLES.filter((d) => !taken.has(d.id));
    const pool = fav.length && Math.random() < 0.72 ? fav : any.length ? any : DOODLES;
    return pool[Math.floor(Math.random() * pool.length)];
  }, []);

  const place = useCallback(
    (current: Item[], delay: number): Item | null => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const rem = rootPx();
      const avoid: Rect[] = Array.from(document.querySelectorAll(AVOID_SELECTOR)).map((el) => {
        const r = el.getBoundingClientRect();
        return { x: r.left, y: r.top, w: r.width, h: r.height };
      });
      const taken = new Set(current.map((i) => i.doodle.id));
      const doodle = pick(taken);
      const { w, h } = footprint(doodle, rem);
      if (w > vw - EDGE * 2) return null;

      for (let attempt = 0; attempt < 48; attempt++) {
        const r: Rect = { x: rand(EDGE, vw - w - EDGE), y: rand(EDGE, vh - h - EDGE), w, h };
        if (avoid.some((a) => overlaps(r, a, 22))) continue;
        if (current.some((i) => overlaps(r, i, 36))) continue;
        return {
          key: ++keyRef.current,
          doodle,
          ...r,
          rot: doodle.text ? rand(-7, 5) : rand(-16, 16),
          life: rand(6800, 9800),
          delay,
        };
      }
      return null;
    },
    [pick],
  );

  const fill = useCallback(
    (stagger: boolean) => {
      if (pausedRef.current) return;
      setItems((prev) => {
        const next = [...prev];
        const want = targetCount();
        let n = 0;
        while (next.length < want) {
          const delay = stagger ? n * rand(380, 720) : rand(0, 400);
          const it = place(next, delay);
          if (!it) break;
          next.push(it);
          n++;
        }
        return next;
      });
    },
    [place],
  );

  const retire = useCallback(
    (key: number) => {
      setItems((prev) => prev.filter((i) => i.key !== key));
      const t = window.setTimeout(() => fill(false), rand(250, 1400));
      timers.current.push(t);
    },
    [fill],
  );

  const ripple = useCallback((cx: number, cy: number) => {
    const key = ++keyRef.current;
    setRipples((prev) => [...prev.slice(-4), { key, x: cx, y: cy }]);
  }, []);

  /** Summon a doodle centred on a click in the open background. */
  const summon = useCallback(
    (cx: number, cy: number) => {
      const key = ++keyRef.current;
      if (pausedRef.current) return;

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const rem = rootPx();
      const avoid: Rect[] = Array.from(document.querySelectorAll(AVOID_SELECTOR)).map((el) => {
        const r = el.getBoundingClientRect();
        return { x: r.left, y: r.top, w: r.width, h: r.height };
      });

      setItems((prev) => {
        if (prev.length >= targetCount() + MAX_SUMMONED) return prev;
        const doodle = pick(new Set(prev.map((i) => i.doodle.id)));
        const { w, h } = footprint(doodle, rem);
        if (w > vw - EDGE * 2) return prev;
        const clamp = (r: Rect): Rect => ({
          ...r,
          x: Math.min(Math.max(r.x, EDGE), vw - w - EDGE),
          y: Math.min(Math.max(r.y, EDGE), vh - h - EDGE),
        });
        // centre on the click; if that clips the UI, nudge outward until it fits
        let spot: Rect | null = null;
        const base = clamp({ x: cx - w / 2, y: cy - h / 2, w, h });
        const dirs = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];
        outer: for (let step = 0; step <= 4; step++) {
          for (const [dx, dy] of dirs) {
            if (step === 0 && (dx || dy)) continue;
            const r = clamp({ ...base, x: base.x + dx * step * 24, y: base.y + dy * step * 24 });
            if (!avoid.some((a) => overlaps(r, a, 10))) {
              spot = r;
              break outer;
            }
          }
        }
        if (!spot) return prev;
        const placed = spot;
        // whatever sits under the new doodle gets swept away, so nothing stacks
        const kept = prev.map((i) => (!i.leaving && overlaps(i, placed, 12) ? { ...i, leaving: true } : i));
        return [
          ...kept,
          {
            key,
            doodle,
            ...spot,
            rot: doodle.text ? rand(-7, 5) : rand(-16, 16),
            life: rand(6800, 9800),
            delay: 0,
            burst: { ox: cx - spot.x, oy: cy - spot.y },
          },
        ];
      });
    },
    [pick],
  );

  useEffect(() => {
    /** Finish the current hold: a plain click summons a doodle, a typed note starts to fade. */
    const endHold = (summonIfEmpty: boolean) => {
      const hold = holdRef.current;
      if (!hold) return;
      holdRef.current = null;
      document.documentElement.classList.remove('is-sketching');
      if (hold.drawing) {
        sketchRef.current?.end();
        return;
      }
      if (hold.noteKey == null) {
        if (summonIfEmpty) {
          ripple(hold.x, hold.y);
          summon(hold.x, hold.y);
        }
        return;
      }
      const key = hold.noteKey;
      setNotes((prev) =>
        prev.flatMap((n) => (n.key !== key ? [n] : n.text.trim() ? [{ ...n, done: true }] : [])),
      );
    };

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0 || !e.isPrimary) return;
      const t = e.target as Element | null;
      if (t?.closest(UI_SELECTOR)) return;
      endHold(false);
      e.preventDefault(); // no text selection while sketching
      (document.activeElement as HTMLElement | null)?.blur?.();
      holdRef.current = { x: e.clientX, y: e.clientY, noteKey: null, drawing: false };
    };

    /** Dragging on empty space draws a pencil stroke. */
    const onMove = (e: PointerEvent) => {
      const hold = holdRef.current;
      if (!hold || !e.isPrimary || hold.noteKey != null) return;
      if (!hold.drawing) {
        if (Math.hypot(e.clientX - hold.x, e.clientY - hold.y) < DRAG_START) return;
        hold.drawing = true;
        document.documentElement.classList.add('is-sketching');
        sketchRef.current?.begin(hold.x, hold.y);
      }
      const evs = e.getCoalescedEvents?.() ?? [];
      for (const c of evs.length ? evs : [e]) sketchRef.current?.extend(c.clientX, c.clientY);
    };

    const onKey = (e: KeyboardEvent) => {
      const hold = holdRef.current;
      if (!hold || hold.drawing || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
      if (e.key === 'Enter' || e.key === 'Escape') {
        e.preventDefault();
        endHold(false);
        return;
      }
      if (e.key === 'Backspace') {
        if (hold.noteKey == null) return;
        e.preventDefault();
        const key = hold.noteKey;
        setNotes((prev) => prev.map((n) => (n.key === key ? { ...n, text: n.text.slice(0, -1) } : n)));
        return;
      }
      if (e.key.length !== 1) return;
      e.preventDefault(); // keep Space from scrolling, keys from reaching anything else
      if (hold.noteKey == null) {
        const key = ++keyRef.current;
        hold.noteKey = key;
        const note: Note = {
          key,
          x: hold.x,
          y: hold.y,
          alignRight: hold.x > window.innerWidth * 0.66,
          text: e.key,
          done: false,
        };
        setNotes((prev) => [...prev.slice(-(MAX_NOTES - 1)), note]);
      } else {
        const key = hold.noteKey;
        setNotes((prev) =>
          prev.map((n) => (n.key === key && n.text.length < MAX_NOTE_CHARS ? { ...n, text: n.text + e.key } : n)),
        );
      }
    };

    const onUp = (e: PointerEvent) => {
      if (e.isPrimary) endHold(true);
    };
    const onCancel = () => endHold(false);

    document.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
    window.addEventListener('blur', onCancel);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
      window.removeEventListener('blur', onCancel);
      window.removeEventListener('keydown', onKey);
    };
  }, [summon, ripple]);

  // the note being typed sweeps away any doodle it grows over
  useEffect(() => {
    const key = holdRef.current?.noteKey;
    if (key == null) return;
    const el = rootRef.current?.querySelector(`[data-note="${key}"]`);
    if (!el) return;
    const r = el.getBoundingClientRect();
    const rect: Rect = { x: r.left, y: r.top, w: r.width, h: r.height };
    setItems((prev) =>
      prev.some((i) => !i.leaving && overlaps(i, rect, 12))
        ? prev.map((i) => (!i.leaving && overlaps(i, rect, 12) ? { ...i, leaving: true } : i))
        : prev,
    );
  }, [notes]);

  useEffect(() => {
    // wait one frame so the content (the avoid zones) has been laid out
    const raf = requestAnimationFrame(() => fill(true));
    const onVis = () => {
      const hidden = document.visibilityState === 'hidden';
      pausedRef.current = hidden;
      setPaused(hidden);
      if (!hidden) fill(false);
    };
    let resizeT = 0;
    const onResize = () => {
      window.clearTimeout(resizeT);
      resizeT = window.setTimeout(() => {
        // drop any doodle that now sits under content, then refill
        const avoid = Array.from(document.querySelectorAll(AVOID_SELECTOR)).map((el) => {
          const r = el.getBoundingClientRect();
          return { x: r.left, y: r.top, w: r.width, h: r.height };
        });
        setItems((prev) =>
          prev.filter(
            (i) =>
              i.x + i.w < window.innerWidth &&
              i.y + i.h < window.innerHeight &&
              !avoid.some((a) => overlaps(i, a, 8)),
          ),
        );
        fill(false);
      }, 200);
    };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('resize', onResize);
    const pending = timers.current;
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('resize', onResize);
      window.clearTimeout(resizeT);
      pending.forEach((t) => window.clearTimeout(t));
    };
  }, [fill]);

  return (
    <div ref={rootRef} className={`backdrop${paused ? ' is-paused' : ''}`} aria-hidden="true">
      <WaterGrid paused={paused} />
      <div className="backdrop__glow backdrop__glow--a" />
      <div className="backdrop__glow backdrop__glow--b" />
      {items.map((it) => (
        <DoodleView key={it.key} item={it} onDone={() => retire(it.key)} />
      ))}
      <SketchLayer ref={sketchRef} />
      {notes.map((n) => (
        <div
          key={n.key}
          data-note={n.key}
          data-avoid
          className={`note${n.done ? ' note--done' : ''}`}
          style={
            n.alignRight
              ? { right: `${Math.max(EDGE, window.innerWidth - n.x)}px`, top: `${n.y}px` }
              : { left: `${Math.max(EDGE, n.x)}px`, top: `${n.y}px` }
          }
          onAnimationEnd={(e) => {
            if (e.animationName === 'note-life' || e.animationName === 'note-fade')
              setNotes((prev) => prev.filter((x) => x.key !== n.key));
          }}
        >
          <span className="note__text">{n.text}</span>
          {!n.done && <span className="note__caret" />}
        </div>
      ))}
      {ripples.map((r) => (
        <span
          key={r.key}
          className="tap-ripple"
          style={{ left: `${r.x}px`, top: `${r.y}px` }}
          onAnimationEnd={(e) => {
            if (e.target === e.currentTarget) setRipples((prev) => prev.filter((x) => x.key !== r.key));
          }}
        />
      ))}
    </div>
  );
}

function DoodleView({ item, onDone }: { item: Item; onDone: () => void }) {
  const { doodle: d } = item;
  const style = {
    left: `${item.x}px`,
    top: `${item.y}px`,
    width: `${item.w}px`,
    height: `${item.h}px`,
    '--life': `${item.life}ms`,
    '--delay': `${item.delay}ms`,
    '--rot': `${item.rot}deg`,
    ...(item.burst && { '--ox': `${item.burst.ox}px`, '--oy': `${item.burst.oy}px` }),
  } as CSSProperties;

  const onEnd = (e: AnimationEvent) => {
    if (e.target !== e.currentTarget) return;
    if (['doodle-life', 'doodle-burst', 'doodle-fade', 'doodle-leave'].includes(e.animationName)) onDone();
  };
  const cls = `doodle${d.text ? ' doodle--text' : ''}${item.burst ? ' doodle--burst' : ''}${item.leaving ? ' doodle--leaving' : ''}`;

  if (d.text) {
    return (
      <div className={cls} style={style} onAnimationEnd={onEnd}>
        <div className="doodle__art">
          <span className="formula" style={{ fontSize: `${d.size}rem` }}>
            {d.text.split(/_(\d+)/).map((part, i) => (i % 2 ? <sub key={i}>{part}</sub> : part))}
          </span>
          <svg className="formula__rule" viewBox="0 0 100 8" preserveAspectRatio="none">
            <path className="ink" pathLength={1} d="M2 5 C20 2 40 7 60 4 S88 3 98 5" />
          </svg>
        </div>
      </div>
    );
  }

  // keep strokes ~1.5px on screen regardless of viewBox scale
  const scale = item.w / d.w;
  const sw = Math.min(2.6, 1.5 / scale);

  return (
    <div className={cls} style={style} onAnimationEnd={onEnd}>
      <svg className="doodle__art" viewBox={`0 0 ${d.w} ${d.h}`} strokeWidth={sw} fill="none">
        {d.shapes?.map((s, i) => (
          <ShapeEl key={i} s={s} i={i} />
        ))}
        {d.labels?.map((l, i) => (
          <text
            key={`l${i}`}
            className="doodle__label"
            x={l.x}
            y={l.y}
            fontSize={l.s ?? 12}
            style={{ '--i': (d.shapes?.length ?? 0) + i } as CSSProperties}
          >
            {l.t}
          </text>
        ))}
      </svg>
    </div>
  );
}

function ShapeEl({ s, i }: { s: Shape; i: number }) {
  const style = { '--i': i } as CSSProperties;
  if (s.el === 'path') return <path className="ink" pathLength={1} d={s.d} style={style} />;
  if (s.el === 'circle') return <circle className="ink" pathLength={1} cx={s.cx} cy={s.cy} r={s.r} style={style} />;
  return (
    <ellipse
      className="ink"
      pathLength={1}
      cx={s.cx}
      cy={s.cy}
      rx={s.rx}
      ry={s.ry}
      transform={s.rotate ? `rotate(${s.rotate} ${s.cx} ${s.cy})` : undefined}
      style={style}
    />
  );
}
