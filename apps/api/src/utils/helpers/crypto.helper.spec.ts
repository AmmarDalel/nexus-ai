import { maskEmail, randomCode, sha256, slugify } from './crypto.helper';

describe('crypto.helper', () => {
  it('masque une adresse email', () => {
    expect(maskEmail('yasmine@atlas-shop.ma')).toBe('ya•••••@atlas-shop.ma');
  });

  it('génère un code à 6 chiffres', () => {
    expect(randomCode()).toMatch(/^\d{6}$/);
  });

  it('produit un slug lisible', () => {
    expect(slugify('Atlas Shop — Café & Thé')).toBe('atlas-shop-cafe-the');
  });

  it('hache de façon déterministe', () => {
    expect(sha256('a')).toBe(sha256('a'));
  });
});
