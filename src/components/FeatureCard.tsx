import type { CSSProperties } from 'react';

type Props = {
  title: string;
  hint: string;
  icon: string;
  /** icon footprint in rem (crop size / 2 / 16) */
  iconW: number;
  iconH: number;
  index: number;
  onOpen: () => void;
};

export function FeatureCard({ title, hint, icon, iconW, iconH, index, onOpen }: Props) {
  return (
    <button
      type="button"
      className="tool"
      onClick={onOpen}
      aria-label={`${title}: ${hint}`}
      style={{ '--n': index } as CSSProperties}
    >
      <span className="tool__surface">
        <span className="tool__title">{title}</span>
        <img
          className="tool__icon"
          src={icon}
          alt=""
          draggable={false}
          style={{ width: `${iconW}rem`, height: `${iconH}rem` }}
        />
      </span>
    </button>
  );
}
