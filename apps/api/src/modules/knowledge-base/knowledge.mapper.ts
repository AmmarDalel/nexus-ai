/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { KnowledgeDocument } from 'src/utils/types';
import type { KnowledgeDocumentDto } from './dto/responses/knowledge.dto';

/* -------------------------------------------------------------------------- */
/*                                  Mappers                                   */
/* -------------------------------------------------------------------------- */

export const mapDocumentToDto = (d: KnowledgeDocument): KnowledgeDocumentDto => ({
  id: d.id,
  title: d.title,
  sourceType: d.sourceType,
  sourceUrl: d.sourceUrl,
  status: d.status,
  error: d.error,
  chunkCount: d.chunkCount,
  createdAt: d.createdAt.toISOString(),
});

/** Découpe un texte en passages d'environ `size` caractères, avec recouvrement, en respectant les paragraphes. */
export function chunkText(text: string, size = 1000, overlap = 150): string[] {
  const clean = text
    .replace(/\r/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  const chunks: string[] = [];
  let start = 0;
  while (start < clean.length) {
    let end = Math.min(start + size, clean.length);
    if (end < clean.length) {
      const cut = clean.lastIndexOf('\n', end);
      if (cut > start + size / 2) end = cut;
    }
    chunks.push(clean.slice(start, end).trim());
    if (end >= clean.length) break;
    start = end - overlap;
  }
  return chunks.filter(Boolean);
}

/** Texte lisible d'une page HTML (sans scripts, styles ni balises). */
export function htmlToText(html: string): string {
  return html
    .replace(/<(script|style|noscript)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<\/(p|div|li|h[1-6]|br|tr)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/[ \t]+/g, ' ')
    .trim();
}

export const toVectorLiteral = (v: number[]) => `[${v.join(',')}]`;
