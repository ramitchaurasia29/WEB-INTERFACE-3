import { useCallback, useEffect, useRef, useState } from 'react';
import logo from './assets/logo.png';
import solveIcon from './assets/cards/solve.png';
import youtubeIcon from './assets/cards/youtube.png';
import notesIcon from './assets/cards/notes.png';
import moreIcon from './assets/cards/more.png';
import { Sidebar, type NavId } from './components/Sidebar';
import { FeatureCard } from './components/FeatureCard';
import { Composer } from './components/Composer';
import { StudyBackdrop } from './components/StudyBackdrop';
import { TutorHub } from './components/TutorHub';
import { ContinueSection } from './components/ContinueSection';
import { SubjectLibrary } from './components/SubjectLibrary';
import { MenuIcon } from './components/icons';
import type { Subject } from './components/doodles';

/* Icon footprints: screenshot crop size (2x) / 2 / 16 = rem */
const TOOLS = [
  { title: 'Solve', hint: 'step-by-step help with any problem', icon: solveIcon, w: 109, h: 128 },
  { title: 'Youtube', hint: 'learn from any video', icon: youtubeIcon, w: 153, h: 138 },
  { title: 'Notes', hint: 'turn material into study notes', icon: notesIcon, w: 177, h: 108 },
  { title: 'More', hint: 'all study tools', icon: moreIcon, w: 149, h: 118 },
].map((t) => ({ ...t, w: t.w / 32, h: t.h / 32 }));

export default function App() {
  const [subject, setSubject] = useState<Subject>('Mathematics');
  const [nav, setNav] = useState<NavId>('home');
  const [drawer, setDrawer] = useState(false);
  const [toast, setToast] = useState<{ id: number; msg: string } | null>(null);
  const toastTimer = useRef(0);

  const notify = useCallback((msg: string) => {
    window.clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), msg });
    toastTimer.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  useEffect(() => {
    if (!drawer) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setDrawer(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawer]);

  return (
    <div className="app">
      <StudyBackdrop subject={subject} />

      <header className="topbar" data-avoid>
        <button type="button" className="icon-btn" aria-label="Open menu" aria-expanded={drawer} onClick={() => setDrawer(true)}>
          <MenuIcon />
        </button>
        <img src={logo} alt="YoLearn.AI" className="topbar__logo" width={110} height={22} />
      </header>

      <Sidebar
        active={nav}
        open={drawer}
        onClose={() => setDrawer(false)}
        onNavigate={(id, label) => {
          setNav(id);
          setDrawer(false);
          if (id !== 'home') notify(`${label} is coming to this preview soon.`);
        }}
      />
      <div className={`scrim${drawer ? ' is-open' : ''}`} onClick={() => setDrawer(false)} aria-hidden="true" />

      <main className="main">
        <div className="column" data-avoid>
          <h1 className="headline">What are we learning today?</h1>

          <section className="tools" aria-label="Study tools">
            {TOOLS.map((t, i) => (
              <FeatureCard
                key={t.title}
                index={i}
                title={t.title}
                hint={t.hint}
                icon={t.icon}
                iconW={t.w}
                iconH={t.h}
                onOpen={() => notify(`Opening ${t.title}…`)}
              />
            ))}
          </section>

          <Composer
            subject={subject}
            onSubject={(s) => {
              setSubject(s);
              notify(`Now asking your ${s} tutor.`);
            }}
            onSend={(text, files) => {
              const what = text ? `“${text.length > 48 ? `${text.slice(0, 48)}…` : text}”` : `${files.length} file${files.length > 1 ? 's' : ''}`;
              notify(`Sent ${what} to your ${subject} tutor.`);
            }}
            onNotice={notify}
          />
        </div>

        <TutorHub subject={subject} onSubject={setSubject} onNotice={notify} />

        <ContinueSection onOpen={notify} />

        <SubjectLibrary subject={subject} onSubject={setSubject} onOpen={notify} />
      </main>

      <div className="toast-region" role="status" aria-live="polite">
        <div className="toast-zone" data-avoid aria-hidden="true" />
        {toast && (
          <div key={toast.id} className="toast">
            {toast.msg}
          </div>
        )}
      </div>
    </div>
  );
}
