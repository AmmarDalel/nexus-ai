/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { flushSync } from 'react-dom';

/* -------------------------------------------------------------------------- */
/*                                   Helper                                   */
/* -------------------------------------------------------------------------- */

/** Class on <html> while the theme changes: scopes the reveal animation (see global.css). */
const SWITCHING_CLASS = 'theme-switching';

/**
 * Applies a theme change with a circular reveal growing from `origin` (View Transitions API).
 * Without browser support, or when the user asks for reduced motion, the change is instant.
 * `apply` must update the DOM synchronously: the browser snapshots the page right after it.
 */
export function switchThemeWithReveal(
  apply: () => void,
  origin?: HTMLElement | null
) {
  const root = document.documentElement;
  const reduceMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  if (!document.startViewTransition || reduceMotion) {
    apply();
    return;
  }

  // Circle centered on the button, with a radius that reaches the farthest corner.
  const rect = origin?.getBoundingClientRect();
  const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
  const y = rect ? rect.top + rect.height / 2 : 0;
  const radius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  );
  root.style.setProperty('--theme-x', `${x}px`);
  root.style.setProperty('--theme-y', `${y}px`);
  root.style.setProperty('--theme-r', `${radius}px`);
  root.classList.add(SWITCHING_CLASS);

  const transition = document.startViewTransition(() => flushSync(apply));
  void transition.finished.finally(() =>
    root.classList.remove(SWITCHING_CLASS)
  );
}
