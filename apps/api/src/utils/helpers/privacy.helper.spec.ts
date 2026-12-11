import { maskEmail } from './privacy.helper';

describe('maskEmail', () => {
  it('keeps the first and last characters of the local part and the domain', () => {
    expect(maskEmail('ines@academie-lumen.fr')).toBe('i•••s@academie-lumen.fr');
  });

  it('never reveals a short local part in full', () => {
    expect(maskEmail('jo@lumen.fr')).toBe('j•••@lumen.fr');
    expect(maskEmail('j@lumen.fr')).toBe('j•••@lumen.fr');
  });

  it('hides anything that is not an address', () => {
    expect(maskEmail('not-an-email')).toBe('•••');
    expect(maskEmail('@lumen.fr')).toBe('•••');
  });
});
