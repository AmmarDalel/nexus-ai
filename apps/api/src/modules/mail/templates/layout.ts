/* -------------------------------------------------------------------------- */
/*                             Layout des emails                              */
/* -------------------------------------------------------------------------- */

// Tables et styles en ligne : compatible Gmail, Outlook et Apple Mail. Aligné sur la maquette (Emails).
export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export const paragraph = (html: string) =>
  `<p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#334155">${html}</p>`;
export const small = (html: string) =>
  `<p style="margin:16px 0 0;font-size:12.5px;line-height:1.6;color:#64748b">${html}</p>`;
export const button = (label: string, url: string) =>
  `<a href="${esc(url)}" style="display:inline-block;padding:13px 22px;border-radius:10px;background:#0f766e;color:#fff;font-weight:600;text-decoration:none">${esc(label)}</a>`;
export const codeBlock = (code: string) =>
  `<div style="margin:8px 0 20px;padding:16px;border-radius:12px;background:#f0f8f6;text-align:center;font:600 30px/1 ui-monospace,monospace;letter-spacing:10px;color:#0b1f1c">${esc(code)}</div>`;

export function layout(title: string, body: string): string {
  return `<!doctype html><html lang="fr"><body style="margin:0;background:#f4f6f8;font-family:Segoe UI,Helvetica,Arial,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;border-radius:16px;border:1px solid #e3eae8">
<tr><td style="padding:28px 32px 8px;font-weight:700;font-size:16px;color:#0f766e">Nexus AI</td></tr>
<tr><td style="padding:8px 32px 32px"><h1 style="margin:0 0 16px;font-size:22px;color:#0b1f1c">${esc(title)}</h1>${body}</td></tr>
</table><p style="font-size:12px;color:#94a3b8">Nexus AI · Support client omnicanal propulsé par l’IA</p></td></tr></table></body></html>`;
}

export interface RenderedMail {
  subject: string;
  html: string;
}
