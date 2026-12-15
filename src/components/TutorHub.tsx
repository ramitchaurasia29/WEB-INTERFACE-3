import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import type { Subject } from './doodles';
import { ChevronRight, GridViewIcon, ListViewIcon, PlayIcon } from './icons';
import { CHAPTERS, TUTORS, initials, tutorFor, type Chapter, type Tutor } from './tutors';

type Layout = 'scroller' | 'chips';
const LAYOUT_KEY = 'yl.tutorLayout';

/** First-visit "meet your tutors" intro: idle until the section is reached, then plays once. */
type IntroPhase = 'idle' | 'playing' | 'settling' | 'done';
const INTRO_KEY = 'yl.tutorIntroSeen.v2';

/**
 * Whether to skip the intro. Real users see it once (until they finish or skip it).
 * While developing (`npm run dev`) it replays on every reload so it can be worked on,
 * and `?intro` in the URL forces it anywhere, e.g. to demo the production build.
 */
function introSeen(): boolean {
  try {
    if (import.meta.env.DEV) return false;
    if (new URLSearchParams(window.location.search).has('intro')) return false;
    return localStorage.getItem(INTRO_KEY) === '1';
  } catch {
    return false; // storage unavailable: still show the intro
  }
}

function markIntroSeen() {
  try {
    localStorage.setItem(INTRO_KEY, '1');
  } catch {
    /* storage unavailable */
  }
}

type Props = {
  subject: Subject;
  onSubject: (s: Subject) => void;
  onNotice: (msg: string) => void;
};

function readLayout(): Layout {
  try {
    return localStorage.getItem(LAYOUT_KEY) === 'chips' ? 'chips' : 'scroller';
  } catch {
    return 'scroller';
  }
}

export function TutorHub({ subject, onSubject, onNotice }: Props) {
  const [layout, setLayout] = useState<Layout>(readLayout);
  const bodyRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  // first-visit intro
  const [intro, setIntro] = useState<IntroPhase>(() => (introSeen() ? 'done' : 'idle'));
  const introRef = useRef(intro);
  introRef.current = intro;
  const [chaptersRev, setChaptersRev] = useState(0); // bumped to replay the chapter entrance as the intro settles
  const [revealing, setRevealing] = useState(false); // the chapters are flowing in after the intro
  const [paneRev, setPaneRev] = useState(0); // bumped when the intro fades instead of flying into the deck
  const flightsRef = useRef<HTMLElement[]>([]);

  // the intro starts once its cards are actually on screen (TutorIntro watches for that);
  // it is only marked seen when it finishes or is skipped, so a reload mid-way replays it
  const startIntro = () => setIntro((p) => (p === 'idle' ? 'playing' : p));

  /*
   * During the intro the "AI Tutor" title sits centred above the reel; when the reel
   * settles it glides back to its place at the left (a transform, so nothing reflows).
   * The offset is measured from the title's untransformed layout box and kept current
   * on resize.
   */
  const titleCentred = intro === 'idle' || intro === 'playing';
  useLayoutEffect(() => {
    if (!titleCentred) return;
    const head = headRef.current;
    const title = titleRef.current;
    if (!head || !title) return;
    const measure = () => {
      const dx = head.clientWidth / 2 - (title.offsetLeft + title.offsetWidth / 2);
      head.style.setProperty('--title-dx', `${dx}px`);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(head);
    return () => ro.disconnect();
  }, [titleCentred]);

  // drop any in-flight cards if the hub unmounts mid-settle
  useEffect(() => () => flightsRef.current.forEach((f) => f.remove()), []);

  /**
   * End of the intro: each visible intro card hands off to a copy of its deck card, which
   * flies from the carousel into that tutor's slot in the wheel; then the real wheel shows.
   */
  const settleIntro = (track: HTMLElement | null) => {
    if (introRef.current !== 'playing' && introRef.current !== 'idle') return;
    markIntroSeen();
    setIntro('settling');
    // the chapters flow in while the tutor cards fly into the wheel, not after
    setChaptersRev((r) => r + 1);
    setRevealing(true);

    const finish = (fadedOnly: boolean) => {
      setIntro('done');
      if (fadedOnly) setPaneRev((r) => r + 1);
    };

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const deck = bodyRef.current?.querySelector<HTMLElement>('.tutor-deck');
    const pairs =
      !reduce && deck && track
        ? Array.from(track.querySelectorAll<HTMLElement>('.tutor-intro__card[data-near="true"]')).flatMap((card) => {
            const target = deck.querySelector<HTMLElement>(
              `.tutor-card[data-subject="${card.dataset.subject}"]:not([aria-hidden="true"])`,
            );
            return target ? [{ card, target }] : [];
          })
        : [];

    if (!pairs.length) {
      window.setTimeout(() => finish(true), 260);
      return;
    }

    const flights = pairs.map(({ card, target }) => {
      const from = card.getBoundingClientRect();
      const to = target.getBoundingClientRect();
      const end = getComputedStyle(target);
      const clone = target.cloneNode(true) as HTMLElement;
      clone.removeAttribute('role');
      clone.removeAttribute('aria-checked');
      clone.setAttribute('aria-hidden', 'true');
      clone.tabIndex = -1;
      clone.classList.add('tutor-flight');
      Object.assign(clone.style, {
        left: `${to.left}px`,
        top: `${to.top}px`,
        width: `${to.width}px`,
        height: `${to.height}px`,
        zIndex: '60', // the copied deck pose sets a low inline z-index
      });
      document.body.appendChild(clone);
      const k = from.width / to.width;
      const dx = from.left + from.width / 2 - (to.left + to.width / 2);
      const dy = from.top + from.height / 2 - (to.top + to.height / 2);
      const start = `translate(${dx}px, ${dy}px) scale(${k})`;
      const anim = clone.animate(
        [
          { transform: start, opacity: 0, filter: 'blur(0px)', easing: 'ease-out' },
          { transform: start, opacity: 1, filter: 'blur(0px)', offset: 0.12, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
          { transform: 'none', opacity: Number(end.opacity), filter: end.filter === 'none' ? 'blur(0px)' : end.filter },
        ],
        { duration: 600, fill: 'forwards' },
      );
      return { clone, anim };
    });
    flightsRef.current = flights.map((f) => f.clone);

    Promise.all(flights.map((f) => f.anim.finished.catch(() => undefined))).then(() => {
      finish(false);
      // let the real wheel paint underneath before the copies go
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          flights.forEach((f) => f.clone.remove());
          flightsRef.current = [];
        }),
      );
    });
  };

  // chapters dissolve: the outgoing grid lingers in the same cell while the new one fades in
  const [shown, setShown] = useState<Subject>(subject);
  const [leaving, setLeaving] = useState<Subject | null>(null);
  useEffect(() => {
    if (subject === shown) return;
    setLeaving(shown);
    setRevealing(false); // later tutor switches use the usual dissolve
    setShown(subject);
  }, [subject, shown]);

  const changeLayout = (l: Layout) => {
    setLayout(l);
    try {
      localStorage.setItem(LAYOUT_KEY, l);
    } catch {
      /* storage unavailable: the choice just won't persist */
    }
  };

  return (
    <section className="tutor-hub" data-avoid aria-labelledby="tutor-hub-title">
      <header ref={headRef} className={`tutor-hub__head${titleCentred ? ' is-centred' : ''}`}>
        <h2 ref={titleRef} id="tutor-hub-title" className="tutor-hub__title">
          AI Tutor
        </h2>
        <div className="tutor-hub__actions">
          <div className="seg" role="group" aria-label="Tutor layout">
            <button
              type="button"
              className="seg__btn"
              aria-pressed={layout === 'scroller'}
              title="Scroller"
              onClick={() => changeLayout('scroller')}
            >
              <ListViewIcon />
              <span className="sr-only">Scroller layout</span>
            </button>
            <button
              type="button"
              className="seg__btn"
              aria-pressed={layout === 'chips'}
              title="Chips"
              onClick={() => changeLayout('chips')}
            >
              <GridViewIcon />
              <span className="sr-only">Chips layout</span>
            </button>
          </div>
          <a
            href="#tutor"
            className="tutor-hub__all"
            onClick={(e) => {
              e.preventDefault();
              onNotice('All tutors is coming to this preview soon.');
            }}
          >
            View all
            <ChevronRight />
          </a>
        </div>
      </header>

      <div
        ref={bodyRef}
        className={`tutor-hub__body tutor-hub__body--${layout}${intro !== 'done' ? ' is-intro' : ''}${
          intro === 'settling' ? ' is-settling' : ''
        }`}
      >
        {intro !== 'done' && (
          <TutorIntro
            subject={subject}
            live={intro !== 'idle'}
            running={intro === 'playing'}
            settling={intro === 'settling'}
            onStart={startIntro}
            onFinish={settleIntro}
          />
        )}

        <div key={`${layout}-${paneRev}`} className={`tutor-pane tutor-pane--${layout}`}>
          {layout === 'scroller' ? (
            <TutorScroller subject={subject} onSubject={onSubject} />
          ) : (
            <TutorChips subject={subject} onSubject={onSubject} />
          )}
        </div>

        <div className="chapters-stage">
          {leaving && (
            <ChapterGrid
              key={`out-${leaving}`}
              subject={leaving}
              leaving
              onDone={() => setLeaving(null)}
              onOpen={onNotice}
            />
          )}
          <ChapterGrid key={`in-${shown}-${chaptersRev}`} subject={shown} reveal={revealing} onOpen={onNotice} />
        </div>
      </div>
    </section>
  );
}

function Avatar({ tutor, size }: { tutor: Tutor; size: 'sm' | 'md' | 'lg' }) {
  return tutor.avatar ? (
    <img className={`t-avatar t-avatar--${size}`} src={tutor.avatar} alt="" />
  ) : (
    <span className={`t-avatar t-avatar--${size} t-avatar--initials`} style={{ background: tutor.tint }} aria-hidden="true">
      {initials(tutor.name)}
    </span>
  );
}

/**
 * How a card sits in the wheel by its distance from the selected one: the selected
 * card is crisp in the centre, neighbours stay readable but lighter and blurred.
 */
function deckPose(d: number): CSSProperties {
  const ad = Math.min(Math.abs(d), 3);
  const dir = Math.sign(d);
  return {
    '--y': `${[0, 5.6, 10.6, 13][ad] * dir}rem`,
    '--s': [1, 0.94, 0.88, 0.84][ad],
    '--o': [1, 0.55, 0.28, 0][ad],
    '--b': `${[0, 1.5, 3, 4][ad]}px`,
    zIndex: 10 - ad,
  } as CSSProperties;
}

const WHEEL_STEP = 40; // px of wheel travel per tutor
const SWIPE_STEP = 28; // px of vertical drag per tutor
const SLOT_REACH = 3; // slots rendered each side of the selected one (the outermost are invisible)

/** Signed distance from the selected tutor, wrapped so the wheel loops: values stay within ±⌊n/2⌋. */
const loopDistance = (i: number, active: number, n: number) => {
  const half = Math.floor(n / 2);
  return ((((i - active + half) % n) + n) % n) - half;
};

/** A looping wheel of tutor cards: the selected tutor is crisp in the centre, the others light and blurred. */
function TutorScroller({ subject, onSubject }: { subject: Subject; onSubject: (s: Subject) => void }) {
  const deckRef = useRef<HTMLDivElement>(null);
  const active = TUTORS.findIndex((t) => t.subject === subject);
  const activeRef = useRef(active);
  activeRef.current = active;
  const onSubjectRef = useRef(onSubject);
  onSubjectRef.current = onSubject;

  /*
   * The wheel is a window of slots around an unbounded position, so it loops without
   * any card jumping: stepping on slides every slot along, the slot leaving one edge
   * fades out past it, and a fresh slot fades in at the other edge.
   */
  const n = TUTORS.length;
  const posRef = useRef(active);
  const cur = ((posRef.current % n) + n) % n;
  if (cur !== active) posRef.current += loopDistance(active, cur, n); // shortest way round
  const pos = posRef.current;
  const slots = Array.from({ length: SLOT_REACH * 2 + 1 }, (_, k) => {
    const v = pos - SLOT_REACH + k; // virtual index: a stable key while the slot is in view
    return { v, d: v - pos, tutor: TUTORS[((v % n) + n) % n] };
  });

  // wheel / swipe step through the wheel, looping past either end
  useEffect(() => {
    const deck = deckRef.current;
    if (!deck) return;
    let acc = 0;
    let lock = 0;
    const step = (dir: number) => {
      const next = (activeRef.current + dir + TUTORS.length) % TUTORS.length;
      onSubjectRef.current(TUTORS[next].subject);
      return true;
    };
    const onWheel = (e: WheelEvent) => {
      const dir = Math.sign(e.deltaY);
      if (!dir) return;
      e.preventDefault();
      const now = performance.now();
      if (now < lock) return;
      acc += e.deltaY;
      if (Math.abs(acc) >= WHEEL_STEP) {
        acc = 0;
        if (step(dir)) lock = now + 260;
      }
    };
    let startY: number | null = null;
    const onTouchStart = (e: TouchEvent) => {
      startY = e.touches[0]?.clientY ?? null;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (startY == null) return;
      const dy = startY - (e.touches[0]?.clientY ?? startY);
      if (Math.abs(dy) < SWIPE_STEP) return;
      if (step(Math.sign(dy))) e.preventDefault();
      startY = e.touches[0]?.clientY ?? null;
    };
    deck.addEventListener('wheel', onWheel, { passive: false });
    deck.addEventListener('touchstart', onTouchStart, { passive: true });
    deck.addEventListener('touchmove', onTouchMove, { passive: false });
    return () => {
      deck.removeEventListener('wheel', onWheel);
      deck.removeEventListener('touchstart', onTouchStart);
      deck.removeEventListener('touchmove', onTouchMove);
    };
  }, []);

  const onKey = (e: KeyboardEvent) => {
    let next = -1;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = (active + 1) % n;
    else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = (active - 1 + n) % n;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = TUTORS.length - 1;
    if (next < 0) return;
    e.preventDefault();
    onSubject(TUTORS[next].subject);
    requestAnimationFrame(() =>
      deckRef.current?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus({ preventScroll: true }),
    );
  };

  return (
    <div ref={deckRef} className="tutor-deck" role="radiogroup" aria-label="Choose a tutor" onKeyDown={onKey}>
      {slots.map(({ v, d, tutor: t }) => {
        const on = d === 0;
        const hidden = Math.abs(d) >= SLOT_REACH; // offstage copy, only there to fade in or out
        return (
          <button
            key={v}
            type="button"
            role="radio"
            aria-checked={on}
            aria-hidden={hidden || undefined}
            aria-label={`${t.name}, ${t.subject} tutor`}
            tabIndex={on ? 0 : -1}
            disabled={hidden}
            className={`tutor-card${on ? ' is-active' : ''}`}
            data-subject={t.subject}
            style={deckPose(d)}
            onClick={() => onSubject(t.subject)}
          >
            <Avatar tutor={t} size="md" />
            <span className="tutor-card__text">
              <span className="tutor-card__name">{t.name}</span>
              <span className="tutor-card__role">{t.subject} tutor</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* ---------- first-visit intro reel ---------- */

/**
 * Stage poses by distance from the front: [front, beside, off-stage]. Cards sit a full
 * card width apart (x is linear in distance, scale never above 1), so neighbours never
 * overlap at rest or anywhere mid-glide.
 */
const POSE = {
  x: [0, 1, 1.9], // × card width
  s: [1, 0.8, 0.66],
  o: [1, 0.85, 0],
  b: [0, 3, 6], // px blur
  t: [1, 0.45, 0.45], // text opacity: side cards read lighter without repainting the card
};

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const poseAt = (table: number[], ad: number) => {
  const i = Math.min(Math.floor(ad), table.length - 2);
  return lerp(table[i], table[i + 1], Math.min(ad - i, 1));
};

type Pose = { x: number; s: number; o: number; b: number; t: number; z: number };

/** A card's pose at distance `d` from the front (negative = left). */
function poseFor(d: number): Pose {
  const ad = Math.min(Math.abs(d), 2);
  const dir = Math.sign(d);
  return {
    x: poseAt(POSE.x, ad) * dir,
    s: poseAt(POSE.s, ad),
    o: poseAt(POSE.o, ad),
    b: poseAt(POSE.b, ad),
    t: poseAt(POSE.t, ad),
    z: Math.round(100 - ad * 10),
  };
}

/** Same transform the stylesheet builds from --x / --s, as a literal for keyframes. */
const poseTransform = (p: Pose) => `translate(calc(-50% + ${p.x * 100}%), -50%) scale(${p.s})`;

/** Write a card's resting pose (the stylesheet reads these custom properties). */
function applyPose(el: HTMLElement, d: number) {
  const p = poseFor(d);
  el.style.setProperty('--x', String(p.x));
  el.style.setProperty('--s', String(p.s));
  el.style.setProperty('--o', String(p.o));
  el.style.setProperty('--b', `${p.b}px`);
  el.style.setProperty('--t', String(p.t));
  el.style.zIndex = String(p.z);
}

const REEL_ENTRANCE = 300; // ms the stage takes to dissolve in before the first hold counts down
const REEL_DWELL = 650; // ms each tutor rests, fully still, in front: time to read the name
const REEL_GLIDE = 620; // ms per switch
const REEL_LAST_HOLD = 450; // ms the current tutor holds before the cards settle into the wheel
/**
 * Switch curve: leaves at once and settles long (expo-style ease-out), so a switch never
 * feels late to start and the incoming card glides softly into place. Runs as a Web
 * Animation on transform/opacity, off the main thread, so page work can't make it stutter.
 */
const REEL_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

/**
 * Cross-dissolve between values: when `id` changes the old content blurs out while the
 * new content condenses in, both stacked in one grid cell so the layout never jumps.
 */
function Dissolve({ id, children }: { id: string | number; children: ReactNode }) {
  const [initial] = useState(id);
  const [cur, setCur] = useState<{ id: string | number; node: ReactNode }>({ id, node: children });
  const [prev, setPrev] = useState<{ id: string | number; node: ReactNode } | null>(null);
  if (cur.id !== id) {
    setPrev(cur);
    setCur({ id, node: children });
  }
  return (
    <span className="dissolve">
      {prev && (
        <span
          key={`out-${prev.id}`}
          className="dissolve__layer is-out"
          aria-hidden="true"
          onAnimationEnd={() => setPrev(null)}
        >
          {prev.node}
        </span>
      )}
      <span key={`in-${id}`} className={`dissolve__layer${id === initial ? '' : ' is-in'}`}>
        {children}
      </span>
    </span>
  );
}

/**
 * First-visit reel: meets every tutor once (each rests in front, then the cards glide left
 * and the next tutor arrives from the right), ends on the current tutor, then hands off
 * to the wheel via onFinish. Driven per frame from one position so the
 * front card and the cards behind it move as one; React only re-renders the heading.
 */
function TutorIntro({
  subject,
  live,
  running,
  settling,
  onStart,
  onFinish,
}: {
  subject: Subject;
  live: boolean;
  running: boolean;
  settling: boolean;
  onStart: () => void;
  onFinish: (track: HTMLElement | null) => void;
}) {
  const n = TUTORS.length;
  // start one after the current tutor so the reel meets each tutor once and lands on the current one
  // (under reduced motion there is no travel, so it simply shows the current tutor)
  const [start] = useState(() => {
    const cur = Math.max(0, TUTORS.findIndex((t) => t.subject === subject));
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? cur : (cur + 1) % n;
  });
  const glides = n - 1;
  const [front, setFront] = useState(0); // tutors travelled, rounded: 0..glides
  const trackRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;
  const onStartRef = useRef(onStart);
  onStartRef.current = onStart;

  // play only while the cards are really on screen: start on first sight, pause when scrolled away
  const [inView, setInView] = useState(false);
  const inViewRef = useRef(false);
  inViewRef.current = inView;
  useEffect(() => {
    const el = trackRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        const e = entries[entries.length - 1];
        if (e) setInView(e.isIntersecting && e.intersectionRatio >= 0.85);
      },
      { threshold: [0, 0.5, 0.85, 1] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (inView) onStartRef.current();
  }, [inView]);

  // resting poses before first paint
  useLayoutEffect(() => {
    cardRefs.current.forEach((el, i) => el && applyPose(el, loopDistance(i, start, n)));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /*
   * The reel: hold, switch, hold, switch... A light clock (elapsed time, advancing only
   * while the cards are on screen) decides when each switch starts; the switch itself is
   * a set of Web Animations, paused and resumed with the clock when the user scrolls away.
   */
  useEffect(() => {
    if (!running) return;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      // no travel: hold the current tutor, then settle by fading
      const id = window.setTimeout(() => onFinishRef.current(trackRef.current), 1400);
      return () => window.clearTimeout(id);
    }
    const cycle = REEL_DWELL + REEL_GLIDE;
    let anims: Animation[] = [];
    let paused = false;
    let started = 0; // switches started so far

    const runSwitch = (g: number) => {
      anims.forEach((a) => a.cancel());
      anims = [];
      const timing: KeyframeAnimationOptions = { duration: REEL_GLIDE, easing: REEL_EASE };
      cardRefs.current.forEach((el, i) => {
        if (!el) return;
        const d0 = loopDistance(i, start + g - 1, n);
        const d1 = loopDistance(i, start + g, n);
        applyPose(el, d1); // the resting pose underneath; the animation runs from the old one
        if (Math.abs(d1 - d0) > 1) return; // wrapping round off-stage: invisible either way
        const a = poseFor(d0);
        const b = poseFor(d1);
        anims.push(
          el.animate(
            [
              { transform: poseTransform(a), opacity: a.o, filter: `blur(${a.b}px)` },
              { transform: poseTransform(b), opacity: b.o, filter: `blur(${b.b}px)` },
            ],
            timing,
          ),
        );
        if (a.t !== b.t)
          Array.from(el.children).forEach((c) => anims.push(c.animate([{ opacity: a.t }, { opacity: b.t }], timing)));
      });
      setFront(g); // the heading dissolves over the switch
    };

    let elapsed = 0;
    let last = performance.now();
    let raf = 0;
    const frame = (now: number) => {
      const dt = Math.min(now - last, 100); // a background tab or long frame never skips a tutor
      last = now;
      const visible = inViewRef.current;
      if (visible) elapsed += dt;
      if (!visible && !paused) {
        anims.forEach((a) => a.pause());
        paused = true;
      } else if (visible && paused) {
        anims.forEach((a) => a.play());
        paused = false;
      }
      const t = elapsed - REEL_ENTRANCE;
      // switch g starts after g holds and g-1 switches
      const due = t < 0 ? 0 : Math.min(glides, Math.floor((t + REEL_GLIDE) / cycle));
      while (started < due) runSwitch(++started);
      if (t >= glides * cycle + REEL_LAST_HOLD) {
        onFinishRef.current(trackRef.current);
        return;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [running]); // eslint-disable-line react-hooks/exhaustive-deps

  const skip = () => onFinishRef.current(trackRef.current);
  const centre = (start + front) % n;
  const t = TUTORS[centre];

  return (
    <div
      className={`tutor-intro${live ? ' is-live' : ''}${settling ? ' is-settling' : ''}`}
      role="region"
      aria-label="Meet your tutors"
      onKeyDown={(e) => {
        if (e.key === 'Escape' && !settling) {
          e.preventDefault();
          skip();
        }
      }}
    >
      {/* the section title ("AI Tutor") is centred above this; this line is its subtitle */}
      <div className="tutor-intro__head" aria-live="polite">
        <p className="tutor-intro__title">
          <Dissolve id={front}>
            Meet your <span className="tutor-intro__subject">{t.subject}</span> tutor
          </Dissolve>
        </p>
      </div>

      <div ref={trackRef} className="tutor-intro__track">
        {TUTORS.map((x, i) => {
          const near = Math.abs(loopDistance(i, centre, n)) <= 1;
          return (
            <div
              key={x.subject}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              className="tutor-intro__card"
              data-subject={x.subject}
              data-near={near}
              aria-hidden={i !== centre || undefined}
            >
              <Avatar tutor={x} size="lg" />
              <span className="tutor-intro__name">{x.name}</span>
              <span className="tutor-intro__role">{x.subject} tutor</span>
            </div>
          );
        })}
      </div>

      <div className="tutor-intro__foot">
        <button type="button" className="tutor-intro__skip" onClick={skip} disabled={settling}>
          Skip
        </button>
      </div>
    </div>
  );
}

/** The reference layout: featured tutor card with subject pills underneath. */
function TutorChips({ subject, onSubject }: { subject: Subject; onSubject: (s: Subject) => void }) {
  const t = tutorFor(subject);
  return (
    <>
      <div className="tutor-feature">
        <div key={subject} className="tutor-feature__inner">
          <Avatar tutor={t} size="lg" />
          <div>
            <div className="tutor-feature__name">{t.name}</div>
            <div className="tutor-feature__role">{t.subject} tutor</div>
          </div>
        </div>
      </div>
      <div className="tutor-chips" role="radiogroup" aria-label="Choose a tutor">
        {TUTORS.map((x) => {
          const on = x.subject === subject;
          return (
            <button
              key={x.subject}
              type="button"
              role="radio"
              aria-checked={on}
              className={`tutor-chip${on ? ' is-active' : ''}`}
              onClick={() => onSubject(x.subject)}
            >
              <Avatar tutor={x} size="sm" />
              {x.subject}
            </button>
          );
        })}
      </div>
    </>
  );
}

function ChapterGrid({
  subject,
  leaving,
  reveal,
  onDone,
  onOpen,
}: {
  subject: Subject;
  leaving?: boolean;
  /** the first entrance after the intro: cards flow in from the right */
  reveal?: boolean;
  onDone?: () => void;
  onOpen: (msg: string) => void;
}) {
  return (
    <div
      className={`chapters${leaving ? ' chapters--leaving' : ''}${reveal ? ' chapters--reveal' : ''}`}
      aria-hidden={leaving || undefined}
      onAnimationEnd={(e) => {
        // chapters-out normally, fade-away under reduced motion
        if (leaving && e.target === e.currentTarget && /^(chapters-out|fade-away)$/.test(e.animationName)) onDone?.();
      }}
    >
      {CHAPTERS[subject].map((c, i) => (
        <ChapterCard
          key={c.title}
          chapter={c}
          index={i}
          focusable={!leaving}
          onOpen={() => onOpen(`Opening ${c.title}…`)}
        />
      ))}
    </div>
  );
}

function ChapterCard({
  chapter: c,
  index,
  focusable,
  onOpen,
}: {
  chapter: Chapter;
  index: number;
  focusable: boolean;
  onOpen: () => void;
}) {
  const pct = Math.round((c.topicsDone / c.topicsTotal) * 100);
  const state = c.quizPending ? 'quiz' : c.topicsDone > 0 ? 'progress' : 'new';
  return (
    <button
      type="button"
      className="chapter"
      style={{ '--i': index } as CSSProperties}
      tabIndex={focusable ? undefined : -1}
      onClick={onOpen}
    >
      <span className="chapter__meta">
        {c.topicsDone}/{c.topicsTotal} topics
        {c.quizPending && <span className="chapter__quiz">Quiz pending</span>}
      </span>
      <span className="chapter__title">
        {index + 1}. {c.title}
      </span>
      <span className="chapter__lead">
        {c.lead}: {c.leadTopic}
      </span>
      <span className="chapter__bar" aria-label={`${pct}% complete`}>
        <span className="chapter__fill" style={{ width: `${pct}%` }} />
      </span>
      <span className={`chapter__play chapter__play--${state}`} aria-hidden="true">
        <PlayIcon />
      </span>
    </button>
  );
}
