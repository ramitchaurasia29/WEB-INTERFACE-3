/**
 * Placeholder tutor and chapter data for the Home "AI Tutor" section.
 * No backend is wired up yet; swap this for real data (and real tutor photos) later.
 */
/* faces cropped from the supplied AI Tutor reference screen */
import mathAvatar from '../assets/avatar-math-lg.png';
import physicsAvatar from '../assets/avatar-physics.png';
import chemistryAvatar from '../assets/avatar-chemistry.png';
import biologyAvatar from '../assets/avatar-biology.png';
import englishAvatar from '../assets/avatar-english.png';
import type { Subject } from './doodles';

export type Tutor = {
  subject: Subject;
  name: string;
  /** portrait; tutors without one get a tinted initials avatar */
  avatar?: string;
  /** avatar tint for the initials fallback */
  tint: string;
};

export type Chapter = {
  title: string;
  topicsDone: number;
  topicsTotal: number;
  lead: 'Starts with' | 'Current' | 'Up next';
  leadTopic: string;
  quizPending?: boolean;
};

export const TUTORS: Tutor[] = [
  { subject: 'Mathematics', name: 'Rohan Iyer', avatar: mathAvatar, tint: '#cdeeee' },
  { subject: 'Physics', name: 'Ananya Rao', avatar: physicsAvatar, tint: '#dfe4f6' },
  { subject: 'Chemistry', name: 'Vikram Mehta', avatar: chemistryAvatar, tint: '#f3e3d3' },
  { subject: 'Biology', name: 'Meera Nair', avatar: biologyAvatar, tint: '#dcefdc' },
  { subject: 'English', name: 'Sunita Kapoor', avatar: englishAvatar, tint: '#f3dde3' },
];

export const tutorFor = (s: Subject) => TUTORS.find((t) => t.subject === s) ?? TUTORS[0];

export const initials = (name: string) =>
  name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

export const CHAPTERS: Record<Subject, Chapter[]> = {
  Mathematics: [
    { title: 'Relations and Functions', topicsDone: 0, topicsTotal: 9, lead: 'Starts with', leadTopic: 'Types of Relations' },
    { title: 'Inverse Trigonometric Functions', topicsDone: 0, topicsTotal: 9, lead: 'Starts with', leadTopic: 'Introduction and key ideas' },
    { title: 'Matrices', topicsDone: 5, topicsTotal: 9, lead: 'Current', leadTopic: 'Types of Matrices', quizPending: true },
    { title: 'Determinants', topicsDone: 5, topicsTotal: 9, lead: 'Up next', leadTopic: 'Introduction and key ideas' },
  ],
  Physics: [
    { title: 'Electric Charges and Fields', topicsDone: 7, topicsTotal: 9, lead: 'Up next', leadTopic: "Gauss's Law" },
    { title: 'Electrostatic Potential', topicsDone: 3, topicsTotal: 8, lead: 'Current', leadTopic: 'Equipotential Surfaces', quizPending: true },
    { title: 'Current Electricity', topicsDone: 0, topicsTotal: 10, lead: 'Starts with', leadTopic: 'Drift Velocity' },
    { title: 'Moving Charges and Magnetism', topicsDone: 0, topicsTotal: 9, lead: 'Starts with', leadTopic: 'Magnetic Force' },
  ],
  Chemistry: [
    { title: 'Solutions', topicsDone: 9, topicsTotal: 9, lead: 'Up next', leadTopic: 'Chapter review' },
    { title: 'Electrochemistry', topicsDone: 4, topicsTotal: 8, lead: 'Current', leadTopic: 'Nernst Equation' },
    { title: 'Chemical Kinetics', topicsDone: 2, topicsTotal: 7, lead: 'Current', leadTopic: 'Rate Laws', quizPending: true },
    { title: 'The d- and f-Block Elements', topicsDone: 0, topicsTotal: 8, lead: 'Starts with', leadTopic: 'Electronic Configuration' },
  ],
  Biology: [
    { title: 'Sexual Reproduction in Flowering Plants', topicsDone: 6, topicsTotal: 9, lead: 'Up next', leadTopic: 'Double Fertilisation' },
    { title: 'Human Reproduction', topicsDone: 2, topicsTotal: 8, lead: 'Current', leadTopic: 'Gametogenesis' },
    { title: 'Principles of Inheritance', topicsDone: 0, topicsTotal: 10, lead: 'Starts with', leadTopic: "Mendel's Laws" },
    { title: 'Molecular Basis of Inheritance', topicsDone: 0, topicsTotal: 11, lead: 'Starts with', leadTopic: 'Structure of DNA' },
  ],
  English: [
    { title: 'The Last Lesson', topicsDone: 6, topicsTotal: 6, lead: 'Up next', leadTopic: 'Chapter review', quizPending: true },
    { title: 'Lost Spring', topicsDone: 3, topicsTotal: 6, lead: 'Current', leadTopic: 'Themes and characters' },
    { title: 'Deep Water', topicsDone: 0, topicsTotal: 5, lead: 'Starts with', leadTopic: 'Reading the text' },
    { title: 'My Mother at Sixty-six', topicsDone: 0, topicsTotal: 4, lead: 'Starts with', leadTopic: 'Poem and imagery' },
  ],
};
