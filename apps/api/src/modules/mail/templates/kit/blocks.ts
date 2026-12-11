/* -------------------------------------------------------------------------- */
/*                                   Blocks                                   */
/* -------------------------------------------------------------------------- */

// Building blocks of the email body, drawn from the Nexus AI email design. Tables and inline styles
// only: they render the same in Gmail, Outlook (Windows and web), Apple Mail and mobile clients.

import type { TextDirection } from '../../i18n/locale';
import { type Block, type Copy, escapeHtml, rich } from './rich-text';
import { BUTTON_TONE, type ButtonTone, COLOR, FONT, TONE, type Tone } from './tokens';

const TABLE = 'role="presentation" cellpadding="0" cellspacing="0" border="0"';
const text = (size: number, color: string, extra = '') =>
  `font-family:${FONT};font-size:${size}px;color:${color};${extra}`;

/** Body paragraph. */
export const paragraph = (copy: Copy): Block => {
  const content = rich(copy);
  return {
    html: `<p style="margin:0 0 14px;${text(15, COLOR.body, 'line-height:1.65')}">${content.html}</p>`,
    text: content.text,
  };
};

/** Secondary line under an action: validity, "not you?". */
export const note = (copy: Copy): Block => {
  const content = rich(copy);
  return {
    html: `<p style="margin:16px 0 0;${text(13, COLOR.muted, 'line-height:1.6')}">${content.html}</p>`,
    text: content.text,
  };
};

/** Pill at the end of the header: what kind of email this is ("Security alert"). */
export const badge = (label: string, tone: Tone): Block => ({
  html: `<span style="display:inline-block;padding:6px 11px;border-radius:99px;background:${TONE[tone].bg};${text(12, TONE[tone].badge, 'font-weight:600;line-height:1;white-space:nowrap')}">${escapeHtml(label)}</span>`,
  text: `[${label}]`,
});

/** Full-width call to action ("bulletproof": a table cell carries the color for Outlook). */
export const button = (label: string, url: string, tone: ButtonTone = 'brand'): Block => ({
  html: `<table ${TABLE} width="100%" style="margin:28px 0 0"><tr><td align="center" bgcolor="${BUTTON_TONE[tone]}" style="border-radius:12px"><a href="${escapeHtml(url)}" target="_blank" style="display:block;padding:15px 24px;${text(15, '#ffffff', 'font-weight:600;line-height:20px;text-decoration:none;border-radius:12px;text-align:center')}">${escapeHtml(label)}</a></td></tr></table>`,
  text: `${label}: ${url}`,
});

/** One tile per character, in two groups (3 + 3 for a 6-digit code), left to right in every language. */
export const codeTiles = (code: string): Block => {
  const chars = [...code];
  const half = Math.ceil(chars.length / 2);
  const tiles = chars
    .map((char, i) => {
      const gap = i === chars.length - 1 ? 0 : i === half - 1 ? 18 : 8;
      return `<td style="padding-right:${gap}px"><div class="m-tile" style="width:46px;height:56px;border:1px solid ${COLOR.line};border-radius:12px;background:${COLOR.tile};${text(26, COLOR.ink, 'font-weight:600;line-height:56px;text-align:center')}">${escapeHtml(char)}</div></td>`;
    })
    .join('');
  return {
    html: `<table ${TABLE} dir="ltr" style="margin:8px 0 20px"><tr>${tiles}</tr></table>`,
    text: `${code.slice(0, half)} ${code.slice(half)}`,
  };
};

/**
 * Label / value rows in a bordered box (device, date, IP…): labels at the start, values at the end.
 * Each value takes its own direction, so an IP address stays "81.250.•••.12" in an Arabic email.
 */
export const details = (rows: [label: string, value: string][], dir: TextDirection): Block => ({
  html: `<table ${TABLE} width="100%" style="margin:12px 0 18px;border:1px solid ${COLOR.line};border-radius:12px;border-collapse:separate">${rows
    .map(([label, value], i) => {
      const cell = `padding:13px 18px;${i ? `border-top:1px solid ${COLOR.line};` : ''}`;
      return `<tr><td style="${cell}${text(13.5, COLOR.muted, 'white-space:nowrap')}">${escapeHtml(label)}</td><td align="${dir === 'rtl' ? 'left' : 'right'}" dir="auto" style="${cell}${text(13.5, COLOR.ink, 'font-weight:600')}">${escapeHtml(value)}</td></tr>`;
    })
    .join('')}</table>`,
  text: rows.map(([label, value]) => `${label}: ${value}`).join('\n'),
});

/** Tinted box for what needs attention ("not you?"); its bold text and links take the tint. */
export const callout = (copy: Copy, tone: Extract<Tone, 'warning' | 'danger'>): Block => {
  const { bg, border, fg } = TONE[tone];
  const content = rich(copy, { bold: fg, link: fg });
  return {
    html: `<table ${TABLE} width="100%" style="margin:24px 0 0;background:${bg};border:1px solid ${border};border-radius:12px;border-collapse:separate"><tr><td style="padding:14px 18px;${text(13.5, fg, 'line-height:1.6')}">${content.html}</td></tr></table>`,
    text: content.text,
  };
};

/** Workspace identity: initials tile, name and a short line under it. */
export const workspaceCard = (name: string, subtitle: string): Block => {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]!.toUpperCase())
    .join('');
  return {
    html: `<table ${TABLE} width="100%" style="margin:0 0 20px;border:1px solid ${COLOR.line};border-radius:14px;border-collapse:separate"><tr><td style="padding:18px 20px"><table ${TABLE}><tr><td width="44" height="44" align="center" bgcolor="${COLOR.brandBright}" style="border-radius:12px;${text(15, '#ffffff', 'font-weight:700')}">${escapeHtml(initials)}</td><td style="padding:0 14px;font-family:${FONT}"><div style="font-size:16px;font-weight:700;color:${COLOR.ink}">${escapeHtml(name)}</div><div style="font-size:13px;color:${COLOR.muted}">${escapeHtml(subtitle)}</div></td></tr></table></td></tr></table>`,
    text: `${name} · ${subtitle}`,
  };
};

/**
 * The address behind the button, for clients that block it. HTML only: the text part already
 * prints every link next to its label.
 */
export const fallbackLink = (intro: string, url: string): Block => ({
  html: `<table ${TABLE} width="100%" style="margin:28px 0 0"><tr><td style="border-top:1px solid ${COLOR.line};padding-top:20px;${text(12.5, COLOR.muted, 'line-height:1.6')}">${escapeHtml(intro)}<br><a href="${escapeHtml(url)}" target="_blank" dir="ltr" style="color:${COLOR.brand};word-break:break-all">${escapeHtml(url)}</a></td></tr></table>`,
  text: '',
});

/** Sign-off of the team. */
export const signature = (greeting: string, team: string): Block => ({
  html: `<p style="margin:28px 0 0;${text(15, COLOR.body, 'line-height:1.6')}">${escapeHtml(greeting)}<br><b style="color:${COLOR.ink};font-weight:600">${escapeHtml(team)}</b></p>`,
  text: `${greeting}\n${team}`,
});
