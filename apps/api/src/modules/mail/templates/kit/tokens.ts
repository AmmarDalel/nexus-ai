/* -------------------------------------------------------------------------- */
/*                               Design tokens                                */
/* -------------------------------------------------------------------------- */

// Values of the Nexus AI email design. Emails only take inline styles: every block reads its
// colors and fonts from here, never from literals of its own.

// Noto Sans Arabic and Tahoma cover Arabic where the system fonts before them do not.
export const FONT =
  "Poppins,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Noto Sans Arabic',Tahoma,Helvetica,Arial,sans-serif";

export const COLOR = {
  page: '#f1f5f4',
  card: '#ffffff',
  line: '#e3eae8',
  tile: '#f5f8f7',
  ink: '#0b1f1c',
  body: '#3f4b48',
  muted: '#6b7a77',
  footer: '#8a9693',
  footerLink: '#5f6f6b',
  /** The two greys of the small logo in the footer. */
  footerMark: '#9aa7a4',
  footerMarkSoft: '#c3ccca',
  brand: '#0f766e',
  brandBright: '#14b8a6',
} as const;

/**
 * Colors of a tone: `bg`, `border` and `fg` for the callouts, `badge` for the text of the badge
 * in the header (brighter: it is short and bold).
 */
export const TONE = {
  brand: { bg: '#e6f6f3', border: '#bfe6df', fg: '#0f766e', badge: '#0f766e' },
  info: { bg: '#eff6ff', border: '#cfe0fb', fg: '#1d4ed8', badge: '#1d4ed8' },
  warning: { bg: '#fff7e6', border: '#f3dfb5', fg: '#7a4b00', badge: '#b45309' },
  danger: { bg: '#fff1f2', border: '#fbd0d5', fg: '#9f1239', badge: '#be123c' },
} as const;
export type Tone = keyof typeof TONE;

/** Background of the call-to-action buttons. */
export const BUTTON_TONE = { brand: COLOR.brand, danger: '#be123c' } as const;
export type ButtonTone = keyof typeof BUTTON_TONE;
