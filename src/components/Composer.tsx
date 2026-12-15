import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import avatar from '../assets/avatar-math.png';
import type { Subject } from './doodles';
import { ArrowUpIcon, CheckIcon, ChevronDown, CloseIcon, FileIcon, MicIcon, PlusIcon } from './icons';

export const SUBJECTS: Subject[] = ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'English'];

type Props = {
  subject: Subject;
  onSubject: (s: Subject) => void;
  onSend: (text: string, files: File[]) => void;
  onNotice: (msg: string) => void;
};

// minimal typing for the Web Speech API
type Recognition = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onend: (() => void) | null;
  onerror: ((e: { error: string }) => void) | null;
};

function getRecognition(): Recognition | null {
  const w = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
  const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  return Ctor ? new Ctor() : null;
}

export function Composer({ subject, onSubject, onSend, onNotice }: Props) {
  const [text, setText] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(SUBJECTS.indexOf(subject));
  const [listening, setListening] = useState(false);
  const taRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const recRef = useRef<Recognition | null>(null);
  const baseTextRef = useRef('');
  const listId = useId();

  const hasContent = text.trim().length > 0 || files.length > 0;

  // auto-grow the textarea
  useLayoutEffect(() => {
    const ta = taRef.current;
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = `${Math.min(ta.scrollHeight, 240)}px`;
  }, [text]);

  // close the subject menu on outside click
  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!listRef.current?.contains(t) && !triggerRef.current?.contains(t)) setMenuOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    listRef.current?.focus();
    return () => document.removeEventListener('pointerdown', onDown);
  }, [menuOpen]);

  useEffect(() => () => recRef.current?.stop(), []);

  const choose = (i: number) => {
    onSubject(SUBJECTS[i]);
    setMenuOpen(false);
    triggerRef.current?.focus();
  };

  const onListKey = (e: KeyboardEvent<HTMLUListElement>) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActiveIdx((i) => (i + 1) % SUBJECTS.length); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActiveIdx((i) => (i - 1 + SUBJECTS.length) % SUBJECTS.length); }
    else if (e.key === 'Home') { e.preventDefault(); setActiveIdx(0); }
    else if (e.key === 'End') { e.preventDefault(); setActiveIdx(SUBJECTS.length - 1); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(activeIdx); }
    else if (e.key === 'Escape' || e.key === 'Tab') { setMenuOpen(false); if (e.key === 'Escape') triggerRef.current?.focus(); }
  };

  const send = () => {
    if (!hasContent) return;
    recRef.current?.stop();
    onSend(text.trim(), files);
    setText('');
    setFiles([]);
    taRef.current?.focus();
  };

  const toggleMic = () => {
    if (listening) {
      recRef.current?.stop();
      return;
    }
    const rec = getRecognition();
    if (!rec) {
      onNotice('Voice input isn’t available in this browser. Try Chrome or Edge.');
      return;
    }
    rec.lang = 'en-IN';
    rec.interimResults = true;
    rec.continuous = true;
    baseTextRef.current = text ? `${text.trimEnd()} ` : '';
    rec.onresult = (e) => {
      let heard = '';
      for (let i = 0; i < e.results.length; i++) heard += e.results[i][0].transcript;
      setText(baseTextRef.current + heard);
    };
    rec.onerror = (e) => {
      if (e.error === 'not-allowed') onNotice('Microphone access was blocked. Allow it in the address bar to speak your question.');
    };
    rec.onend = () => {
      setListening(false);
      recRef.current = null;
    };
    recRef.current = rec;
    try {
      rec.start();
      setListening(true);
    } catch {
      onNotice('Couldn’t start the microphone. Please try again.');
    }
  };

  const addFiles = (list: FileList | null) => {
    if (!list?.length) return;
    setFiles((prev) => {
      const next = [...prev];
      for (const f of Array.from(list)) {
        if (!next.some((x) => x.name === f.name && x.size === f.size)) next.push(f);
      }
      return next.slice(0, 5);
    });
  };

  return (
    <form
      className={`composer${listening ? ' is-listening' : ''}`}
      data-avoid
      onSubmit={(e) => {
        e.preventDefault();
        send();
      }}
    >
      <div className="composer__head">
        <button
          ref={triggerRef}
          type="button"
          className="subject"
          aria-haspopup="listbox"
          aria-expanded={menuOpen}
          aria-controls={listId}
          onClick={() => {
            setActiveIdx(SUBJECTS.indexOf(subject));
            setMenuOpen((v) => !v);
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
              e.preventDefault();
              setActiveIdx(SUBJECTS.indexOf(subject));
              setMenuOpen(true);
            }
          }}
        >
          <img className="subject__avatar" src={avatar} alt="" width={28} height={28} />
          <span className="subject__name">{subject}</span>
          <ChevronDown className="subject__chev" />
        </button>

        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          tabIndex={-1}
          aria-label="Choose a subject tutor"
          aria-activedescendant={menuOpen ? `${listId}-${activeIdx}` : undefined}
          className={`menu${menuOpen ? ' is-open' : ''}`}
          onKeyDown={onListKey}
        >
          {SUBJECTS.map((s, i) => (
            <li
              key={s}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={s === subject}
              className={`menu__opt${i === activeIdx ? ' is-active' : ''}`}
              onPointerEnter={() => setActiveIdx(i)}
              onClick={() => choose(i)}
            >
              <span>{s}</span>
              {s === subject && <CheckIcon className="menu__check" />}
            </li>
          ))}
        </ul>
      </div>

      {files.length > 0 && (
        <ul className="chips" aria-label="Attached files">
          {files.map((f, i) => (
            <li key={`${f.name}-${f.size}`} className="chip">
              <FileIcon className="chip__icon" />
              <span className="chip__name">{f.name}</span>
              <button
                type="button"
                className="chip__x"
                aria-label={`Remove ${f.name}`}
                onClick={() => setFiles((prev) => prev.filter((_, j) => j !== i))}
              >
                <CloseIcon />
              </button>
            </li>
          ))}
        </ul>
      )}

      <label className="sr-only" htmlFor="ask">
        Ask your {subject} tutor anything
      </label>
      <textarea
        id="ask"
        ref={taRef}
        className="composer__input"
        rows={2}
        placeholder={listening ? 'Listening… ask your question out loud' : 'Ask anything'}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            send();
          }
        }}
        onPaste={(e) => {
          if (e.clipboardData.files.length) addFiles(e.clipboardData.files);
        }}
      />

      <div className="composer__foot">
        <button type="button" className="icon-btn" aria-label="Attach a photo or file" onClick={() => fileRef.current?.click()}>
          <PlusIcon />
        </button>
        <input
          ref={fileRef}
          type="file"
          hidden
          multiple
          accept="image/*,.pdf,.doc,.docx,.txt"
          onChange={(e) => {
            addFiles(e.target.files);
            e.target.value = '';
          }}
        />

        <div className="composer__actions">
          <button
            type="button"
            className={`icon-btn mic${listening ? ' is-on' : ''}`}
            aria-label={listening ? 'Stop voice input' : 'Ask with your voice'}
            aria-pressed={listening}
            onClick={toggleMic}
          >
            <MicIcon />
          </button>
          <button
            type="submit"
            className={`send${hasContent ? ' is-ready' : ''}`}
            aria-label="Send question"
            disabled={!hasContent}
            tabIndex={hasContent ? 0 : -1}
          >
            <ArrowUpIcon />
          </button>
        </div>
      </div>
    </form>
  );
}
