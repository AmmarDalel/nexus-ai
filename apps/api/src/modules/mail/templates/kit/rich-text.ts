/* -------------------------------------------------------------------------- */
/*                                  Rich text                                 */
/* -------------------------------------------------------------------------- */

import { COLOR } from './tokens';

/** HTML and plain-text renderings of the same content: every email is sent with both. */
export interface Block {
  html: string;
  text: string;
}

export type RichValues = Record<string, string | number>;

/** A message in its language (from the translator), with the values still to insert. */
export interface Copy {
  source: string;
  values: RichValues;
}

export const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

const PLACEHOLDER = /\{(\w+)\}/g;
const BOLD = /\*\*(.+?)\*\*/g;
const LINK = /\[(.+?)\]\((\{\w+\})\)/g;

function valueOf(values: RichValues, key: string): string {
  const value = values[key];
  if (value === undefined) throw new Error(`Email copy: missing value "${key}"`);
  return String(value);
}

export interface RichColors {
  bold?: string;
  link?: string;
}

/**
 * Turns a message into HTML and text. The message may use **bold**, [label]({urlKey}) and line
 * breaks; `{key}` placeholders are filled last and escaped, so a user-provided value (a name, a
 * workspace) can never add markup or a link. `colors` adapts bold text and links to a tinted
 * background.
 */
export function rich({ source, values }: Copy, colors: RichColors = {}): Block {
  const { bold = COLOR.ink, link = COLOR.brand } = colors;
  const html = escapeHtml(source)
    .replace(BOLD, `<b style="color:${bold};font-weight:600">$1</b>`)
    .replace(
      LINK,
      `<a href="$2" target="_blank" style="color:${link};font-weight:600;text-decoration:underline">$1</a>`,
    )
    .replace(PLACEHOLDER, (_, key: string) => escapeHtml(valueOf(values, key)))
    .replace(/\n/g, '<br>');

  const text = source
    .replace(BOLD, '$1')
    .replace(LINK, '$1 ($2)')
    .replace(PLACEHOLDER, (_, key: string) => valueOf(values, key));

  return { html, text };
}

/** A message with its placeholders filled, as plain text (subjects, titles, preheaders). */
export const plain = (content: Copy) => rich(content).text;
