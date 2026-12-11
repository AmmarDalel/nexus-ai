/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { LANGUAGES, currentLanguage } from '@i18n/index';

/* -------------------------------------------------------------------------- */
/*                                  Helpers                                   */
/* -------------------------------------------------------------------------- */

const locale = () => LANGUAGES[currentLanguage()].locale;

export const formatNumber = (n: number) =>
  new Intl.NumberFormat(locale()).format(n);

export const formatPercent = (ratio: number) =>
  new Intl.NumberFormat(locale(), {
    style: 'percent',
    maximumFractionDigits: 0
  }).format(ratio);

/** Amount in cents → "€99.00". */
export const formatCents = (cents: number, currency = 'EUR') =>
  new Intl.NumberFormat(locale(), { style: 'currency', currency }).format(
    cents / 100
  );

/** AI cost stored in micro-dollars → "$1.23". */
export const formatMicros = (micros: number) =>
  new Intl.NumberFormat(locale(), {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2
  }).format(micros / 1_000_000);

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat(locale(), { dateStyle: 'medium' }).format(
    new Date(iso)
  );

/** Date written out: "3 juin 2024". */
export const formatLongDate = (iso: string) =>
  new Intl.DateTimeFormat(locale(), { dateStyle: 'long' }).format(
    new Date(iso)
  );

export const formatDateTime = (iso: string) =>
  new Intl.DateTimeFormat(locale(), {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(new Date(iso));

export const formatTime = (iso: string) =>
  new Intl.DateTimeFormat(locale(), { timeStyle: 'short' }).format(
    new Date(iso)
  );

/** "5 min ago", "yesterday"… */
export function formatRelative(iso: string) {
  const rtf = new Intl.RelativeTimeFormat(locale(), { numeric: 'auto' });
  const diff = (new Date(iso).getTime() - Date.now()) / 1000;
  const steps: Array<[Intl.RelativeTimeFormatUnit, number]> = [
    ['second', 60],
    ['minute', 60],
    ['hour', 24],
    ['day', 7],
    ['week', 4.35],
    ['month', 12],
    ['year', Infinity]
  ];
  let value = diff;
  for (const [unit, size] of steps) {
    if (Math.abs(value) < size) return rtf.format(Math.round(value), unit);
    value /= size;
  }
  return formatDate(iso);
}

export const formatDuration = (seconds: number) => {
  if (seconds < 60) return `${Math.round(seconds)} s`;
  if (seconds < 3600) return `${Math.round(seconds / 60)} min`;
  return `${(seconds / 3600).toFixed(1)} h`;
};
