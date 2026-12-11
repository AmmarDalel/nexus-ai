/* -------------------------------------------------------------------------- */
/*                                 Text match                                 */
/* -------------------------------------------------------------------------- */

/** Folds one string for comparison: case and accents ignored (« équipe » matches « EQUIPE »). */
export const foldText = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLocaleLowerCase();

export type TextMatch = { start: number; end: number };

/**
 * Where `query` appears in `text`, ignoring case and accents, as offsets in the ORIGINAL text,
 * so the match can be highlighted as typed by the author. `null` when absent or `query` is blank.
 */
export function findMatch(text: string, query: string): TextMatch | null {
  const needle = foldText(query.trim());
  if (!needle) return null;

  // Folds character by character, remembering where each folded character came from:
  // accents removed, a ligature expanded or a combining mark dropped all shift the offsets.
  let folded = '';
  const origin: number[] = [];
  let offset = 0;
  for (const char of text) {
    const part = foldText(char);
    folded += part;
    for (let i = 0; i < part.length; i++) origin.push(offset);
    offset += char.length;
  }

  const index = folded.indexOf(needle);
  if (index < 0) return null;

  // The match ends where the next folded character starts: a trailing combining accent stays
  // with its letter, and a character made of two code units is never cut in half.
  const after = index + needle.length;
  return {
    start: origin[index],
    end: after < origin.length ? origin[after] : text.length
  };
}
