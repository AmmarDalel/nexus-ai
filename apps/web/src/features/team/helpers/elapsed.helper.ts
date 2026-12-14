/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { TFunction } from 'i18next';
import { formatDate } from '@shared/helpers/format.helper';

/* -------------------------------------------------------------------------- */
/*                                   Elapsed                                  */
/* -------------------------------------------------------------------------- */

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
/** Beyond this, a date says more than a count of days. */
const MAX_DAYS = 30;

export type Elapsed =
  | { unit: 'now' | 'yesterday' }
  | { unit: 'minutes' | 'hours' | 'days'; count: number }
  | { unit: 'date'; date: string };

/** Time since `iso`, in the unit a person would say: now, 2 min, 1 h, yesterday, 12 days, a date. */
export function elapsedSince(iso: string, now = Date.now()): Elapsed {
  const diff = Math.max(0, now - new Date(iso).getTime());
  if (diff < MINUTE) return { unit: 'now' };
  if (diff < HOUR) return { unit: 'minutes', count: Math.floor(diff / MINUTE) };
  if (diff < DAY) return { unit: 'hours', count: Math.floor(diff / HOUR) };
  const days = Math.floor(diff / DAY);
  if (days === 1) return { unit: 'yesterday' };
  if (days < MAX_DAYS) return { unit: 'days', count: days };
  return { unit: 'date', date: formatDate(iso) };
}

/**
 * Compact time for lists: "Il y a 2 min", "Hier", "Il y a 12 j".
 * `inline` gives the form used inside a sentence ("Invité hier", "Vu il y a 12 j").
 */
export function formatElapsed(
  t: TFunction,
  iso: string,
  inline = false
): string {
  const elapsed = elapsedSince(iso);
  return t(`team.time.${inline ? 'inline' : 'standalone'}.${elapsed.unit}`, {
    count: 'count' in elapsed ? elapsed.count : undefined,
    date: 'date' in elapsed ? elapsed.date : undefined
  });
}
