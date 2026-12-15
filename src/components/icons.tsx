/**
 * Icon set: Hugeicons (free, stroke-rounded) via @hugeicons/react.
 * The exported names stay stable so components don't care which glyph backs them.
 */
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react';
import {
  Add01Icon,
  ArrowDown01Icon,
  ArrowRight01Icon,
  ArrowUp02Icon,
  GridViewIcon as HugeGridViewIcon,
  HelpSquareIcon,
  Note01Icon,
  ListViewIcon as HugeListViewIcon,
  BookOpen01Icon,
  ChartColumnIcon,
  Cancel01Icon,
  File01Icon,
  Home12Icon,
  Menu01Icon,
  Mic01Icon,
  Mortarboard01Icon,
  Notebook01Icon,
  PlayIcon as HugePlayIcon,
  Tick02Icon,
} from '@hugeicons/core-free-icons';

type P = { className?: string; strokeWidth?: number };

const make = (icon: IconSvgElement, defaultStroke = 1.5) => {
  const Icon = ({ className, strokeWidth = defaultStroke }: P) => (
    <HugeiconsIcon
      icon={icon}
      size={24}
      color="currentColor"
      strokeWidth={strokeWidth}
      className={className}
      aria-hidden
      focusable={false}
    />
  );
  return Icon;
};

/** House with a smile, as in the YoLearn nav. */
export const HomeIcon = make(Home12Icon);
export const BookOpenIcon = make(BookOpen01Icon);
export const TutorIcon = make(Mortarboard01Icon);
export const NotebookIcon = make(Notebook01Icon);
export const PlayIcon = make(HugePlayIcon);
export const ChevronDown = make(ArrowDown01Icon);
export const PlusIcon = make(Add01Icon);
export const MicIcon = make(Mic01Icon);
export const ArrowUpIcon = make(ArrowUp02Icon, 2);
export const CloseIcon = make(Cancel01Icon);
export const FileIcon = make(File01Icon);
export const MenuIcon = make(Menu01Icon);
export const CheckIcon = make(Tick02Icon, 2);
export const ListViewIcon = make(HugeListViewIcon);
export const GridViewIcon = make(HugeGridViewIcon);
export const ChevronRight = make(ArrowRight01Icon);
export const NoteIcon = make(Note01Icon);
export const QuestionIcon = make(HelpSquareIcon);
export const ChartIcon = make(ChartColumnIcon);
