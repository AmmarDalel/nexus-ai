import { findMatch } from '@shared/helpers/text-match.helper';

/** `text` with the part matching `query` emphasized (case and accents ignored). */
export function HighlightedText({
  text,
  query
}: {
  text: string;
  query: string;
}) {
  const match = findMatch(text, query);
  if (!match) return text;

  return (
    <>
      {text.slice(0, match.start)}
      <mark className="bg-transparent font-semibold text-primary">
        {text.slice(match.start, match.end)}
      </mark>
      {text.slice(match.end)}
    </>
  );
}
