/** Elements the backdrop must keep clear of (doodles and notes are placed outside them). */
export const AVOID_SELECTOR = '[data-avoid]';

/** Pointer activity over any of these belongs to the UI, not the backdrop. */
export const UI_SELECTOR = '[data-avoid], button, a, input, textarea, select, label, [role="listbox"], .scrim';

export function rootPx() {
  return parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
}
