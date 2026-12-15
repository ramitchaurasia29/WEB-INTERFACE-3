import { useState } from 'react';
import logo from '../assets/logo.png';
import { BookOpenIcon, ChevronDown, CloseIcon, HomeIcon, NotebookIcon, PlayIcon, TutorIcon } from './icons';

type NavId = 'home' | 'tutor' | 'books' | 'shorts';

type Props = {
  active: NavId;
  onNavigate: (id: NavId, label: string) => void;
  open: boolean;
  onClose: () => void;
};

export function Sidebar({ active, onNavigate, open, onClose }: Props) {
  const [learnOpen, setLearnOpen] = useState(true);

  const item = (id: NavId, label: string, Icon: typeof HomeIcon, sub = false) => (
    <li>
      <a
        href={`#${id}`}
        className={`nav__item${sub ? ' nav__item--sub' : ''}${active === id ? ' is-active' : ''}`}
        aria-current={active === id ? 'page' : undefined}
        title={label}
        onClick={(e) => {
          e.preventDefault();
          onNavigate(id, label);
        }}
      >
        <Icon className="nav__icon" />
        <span className="nav__label">{label}</span>
      </a>
    </li>
  );

  return (
    <aside className={`sidebar${open ? ' is-open' : ''}`} data-avoid aria-label="Main">
      <div className="sidebar__head">
        <a href="#home" className="sidebar__logo" aria-label="YoLearn.AI home" onClick={(e) => { e.preventDefault(); onNavigate('home', 'Home'); }}>
          <img src={logo} alt="YoLearn.AI" width={120} height={24} />
        </a>
        <button type="button" className="icon-btn sidebar__close" onClick={onClose} aria-label="Close menu">
          <CloseIcon />
        </button>
      </div>

      <nav>
        <ul className="nav">
          {item('home', 'Home', HomeIcon)}
          <li>
            <button
              type="button"
              className="nav__item nav__group"
              aria-expanded={learnOpen}
              aria-controls="nav-learn"
              title="Learn"
              onClick={() => setLearnOpen((v) => !v)}
            >
              <BookOpenIcon className="nav__icon" />
              <span className="nav__label">Learn</span>
              <ChevronDown className="nav__chev" />
            </button>
            <div className={`nav__collapse${learnOpen ? ' is-open' : ''}`} id="nav-learn">
              <ul className="nav nav--sub">
                {item('tutor', 'AI Tutor', TutorIcon, true)}
                {item('books', 'AI Books', NotebookIcon, true)}
              </ul>
            </div>
          </li>
          {item('shorts', 'YoShorts', PlayIcon)}
        </ul>
      </nav>
    </aside>
  );
}

export type { NavId };
