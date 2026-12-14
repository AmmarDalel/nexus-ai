/* -------------------------------------------------------------------------- */
/*                                  Document                                  */
/* -------------------------------------------------------------------------- */

import type { MailLocale } from '../../i18n/locale';
import { translatorFor } from '../../i18n/translator';
import { badge, fallbackLink, signature } from './blocks';
import { type Block, escapeHtml } from './rich-text';
import { COLOR, FONT, type Tone } from './tokens';

/** What every email needs from the configuration, whatever its content. */
export interface MailContext {
  /** Public site (help, legal pages), without trailing slash. */
  siteUrl: string;
  /** Legal name and postal address of the sender, printed in the footer when set. */
  legalAddress?: string;
}

export interface RenderedMail {
  subject: string;
  html: string;
  /** Plain-text part: read by clients without HTML, and weighed by spam filters. */
  text: string;
}

export interface MailContent {
  locale: MailLocale;
  subject: string;
  /** Inbox preview line, shown next to the subject. */
  preheader: string;
  /** Kind of email, shown at the end of the header. */
  badge?: { label: string; tone: Tone };
  title: string;
  body: Block[];
  /** Address of the main button, repeated as text under the signature for clients that block it. */
  fallbackUrl?: string;
  /** Why the recipient gets this email, printed in the footer. */
  reason: string;
}

const TABLE = 'role="presentation" cellpadding="0" cellspacing="0" border="0"';
const spacer = (width: number) =>
  `<td width="${width}" style="width:${width}px;font-size:0;line-height:0">&nbsp;</td>`;

interface LogoStyle {
  tile: number;
  gap: number;
  /** Corner radius of the three square tiles, then of the rounder fourth one. */
  radius: readonly [number, number];
  colors: readonly [dark: string, light: string];
  /** Style and content of the wordmark cell. */
  word: string;
}

const LOGO_STYLE = {
  header: {
    tile: 12,
    gap: 3,
    radius: [4, 6],
    colors: [COLOR.brand, COLOR.brandBright],
    word: `font-size:17px;color:${COLOR.ink}">Nexus <span style="color:${COLOR.brand}">AI</span>`,
  },
  footer: {
    tile: 8,
    gap: 2,
    radius: [3, 4],
    colors: [COLOR.footerMark, COLOR.footerMarkSoft],
    word: `font-size:13px;color:${COLOR.footer}">Nexus AI`,
  },
} as const satisfies Record<string, LogoStyle>;

/**
 * Brand mark (four tiles) and wordmark, in tables: no image to block or to download. Always laid
 * out left to right: a logo does not flip with the language.
 */
function logo({ tile, gap, radius, colors, word }: LogoStyle): string {
  const [dark, light] = colors;
  const [square, round] = radius;
  const cell = (color: string, r: number) =>
    `<td width="${tile}" height="${tile}" bgcolor="${color}" style="width:${tile}px;height:${tile}px;border-radius:${r}px;font-size:0;line-height:0">&nbsp;</td>`;
  const mark = `<table ${TABLE}><tr>${cell(dark, square)}${spacer(gap)}${cell(light, square)}</tr><tr><td colspan="3" height="${gap}" style="height:${gap}px;font-size:0;line-height:0">&nbsp;</td></tr><tr>${cell(light, square)}${spacer(gap)}${cell(dark, round)}</tr></table>`;
  return `<table ${TABLE} dir="ltr"><tr><td valign="middle">${mark}</td><td valign="middle" style="padding-left:10px;font-family:${FONT};font-weight:600;line-height:1;letter-spacing:-.2px;${word}</td></tr></table>`;
}

const HEADER_LOGO = logo(LOGO_STYLE.header);
const FOOTER_LOGO = logo(LOGO_STYLE.footer);

/** Keeps the body text out of the inbox preview once the preheader is shown. */
const PREVIEW_FILLER = '&#847;&zwnj;&nbsp;'.repeat(60);

const MOBILE_CSS =
  '@media (max-width:600px){.m-card{padding:28px 22px 32px!important}.m-hd{padding:20px 22px!important}.m-h1{font-size:22px!important}.m-tile{width:38px!important;height:48px!important;line-height:48px!important;font-size:22px!important}}';

/**
 * Wraps a body in the Nexus AI email: a white card (brand bar, header with the logo and the kind
 * of email, content, signature) and a footer. Light scheme only (as designed): clients that force
 * a dark mode still get readable contrast from the tokens.
 * The direction is set on the wrapper tables too: Gmail drops the attributes of <html> and <body>.
 */
export function renderMail(context: MailContext, content: MailContent): RenderedMail {
  const { locale, title, reason } = content;
  const { text: t, dir } = translatorFor(locale);
  const end = dir === 'rtl' ? 'left' : 'right';
  // Negative tracking breaks the joined letters of Arabic.
  const tracking = dir === 'rtl' ? '0' : '-.4px';

  const links = [
    [t('common.footer.help'), '/help'],
    [t('common.footer.privacy'), '/legal/privacy'],
    [t('common.footer.security'), '/security'],
  ] as const;
  const footerLinks = links
    .map(
      ([label, path]) =>
        `<a href="${escapeHtml(context.siteUrl + path)}" target="_blank" style="color:${COLOR.footerLink};text-decoration:none;font-weight:500">${escapeHtml(label)}</a>`,
    )
    .join('&nbsp;&nbsp;·&nbsp;&nbsp;');

  const pill = content.badge ? badge(content.badge.label, content.badge.tone) : null;
  const signOff = signature(t('common.signature.greeting'), t('common.signature.team'));
  const fallback = content.fallbackUrl
    ? fallbackLink(t('common.fallbackLink'), content.fallbackUrl)
    : null;
  const blocks = [...content.body, signOff, ...(fallback ? [fallback] : [])];

  const html = `<!DOCTYPE html><html lang="${locale}" dir="${dir}" xmlns="http://www.w3.org/1999/xhtml"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="x-apple-disable-message-reformatting"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>${escapeHtml(title)}</title><!--[if mso]><style>*{font-family:Arial,sans-serif!important}</style><![endif]--><style>${MOBILE_CSS}</style></head>
<body dir="${dir}" style="margin:0;padding:0;background:${COLOR.page};-webkit-text-size-adjust:100%">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all">${escapeHtml(content.preheader)}${PREVIEW_FILLER}</div>
<table ${TABLE} dir="${dir}" width="100%" style="background:${COLOR.page}"><tr><td align="center" style="padding:40px 16px">
<table ${TABLE} dir="${dir}" width="100%" style="max-width:540px">
<tr><td style="background:${COLOR.card};border:1px solid ${COLOR.line};border-radius:16px;overflow:hidden">
<table ${TABLE} width="100%"><tr><td height="4" bgcolor="${COLOR.brand}" style="height:4px;font-size:0;line-height:0;background:linear-gradient(to ${end},${COLOR.brand},${COLOR.brandBright})">&nbsp;</td></tr></table>
<table ${TABLE} width="100%"><tr><td class="m-hd" style="padding:24px 40px;border-bottom:1px solid ${COLOR.line}"><table ${TABLE} width="100%"><tr><td valign="middle">${HEADER_LOGO}</td>${pill ? `<td align="${end}" valign="middle">${pill.html}</td>` : ''}</tr></table></td></tr></table>
<table ${TABLE} width="100%"><tr><td class="m-card" style="padding:36px 40px 40px">
<h1 class="m-h1" style="margin:0 0 14px;font-family:${FONT};font-size:24px;line-height:1.3;font-weight:600;color:${COLOR.ink};letter-spacing:${tracking}">${escapeHtml(title)}</h1>
${blocks.map((block) => block.html).join('\n')}
</td></tr></table>
</td></tr>
<tr><td align="center" style="padding:32px 24px 0">${FOOTER_LOGO}</td></tr>
<tr><td align="center" style="padding:14px 24px 0;font-family:${FONT};font-size:12px;line-height:1.75;color:${COLOR.footer}">${escapeHtml(reason)}<br>${footerLinks}${context.legalAddress ? `<br>${escapeHtml(context.legalAddress)}` : ''}</td></tr>
</table></td></tr></table></body></html>`;

  const text = [
    pill?.text,
    title,
    ...blocks.map((block) => block.text),
    '—',
    reason,
    `${links[0][0]}: ${context.siteUrl}${links[0][1]}`,
    context.legalAddress,
  ]
    .filter(Boolean)
    .join('\n\n');

  return { subject: content.subject, html, text };
}
