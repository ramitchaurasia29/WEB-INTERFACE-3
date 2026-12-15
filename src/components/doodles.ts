/**
 * Hand-drawn study doodles for the ambient backdrop.
 * Line doodles are drawn on stroke by stroke (pathLength=1 + dashoffset);
 * formulas are written in Kalam (revealed left to right) with an underline that draws.
 * In formula text, `_n` marks a subscript.
 */
export type Subject = 'Mathematics' | 'Physics' | 'Chemistry' | 'Biology' | 'English';

export type Shape =
  | { el: 'path'; d: string }
  | { el: 'circle'; cx: number; cy: number; r: number }
  | { el: 'ellipse'; cx: number; cy: number; rx: number; ry: number; rotate?: number };

export type Doodle = {
  id: string;
  /** viewBox width / height */
  w: number;
  h: number;
  /** rendered width in rem at 1440 */
  size: number;
  subjects: Subject[];
  shapes?: Shape[];
  /** formula text, written by hand */
  text?: string;
  /** small hand labels placed inside the drawing */
  labels?: { x: number; y: number; t: string; s?: number }[];
};

const p = (d: string): Shape => ({ el: 'path', d });

const rulerTicks = Array.from({ length: 13 }, (_, i) => {
  const x = 14 + i * 10;
  const len = i % 5 === 0 ? 12 : i % 2 === 0 ? 8 : 6;
  return `M${x} 10 V${10 + len}`;
}).join(' ');

export const DOODLES: Doodle[] = [
  {
    id: 'pencil',
    w: 140, h: 40, size: 7.5,
    subjects: ['Mathematics', 'English', 'Biology', 'Physics', 'Chemistry'],
    shapes: [
      p('M22 12 H112 V28 H22'),
      p('M22 12 L5 20 L22 28'),
      p('M11 17 L5 20 L11 23'),
      p('M26 20 H108'),
      p('M112 12 V28 M119 12 V28'),
      p('M119 12 H128 Q134 12 134 18 V22 Q134 28 128 28 H119'),
    ],
  },
  {
    id: 'book',
    w: 120, h: 90, size: 7,
    subjects: ['English', 'Biology', 'Mathematics', 'Physics', 'Chemistry'],
    shapes: [
      p('M60 22 C46 13 26 12 10 17 V76 C26 71 46 72 60 80'),
      p('M60 22 C74 13 94 12 110 17 V76 C94 71 74 72 60 80'),
      p('M60 22 V80'),
      p('M20 31 C30 28 41 28 51 31 M20 42 C30 39 41 39 51 42 M20 53 C30 50 38 50 46 52'),
      p('M69 31 C79 28 90 28 100 31 M69 42 C79 39 90 39 100 42 M69 53 C77 51 85 50 93 52'),
    ],
  },
  {
    id: 'atom',
    w: 120, h: 120, size: 6.5,
    subjects: ['Physics', 'Chemistry'],
    shapes: [
      { el: 'ellipse', cx: 60, cy: 60, rx: 50, ry: 17 },
      { el: 'ellipse', cx: 60, cy: 60, rx: 50, ry: 17, rotate: 60 },
      { el: 'ellipse', cx: 60, cy: 60, rx: 50, ry: 17, rotate: 120 },
      { el: 'circle', cx: 60, cy: 60, r: 5 },
    ],
  },
  {
    id: 'ruler',
    w: 150, h: 40, size: 8,
    subjects: ['Mathematics', 'Physics'],
    shapes: [p('M6 10 H146 V32 H6 Z'), p(rulerTicks)],
  },
  {
    id: 'sine',
    w: 140, h: 100, size: 8,
    subjects: ['Mathematics', 'Physics'],
    shapes: [
      p('M8 52 H132 M126 47 L132 52 L126 57'),
      p('M20 92 V8 M15 14 L20 8 L25 14'),
      p('M20 52 C29 20 39 20 48 52 S67 84 76 52 S95 20 104 52 S118 76 126 62'),
    ],
    labels: [{ x: 120, y: 74, t: 'x', s: 13 }, { x: 28, y: 16, t: 'y', s: 13 }],
  },
  {
    id: 'triangle',
    w: 120, h: 100, size: 6.75,
    subjects: ['Mathematics'],
    shapes: [
      p('M16 86 H106 L16 18 Z'),
      p('M16 74 H28 V86'),
      p('M86 86 C86 81 84 77 81 73'),
    ],
    labels: [
      { x: 55, y: 99, t: 'b', s: 14 },
      { x: 2, y: 56, t: 'a', s: 14 },
      { x: 64, y: 46, t: 'c', s: 14 },
      { x: 70, y: 81, t: 'θ', s: 12 },
    ],
  },
  {
    id: 'flask',
    w: 90, h: 120, size: 5.5,
    subjects: ['Chemistry', 'Biology'],
    shapes: [
      p('M36 12 V46 L11 100 Q8 108 17 108 H73 Q82 108 79 100 L54 46 V12'),
      p('M30 12 H60'),
      p('M20 84 C30 79 38 89 47 84 S63 79 71 84'),
      { el: 'circle', cx: 40, cy: 96, r: 3 },
      { el: 'circle', cx: 52, cy: 92, r: 2 },
      { el: 'circle', cx: 46, cy: 70, r: 2.5 },
    ],
  },
  {
    id: 'bulb',
    w: 90, h: 120, size: 5.25,
    subjects: ['Physics', 'Mathematics', 'English'],
    shapes: [
      p('M45 18 C27 18 16 32 16 47 C16 60 25 66 31 76 V86 H59 V76 C65 66 74 60 74 47 C74 32 63 18 45 18 Z'),
      p('M33 95 H57 M36 103 H54'),
      p('M38 76 L41 56 L45 63 L49 56 L52 76'),
      p('M45 2 V9 M12 12 L17 17 M78 12 L73 17 M2 47 H8 M82 47 H88'),
    ],
  },
  {
    id: 'compass',
    w: 100, h: 120, size: 5.75,
    subjects: ['Mathematics'],
    shapes: [
      { el: 'circle', cx: 50, cy: 16, r: 6 },
      p('M50 4 V10'),
      p('M46 21 L22 100 M54 21 L76 92'),
      p('M76 92 L80 104 L72 96'),
      p('M14 108 C32 116 64 116 88 104'),
    ],
  },
  {
    id: 'cap',
    w: 130, h: 90, size: 7,
    subjects: ['English', 'Mathematics', 'Biology', 'Physics', 'Chemistry'],
    shapes: [
      p('M65 12 L120 32 L65 52 L10 32 Z'),
      p('M34 42 V62 C34 74 96 74 96 62 V42'),
      p('M65 32 L112 36 V60'),
      p('M108 60 H116 L114 72 H110 Z'),
    ],
  },
  {
    id: 'note',
    w: 100, h: 100, size: 5.25,
    subjects: ['English', 'Biology', 'Mathematics'],
    shapes: [
      p('M10 10 H90 V70 L70 90 H10 Z'),
      p('M90 70 H70 V90'),
      p('M22 30 H76 M22 44 H72 M22 58 H58'),
      p('M24 74 L30 80 L42 68'),
    ],
  },
  {
    id: 'globe',
    w: 110, h: 120, size: 5.75,
    subjects: ['English', 'Biology', 'Physics'],
    shapes: [
      { el: 'circle', cx: 55, cy: 52, r: 38 },
      { el: 'ellipse', cx: 55, cy: 52, rx: 15, ry: 38 },
      p('M19 40 H91 M19 64 H91'),
      p('M14 68 C24 98 86 98 96 68'),
      p('M55 92 V108 M36 110 H74'),
    ],
  },
  {
    id: 'dna',
    w: 80, h: 130, size: 4.75,
    subjects: ['Biology', 'Chemistry'],
    shapes: [
      p('M20 6 C20 34 60 38 60 65 S20 96 20 124'),
      p('M60 6 C60 34 20 38 20 65 S60 96 60 124'),
      p('M26 20 H54 M32 32 H48 M32 98 H48 M26 110 H54 M24 78 H56 M24 52 H56'),
    ],
  },
  {
    id: 'leaf',
    w: 110, h: 110, size: 5.5,
    subjects: ['Biology'],
    shapes: [
      p('M18 92 C14 46 46 14 96 14 C96 62 66 94 18 92 Z'),
      p('M18 92 C42 68 62 46 84 26'),
      p('M40 70 L36 52 M52 58 L50 40 M64 46 L64 30 M44 66 L62 68 M56 54 L74 54'),
    ],
  },
  {
    id: 'star',
    w: 60, h: 60, size: 3,
    subjects: ['Mathematics', 'English', 'Biology', 'Physics', 'Chemistry'],
    shapes: [p('M30 4 L37 22 L56 23 L41 35 L46 54 L30 43 L14 54 L19 35 L4 23 L23 22 Z')],
  },
  {
    id: 'calc',
    w: 90, h: 120, size: 4.75,
    subjects: ['Mathematics', 'Physics'],
    shapes: [
      p('M14 8 H76 Q82 8 82 14 V106 Q82 112 76 112 H14 Q8 112 8 106 V14 Q8 8 14 8 Z'),
      p('M18 18 H72 V40 H18 Z'),
      p('M20 54 H32 V64 H20 Z M39 54 H51 V64 H39 Z M58 54 H70 V64 H58 Z'),
      p('M20 74 H32 V84 H20 Z M39 74 H51 V84 H39 Z M58 74 H70 V104 H58 Z'),
      p('M20 94 H32 V104 H20 Z M39 94 H51 V104 H39 Z'),
    ],
  },

  /* handwritten formulas */
  { id: 'pyth', w: 0, h: 0, size: 1.6, subjects: ['Mathematics'], text: 'a² + b² = c²' },
  { id: 'integral', w: 0, h: 0, size: 1.6, subjects: ['Mathematics'], text: '∫ 2x dx = x² + C' },
  { id: 'pi', w: 0, h: 0, size: 1.9, subjects: ['Mathematics'], text: 'π ≈ 3.14' },
  { id: 'quad', w: 0, h: 0, size: 1.4, subjects: ['Mathematics'], text: 'x = (−b ± √Δ) / 2a' },
  { id: 'trig', w: 0, h: 0, size: 1.4, subjects: ['Mathematics', 'Physics'], text: 'sin²θ + cos²θ = 1' },
  { id: 'emc', w: 0, h: 0, size: 1.8, subjects: ['Physics'], text: 'E = mc²' },
  { id: 'newton', w: 0, h: 0, size: 1.7, subjects: ['Physics'], text: 'F = ma' },
  { id: 'water', w: 0, h: 0, size: 1.8, subjects: ['Chemistry', 'Biology'], text: 'H_2O' },
  { id: 'photo', w: 0, h: 0, size: 1.3, subjects: ['Biology', 'Chemistry'], text: '6CO_2 + 6H_2O → C_6H_12O_6' },
  { id: 'nacl', w: 0, h: 0, size: 1.6, subjects: ['Chemistry'], text: 'Na + Cl → NaCl' },
  { id: 'abc', w: 0, h: 0, size: 1.9, subjects: ['English'], text: 'A b c' },
  { id: 'verb', w: 0, h: 0, size: 1.4, subjects: ['English'], text: 'noun · verb · adjective' },
  { id: 'deriv', w: 0, h: 0, size: 1.6, subjects: ['Mathematics', 'Physics'], text: 'dy/dx = 2x' },
];
