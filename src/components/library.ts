/**
 * Placeholder content for the Home subject library (YoShorts, chapter-wise notes,
 * NCERT textbooks). No backend yet; swap for real data later.
 */
import type { Subject } from './doodles';
import { CHAPTERS } from './tutors';

export type Short = { title: string; count: number };
export type NotesSet = { title: string; count: number };
export type Book = { title: string; videos: number; notes: number; questions: number };
export type Library = { shorts: Short[]; notes: NotesSet[]; book: Book };

const shorts = (titles: string[]): Short[] => titles.map((title) => ({ title, count: 3 }));
const notesFrom = (s: Subject, extra: string): NotesSet[] =>
  [...CHAPTERS[s].map((c) => c.title), extra].map((title) => ({ title, count: 56 }));

export const LIBRARY: Record<Subject, Library> = {
  Mathematics: {
    shorts: shorts([
      'Types of Relations',
      'Types of Functions',
      'Composition and Inverse',
      'Types of Matrices',
      'Matrix Operations',
      'Transpose and Symmetric Matrices',
    ]),
    notes: [
      { title: 'Relations and Functions', count: 56 },
      { title: 'Inverse Trigonometric', count: 56 },
      { title: 'Matrices', count: 56 },
      { title: 'Determinants', count: 56 },
      { title: 'Continuity and Differentiability', count: 56 },
    ],
    book: { title: 'Mathematics Part 1', videos: 403, notes: 56, questions: 25 },
  },
  Physics: {
    shorts: shorts([
      "Coulomb's Law",
      'Electric Field Lines',
      'Electric Dipole',
      "Gauss's Law",
      'Equipotential Surfaces',
      'Capacitors in Series',
    ]),
    notes: notesFrom('Physics', 'Electromagnetic Induction'),
    book: { title: 'Physics Part 1', videos: 362, notes: 48, questions: 31 },
  },
  Chemistry: {
    shorts: shorts([
      'Molarity vs Molality',
      "Raoult's Law",
      'Galvanic Cells',
      'Nernst Equation',
      'Order of Reaction',
      'Half-life',
    ]),
    notes: notesFrom('Chemistry', 'Coordination Compounds'),
    book: { title: 'Chemistry Part 1', videos: 318, notes: 44, questions: 28 },
  },
  Biology: {
    shorts: shorts([
      'Pollination Types',
      'Double Fertilisation',
      'Gametogenesis',
      "Mendel's Laws",
      'DNA Replication',
      'Transcription',
    ]),
    notes: notesFrom('Biology', 'Evolution'),
    book: { title: 'Biology', videos: 296, notes: 52, questions: 22 },
  },
  English: {
    shorts: shorts([
      'The Last Lesson: Summary',
      'Lost Spring: Themes',
      'Deep Water: Key Ideas',
      'Poetic Devices',
      'Letter Writing',
      'Notice Format',
    ]),
    notes: notesFrom('English', 'The Rattrap'),
    book: { title: 'Flamingo', videos: 184, notes: 36, questions: 40 },
  },
};
