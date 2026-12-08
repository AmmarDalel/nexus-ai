import { chunkText, htmlToText } from './knowledge.mapper';

describe('knowledge.mapper', () => {
  it('découpe un long texte avec recouvrement', () => {
    const text = 'a'.repeat(2500);
    const chunks = chunkText(text, 1000, 100);
    expect(chunks.length).toBe(3);
    expect(chunks.every((c) => c.length <= 1000)).toBe(true);
  });

  it('extrait le texte d’une page', () => {
    expect(htmlToText('<h1>FAQ</h1><script>x()</script><p>Livraison 48&nbsp;h</p>')).toContain(
      'Livraison 48 h',
    );
  });
});
