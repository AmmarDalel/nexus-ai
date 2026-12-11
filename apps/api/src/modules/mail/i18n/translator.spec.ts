import { Logger } from '@nestjs/common';
import { rich } from '../templates/kit/rich-text';
import type { MailKey } from './catalogs';
import { resolveMailLocale } from './locale';
import { translatorFor } from './translator';

describe('translatorFor', () => {
  it('writes each language with its own plural forms', () => {
    const members = (locale: 'fr' | 'en' | 'ar', count: number) =>
      translatorFor(locale).text('invitation.members', { count, sector: 'SaaS' });

    expect(members('fr', 1)).toBe('1 membre · SaaS');
    expect(members('fr', 7)).toBe('7 membres · SaaS');
    expect(members('en', 1)).toBe('1 member · SaaS');
    expect(members('en', 2)).toBe('2 members · SaaS');
    expect(members('ar', 1)).toMatch(/^عضو واحد/);
    expect(members('ar', 2)).toMatch(/^عضوان/);
    expect(members('ar', 3)).toMatch(/^3 أعضاء/);
    expect(members('ar', 11)).toMatch(/^11 عضوًا/);
    expect(members('ar', 100)).toMatch(/^100 عضو /);
  });

  it('keeps the markup of the message and escapes the values last', () => {
    const name = '<img src=x onerror=alert(1)> **bold** [link]({url}) {count, plural, other {x}}';
    const copy = translatorFor('fr').t('passwordChanged.intro', { name });
    const { html, text } = rich(copy);

    expect(html).toContain('&#60;img');
    expect(html).not.toContain('<img');
    expect(html).not.toContain('<b ');
    expect(html).not.toContain('<a ');
    expect(text).toContain(`Bonjour ${name},`);
  });

  it('fails loudly when a value is missing, naming the message and the value', () => {
    expect(() => translatorFor('en').t('passwordChanged.intro')).toThrow(
      /"passwordChanged\.intro" in "en".*name/,
    );
    expect(() => translatorFor('en').text('invitation.members')).toThrow(/count/);
  });

  it('fails loudly on an unknown key', () => {
    expect(() => translatorFor('fr').t('nothing.here' as MailKey)).toThrow(
      'no message "nothing.here" in "fr"',
    );
  });

  it('gives the direction of the language', () => {
    expect(translatorFor('fr').dir).toBe('ltr');
    expect(translatorFor('ar').dir).toBe('rtl');
  });
});

describe('resolveMailLocale', () => {
  let warn: jest.SpyInstance;
  beforeEach(() => {
    warn = jest.spyOn(Logger.prototype, 'warn').mockImplementation(() => undefined);
  });
  afterEach(() => warn.mockRestore());

  it('reads the language of a stored preference', () => {
    expect(resolveMailLocale('en')).toBe('en');
    expect(resolveMailLocale('en-US')).toBe('en');
    expect(resolveMailLocale(' AR ')).toBe('ar');
    expect(resolveMailLocale('fr_CA')).toBe('fr');
    expect(warn).not.toHaveBeenCalled();
  });

  it('falls back to French and logs it', () => {
    expect(resolveMailLocale('de')).toBe('fr');
    expect(resolveMailLocale(null)).toBe('fr');
    expect(warn).toHaveBeenCalledTimes(2);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('"de"'));
  });
});
