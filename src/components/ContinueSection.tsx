import type { Subject } from './doodles';
import { ChevronRight } from './icons';

type Resume = {
  subject: Subject;
  title: string;
  videos: number;
  quizzes: number;
  pyqs: number;
  /** 0–1 */
  progress: number;
};

/* sample content until there is real learning history to resume */
const RESUME: Resume[] = [
  { subject: 'Physics', title: 'Electric Field and Charges', videos: 48, quizzes: 8, pyqs: 12, progress: 0.35 },
];

export function ContinueSection({ onOpen }: { onOpen: (msg: string) => void }) {
  return (
    <section className="continue" data-avoid aria-labelledby="continue-title">
      <header className="continue__head">
        <h2 id="continue-title" className="tutor-hub__title">
          Continue
        </h2>
        <span className="badge-sample">Sample</span>
      </header>

      <div className="continue__grid">
        {RESUME.map((r) => (
          <button key={r.title} type="button" className="resume" onClick={() => onOpen(`Resuming ${r.title}…`)}>
            <span className="resume__subject">{r.subject}</span>
            <span className="resume__title">{r.title}</span>
            <span className="resume__meta">
              {r.videos} Videos <span aria-hidden="true">•</span> {r.quizzes} Quiz <span aria-hidden="true">•</span>{' '}
              {r.pyqs} PYQs
            </span>
            <span className="resume__bar" aria-label={`${Math.round(r.progress * 100)}% complete`}>
              <span className="resume__fill" style={{ width: `${r.progress * 100}%` }} />
            </span>
            <ChevronRight className="resume__chev" />
          </button>
        ))}
      </div>
    </section>
  );
}
