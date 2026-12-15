import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import shortThumb from '../assets/library/short-thumb.png';
import notesThumb from '../assets/library/notes-thumb.png';
import ncertCover from '../assets/library/ncert-cover.png';
import { SUBJECTS } from './Composer';
import type { Subject } from './doodles';
import { ChartIcon, ChevronRight, NoteIcon, NotebookIcon, PlayIcon, QuestionIcon } from './icons';
import { LIBRARY, type Short } from './library';

type Props = {
  subject: Subject;
  onSubject: (s: Subject) => void;
  onOpen: (msg: string) => void;
};

/** Subject tabs over YoShorts, chapter-wise notes and NCERT textbooks; switching subjects dissolves the content. */
export function SubjectLibrary({ subject, onSubject, onOpen }: Props) {
  const tabsRef = useRef<HTMLDivElement>(null);
  const libRef = useRef<HTMLElement>(null);
  // card rows bleed past the library's max width to the dashboard's right edge; measure that gap
  useLayoutEffect(() => {
    const lib = libRef.current;
    const main = lib?.closest('main');
    if (!lib || !main) return;
    const measure = () => {
      const gap = main.getBoundingClientRect().right - lib.getBoundingClientRect().right;
      lib.style.setProperty('--lib-bleed', `${Math.max(0, Math.round(gap))}px`);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(main);
    ro.observe(lib);
    return () => ro.disconnect();
  }, []);
  const [bar, setBar] = useState<{ left: number; width: number } | null>(null);
  // the teal underline slides to the active tab
  useLayoutEffect(() => {
    const measure = () => {
      const el = tabsRef.current?.querySelector<HTMLElement>(`#lib-tab-${subject}`);
      if (el) setBar({ left: el.offsetLeft, width: el.offsetWidth });
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [subject]);

  // dissolve between subjects: the old panel lingers in the same cell while the new one condenses in
  const [shown, setShown] = useState<Subject>(subject);
  const [leaving, setLeaving] = useState<Subject | null>(null);
  // the panel's identity only changes on a real tab switch; the YoShorts intro hands over to its last subject in place
  const [gen, setGen] = useState(0);
  const quiet = useRef(false);
  useEffect(() => {
    if (subject === shown) return;
    if (quiet.current) {
      quiet.current = false;
      setShown(subject);
      return;
    }
    setLeaving(shown);
    setShown(subject);
    setGen((g) => g + 1);
  }, [subject, shown]);
  const landOn = (s: Subject) => {
    quiet.current = true;
    onSubject(s);
  };

  const onKey = (e: KeyboardEvent) => {
    const i = SUBJECTS.indexOf(subject);
    let next = -1;
    if (e.key === 'ArrowRight') next = (i + 1) % SUBJECTS.length;
    else if (e.key === 'ArrowLeft') next = (i - 1 + SUBJECTS.length) % SUBJECTS.length;
    if (next < 0) return;
    e.preventDefault();
    onSubject(SUBJECTS[next]);
    requestAnimationFrame(() => tabsRef.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.focus());
  };

  return (
    <section ref={libRef} className="library" data-avoid aria-label="Subject library">
      <div ref={tabsRef} className="lib-tabs" role="tablist" aria-label="Subject" onKeyDown={onKey}>
        {SUBJECTS.map((s) => {
          const on = s === subject;
          return (
            <button
              key={s}
              type="button"
              role="tab"
              id={`lib-tab-${s}`}
              aria-selected={on}
              aria-controls="lib-panel"
              tabIndex={on ? 0 : -1}
              className={`lib-tab${on ? ' is-active' : ''}`}
              onClick={() => onSubject(s)}
            >
              {s}
            </button>
          );
        })}
        {bar && <span className="lib-tabs__bar" style={{ left: bar.left, width: bar.width }} aria-hidden="true" />}
      </div>

      <div className="lib-stage" id="lib-panel" role="tabpanel" aria-labelledby={`lib-tab-${subject}`}>
        {leaving && (
          <LibraryPanel
            key={`out-${leaving}`}
            subject={leaving}
            leaving
            onDone={() => setLeaving(null)}
            onOpen={onOpen}
          />
        )}
        <LibraryPanel key={`in-${gen}`} subject={shown} onOpen={onOpen} onLand={landOn} />
      </div>
    </section>
  );
}

function SectionHead({
  title,
  sub,
  onAll,
  letters,
}: {
  title: string;
  sub: string;
  /** omit to hide the View all link */
  onAll?: () => void;
  /** split the title into letters so it can be written on */
  letters?: boolean;
}) {
  return (
    <header className="lib-head">
      <div>
        <h2 className="tutor-hub__title" aria-label={letters ? title : undefined}>
          {letters
            ? Array.from(title).map((ch, k) => (
                <span key={k} className="lib-head__ch" aria-hidden="true" style={{ '--k': k } as React.CSSProperties}>
                  {ch}
                </span>
              ))
            : title}
        </h2>
        <p className="lib-head__sub">{sub}</p>
      </div>
      {onAll && (
        <a
          href="#all"
          className="tutor-hub__all"
          onClick={(e) => {
            e.preventDefault();
            onAll();
          }}
        >
          View all
          <ChevronRight />
        </a>
      )}
    </header>
  );
}

/* the demo clip is optional: until src/assets/library/short-demo.mp4 exists the card keeps its thumbnail */
const DEMO_SRC = Object.values(
  import.meta.glob<string>('../assets/library/short-demo.mp4', { eager: true, query: '?url', import: 'default' }),
)[0];
/** where in the clip the demo starts, in seconds */
const DEMO_START = 0;
/** module-level, so it resets on every page load but not when a subject tab remounts the row */
let introPlayed = false;

/*
 * The intro, about 9s, on every page load (once per mount, when the row scrolls into view):
 *   title  0.0–1.2  "YoShorts" writes on letter by letter, then the subheading eases in
 *   enter  1.2–2.2  one larger card rises in the centre, showing only the clip (no title overlay)
 *   play   2.2–4.3  the play button lands, then the real clip plays inside it
 *   tabs   4.3–7.6  the clip pauses; a subject list beside the card steps through four subjects and the card swipes to each one's short, staying on the last
 *   settle 7.6–9.3  the library quietly switches to that last subject; the card glides into slot 1 and its row fades in a beat apart
 */
type IntroPhase = 'idle' | 'title' | 'enter' | 'play' | 'tabs' | 'settle' | 'done';
const STEPS: Partial<Record<IntroPhase, [IntroPhase, number]>> = {
  title: ['enter', 1200],
  enter: ['play', 1000],
  play: ['tabs', 2100],
  tabs: ['settle', 3300],
  settle: ['done', 1700],
};
/** time each subject holds in the in-card switch; long enough to read, short enough to keep moving */
const TAB_STEP = 1000;
/** how many subjects the centred card walks through */
const WALK = 4;

function ShortCardFace({ s }: { s: Short }) {
  return (
    <>
      <span className="short__play" aria-hidden="true">
        <PlayIcon />
      </span>
      <span className="short__info">
        <span className="short__count">
          <PlayIcon /> {s.count}
        </span>
        <span className="short__title">{s.title}</span>
      </span>
    </>
  );
}

/** YoShorts row, with a one-time intro where a single real short plays before the carousel appears. */
function ShortsRow({
  subject,
  shorts,
  leaving,
  onOpen,
  onAll,
  onLand,
}: {
  subject: Subject;
  shorts: Short[];
  leaving?: boolean;
  onOpen: (msg: string) => void;
  onAll: () => void;
  /** the intro ends on another subject: the library switches to it as the card lands */
  onLand?: (s: Subject) => void;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [phase, setPhase] = useState<IntroPhase>(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    return leaving || reduce || introPlayed ? 'done' : 'idle';
  });

  // the centred card walks through four subjects and stays on the last one; frozen at mount so the hand-off can't reshuffle it
  const [walk] = useState(() =>
    Array.from({ length: WALK }, (_, k) => SUBJECTS[(SUBJECTS.indexOf(subject) + k) % SUBJECTS.length]),
  );
  const [face, setFace] = useState(0);
  const [played, setPlayed] = useState(false);
  const landRef = useRef(onLand);
  landRef.current = onLand;

  // start on first real sight of the row
  useEffect(() => {
    if (phase !== 'idle') return;
    const el = wrapRef.current;
    const start = () => {
      introPlayed = true;
      setPlayed(true);
      if (rowRef.current) rowRef.current.scrollLeft = 0;
      setPhase('title');
    };
    if (!el || typeof IntersectionObserver === 'undefined') {
      start();
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting && e.intersectionRatio >= 0.6)) {
          io.disconnect();
          start();
        }
      },
      { threshold: [0, 0.6, 1] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [phase]);

  // before the settle frame paints, aim the centred card at slot 1 so the move is one continuous glide
  useLayoutEffect(() => {
    if (phase !== 'settle') return;
    const stage = stageRef.current;
    const row = rowRef.current;
    const first = row?.querySelector<HTMLElement>('.short');
    if (!stage || !row || !first) return;
    const dx = first.offsetLeft - row.scrollLeft - stage.offsetLeft;
    stage.style.setProperty('--dx', `${dx}px`);
  }, [phase]);

  // the clock: one timer per phase, and the video is driven from here so it really plays, then really pauses
  useEffect(() => {
    const v = videoRef.current;
    const timers: number[] = [];
    const later = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms));

    if (phase === 'play' && v) {
      // let the play button land first, then start the clip underneath it
      later(450, () => {
        try {
          v.currentTime = DEMO_START;
        } catch {
          /* metadata not loaded yet: play from wherever it is */
        }
        v.play().catch(() => {
          /* autoplay refused: the thumbnail stays and the timeline carries on */
        });
      });
    }
    if (phase === 'tabs') {
      v?.pause();
      for (let k = 1; k < WALK; k++) later(180 + (k - 1) * TAB_STEP, () => setFace(k));
    }
    // as the card starts its glide, the library quietly becomes the subject it ended on (tab underline follows)
    if (phase === 'settle' && walk[WALK - 1] !== subject) landRef.current?.(walk[WALK - 1]);

    const step = STEPS[phase];
    if (step) later(step[1], () => setPhase(step[0]));
    return () => timers.forEach((t) => clearTimeout(t));
  }, [phase]);

  const intro = phase !== 'done';
  const tab = leaving || intro ? -1 : undefined;
  const lead = shorts[0];

  return (
    <div className="lib-block" data-intro={phase} data-played={played || undefined}>
      <SectionHead title="YoShorts" sub="Understand concepts in under 60 seconds." onAll={onAll} letters={intro} />
      <div ref={wrapRef} className="shorts-wrap">
        <div ref={rowRef} className="lib-row" aria-busy={intro || undefined}>
          {shorts.map((s, i) => (
            <button
              key={s.title}
              type="button"
              className="short"
              style={{ '--i': i } as React.CSSProperties}
              tabIndex={tab}
              onClick={() => onOpen(`Playing ${s.title}…`)}
            >
              <img className="short__thumb" src={shortThumb} alt="" loading="lazy" />
              <ShortCardFace s={s} />
            </button>
          ))}
        </div>

        {intro && lead && (
          <div ref={stageRef} className="short short--stage" aria-hidden="true">
            {/* one strip of faces that swipes sideways: the clip, then the next subjects' shorts; nothing stacks on the video */}
            <span className="stage-layer" style={{ '--o': 0 - face } as React.CSSProperties}>
              <img className="short__thumb" src={shortThumb} alt="" />
              {DEMO_SRC && (
                <video
                  ref={videoRef}
                  className="short__video"
                  src={DEMO_SRC}
                  muted
                  playsInline
                  preload="auto"
                />
              )}
            </span>
            {walk.slice(1).map((s, k) => (
              <span key={s} className="stage-layer stage-face" style={{ '--o': k + 1 - face } as React.CSSProperties}>
                <img className="short__thumb" src={shortThumb} alt="" />
                <span className="stage-face__info">
                  <span className="stage-face__title">{LIBRARY[s].shorts[0]?.title}</span>
                </span>
              </span>
            ))}
            <ShortCardFace s={lead} />
          </div>
        )}

        {/* the subject list sits beside the card, never on it */}
        {intro && lead && (
          <div className="stage-subjects" data-on={phase === 'tabs' || undefined} aria-hidden="true">
            {walk.map((s, k) => (
              <span key={s} className={`stage-subjects__item${k === face ? ' is-on' : ''}`}>
                {s}
              </span>
            ))}
            <span className="stage-subjects__bar" style={{ '--k': face } as React.CSSProperties} />
          </div>
        )}
      </div>
    </div>
  );
}

function LibraryPanel({
  subject,
  leaving,
  onDone,
  onOpen,
  onLand,
}: {
  subject: Subject;
  leaving?: boolean;
  onDone?: () => void;
  onOpen: (msg: string) => void;
  onLand?: (s: Subject) => void;
}) {
  const lib = LIBRARY[subject];
  const tab = leaving ? -1 : undefined;
  const soon = (what: string) => () => onOpen(`All ${what} is coming to this preview soon.`);

  return (
    <div
      className={`lib-panel${leaving ? ' lib-panel--leaving' : ''}`}
      aria-hidden={leaving || undefined}
      onAnimationEnd={(e) => {
        // chapters-out normally, fade-away under reduced motion
        if (leaving && e.target === e.currentTarget && /^(chapters-out|fade-away)$/.test(e.animationName)) onDone?.();
      }}
    >
      <ShortsRow
        subject={subject}
        shorts={lib.shorts}
        leaving={leaving}
        onOpen={onOpen}
        onAll={soon('YoShorts')}
        onLand={onLand}
      />

      {/* keyed by subject so a quiet hand-off still eases these in fresh */}
      <div className="lib-block" key={`notes-${subject}`}>
        <SectionHead title="Chapter-wise notes" sub="Topper-style handwritten notes" />
        <div className="lib-row lib-row--notes">
          {lib.notes.map((n, i) => (
            <button
              key={n.title}
              type="button"
              className="notes"
              style={{ '--i': i } as React.CSSProperties}
              tabIndex={tab}
              onClick={() => onOpen(`Opening ${n.title} notes…`)}
            >
              {/* hover: gray notebooks fan out behind the page and a spiral binds it; all absolutely placed, so nothing around it moves */}
              <span className="notes__stack" aria-hidden="true">
                <span className="notes__cover notes__cover--back" />
                <span className="notes__cover notes__cover--front" />
                <span className="notes__page">
                  <img src={notesThumb} alt="" loading="lazy" />
                  <span className="notes__spiral" />
                </span>
              </span>
              <span className="notes__title">{n.title}</span>
              <span className="notes__count">
                <NoteIcon /> {n.count} Notes
              </span>
            </button>
          ))}
          {/* last card: "Explore more", a blank page in the cover colour, frozen in the fanned (hover) pose */}
          <button
            type="button"
            className="notes notes--peek"
            style={{ '--i': lib.notes.length } as React.CSSProperties}
            tabIndex={tab}
            onClick={soon('notes')}
          >
            <span className="notes__stack">
              <span className="notes__cover notes__cover--back" aria-hidden="true" />
              <span className="notes__cover notes__cover--front" aria-hidden="true" />
              <span className="notes__page notes__page--more">
                <span className="notes__spiral" aria-hidden="true" />
                <span className="notes__more-icon" aria-hidden="true">
                  <NotebookIcon />
                </span>
                <span className="notes__more-label">
                  Explore more
                  <ChevronRight />
                </span>
              </span>
            </span>
          </button>
        </div>
      </div>

      <div className="lib-block" key={`book-${subject}`}>
        <SectionHead title="NCERT textbooks" sub="Read, watch, practice, ask" onAll={soon('textbooks')} />
        {/* the card plus quick actions that slide out from behind it on hover / keyboard focus */}
        <div className="book-wrap">
        <button type="button" className="book" tabIndex={tab} onClick={() => onOpen(`Opening ${lib.book.title}…`)}>
          <span className="book__cover">
            <img src={ncertCover} alt="" loading="lazy" />
            <span className="book__subject">{subject}</span>
          </span>
          <span className="book__body">
            <span className="book__title">{lib.book.title}</span>
            <span className="book__stats">
              <span>
                <PlayIcon /> {lib.book.videos} Videos
              </span>
              <span>
                <NoteIcon /> {lib.book.notes} Notes
              </span>
              <span>
                <QuestionIcon /> {lib.book.questions} Ncert Q’s
              </span>
            </span>
          </span>
        </button>
        <div className="book__actions" role="group" aria-label={`${lib.book.title} quick actions`}>
          {(
            [
              { key: 'watch', label: 'Watch videos', Icon: PlayIcon, msg: `Opening ${lib.book.title} videos…` },
              { key: 'read', label: 'Read notes', Icon: NoteIcon, msg: `Opening ${lib.book.title} notes…` },
              { key: 'practice', label: 'Practice Ncert Q’s', Icon: ChartIcon, msg: `Opening ${lib.book.title} practice…` },
            ] as const
          ).map(({ key, label, Icon, msg }, i) => (
            <button
              key={key}
              type="button"
              className={`book__action book__action--${key}`}
              style={{ '--i': i } as React.CSSProperties}
              tabIndex={tab}
              aria-label={label}
              title={label}
              onClick={() => onOpen(msg)}
            >
              <Icon />
            </button>
          ))}
        </div>
        </div>
      </div>
    </div>
  );
}
