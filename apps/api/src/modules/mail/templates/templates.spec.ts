import { MAIL_LOCALES, type MailLocale } from '../i18n';
import { MAIL_TEMPLATES, type MailTemplateKey } from '.';
import { renderSample, SAMPLE_CONTEXT } from './templates.fixture';

const KEYS = Object.keys(MAIL_TEMPLATES) as MailTemplateKey[];
const LOCALES = Object.keys(MAIL_LOCALES) as MailLocale[];
const CASES = KEYS.flatMap((key) => LOCALES.map((locale) => [key, locale] as const));

describe('mail templates', () => {
  it.each(CASES)('%s (%s) renders a complete email with a text part', (key, locale) => {
    const mail = renderSample(key, locale);
    expect(mail.subject).not.toMatch(/[{}]|\*\*/);
    expect(mail.html).toContain(`<html lang="${locale}" dir="${MAIL_LOCALES[locale].dir}"`);
    expect(mail.html).toContain('https://site.test/help');
    expect(mail.html).not.toMatch(/\{\w+\}|\*\*/);
    expect(mail.text.length).toBeGreaterThan(80);
    expect(mail.text).not.toMatch(/<[a-z]|[{}]|\*\*/i);
  });

  // Any change of an email shows up in review as a diff of its HTML and text.
  it.each(CASES)('%s (%s) matches its snapshot', (key, locale) => {
    const { subject, html, text } = renderSample(key, locale);
    expect({ subject, text, html: html.split('\n') }).toMatchSnapshot();
  });

  it('puts every link of the email in its text part', () => {
    const mail = renderSample('accountExists', 'fr');
    expect(mail.text).toContain('https://app.test/sign-in');
    expect(mail.text).toContain('https://app.test/forgot');
  });

  it('keeps the platform code out of the subject and the inbox preview', () => {
    const mail = renderSample('platformSignInCode', 'fr');
    expect(mail.subject).not.toContain('482913');
    const preview = mail.html.slice(mail.html.indexOf('<body'), mail.html.indexOf('<table'));
    expect(preview).not.toContain('482913');
    expect(mail.text).toContain('482 913');
  });

  it('shows when, from where and how many devices a password change signed out', () => {
    const mail = renderSample('passwordChanged', 'fr');
    expect(mail.text).toContain('Appareil: Chrome 131 · Windows');
    expect(mail.text).toContain('Adresse IP: 81.250.•••.12');
    expect(mail.text).toContain('Sessions déconnectées: 3');
    expect(mail.html).not.toContain('81.250.17.12');
  });

  it('skips the signed-out row when no other device was signed in', () => {
    const mail = renderSample('passwordChanged', 'fr', undefined, { signedOutSessions: 0 });
    expect(mail.text).not.toContain('Sessions déconnectées');
  });

  it('names the role and the sector with the words of the apps', () => {
    expect(renderSample('invitation', 'fr').text).toContain('avec le rôle Agent');
    expect(renderSample('invitation', 'fr').text).toContain('7 membres · Formation en ligne');
    expect(renderSample('invitation', 'ar').text).toContain('بدور وكيل');
  });

  it('puts the kind of email in the header and signs every email', () => {
    const mail = renderSample('passwordChanged', 'en');
    const header = mail.html.slice(mail.html.indexOf('class="m-hd"'), mail.html.indexOf('<h1'));
    expect(header).toContain('Security alert');
    expect(mail.text).toContain('See you soon,\nThe Nexus AI team');
  });

  it('repeats single-use links under the signature, in the HTML only', () => {
    const mail = renderSample('resetPassword', 'en');
    expect(mail.html).toContain('Button not working?');
    expect(mail.html.split('https://app.test/reset?token=t').length - 1).toBe(3);
    expect(mail.text.split('https://app.test/reset?token=t').length - 1).toBe(1);
    expect(renderSample('accountExists', 'en').html).not.toContain('Button not working?');
  });

  it('prints the legal address in the footer only when configured', () => {
    const address = 'Nexus AI SAS · 12 rue de la Paix, 75002 Paris';
    const mail = renderSample('verifyEmail', 'fr', undefined, {}, { legalAddress: address });
    expect(mail.html).toContain(address);
    expect(mail.text).toContain(address);
    expect(renderSample('verifyEmail', 'fr').html).not.toContain('rue de la Paix');
    expect(SAMPLE_CONTEXT.legalAddress).toBeUndefined();
  });

  it('writes Arabic right to left, keeping the code and the logo left to right', () => {
    const mail = renderSample('platformSignInCode', 'ar');
    expect(mail.html).toContain('<body dir="rtl"');
    expect(mail.html).toMatch(/<table [^>]*dir="ltr"[^>]*style="margin:8px 0 20px">/);
    expect(mail.html).toContain('align="left" dir="auto" style="padding:13px 18px;');
    // Arabic plural "few" (3 to 10), in Latin digits like the apps (ar-MA).
    expect(mail.text).toContain('10 دقائق');
  });
});
