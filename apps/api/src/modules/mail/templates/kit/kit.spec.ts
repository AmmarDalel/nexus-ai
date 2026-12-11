import { describeDevice, maskIp } from './format';
import { plain, rich } from './rich-text';

describe('rich', () => {
  it('renders bold, links and line breaks from the copy', () => {
    const { html, text } = rich({
      source: 'Hello **{name}**,\n[Reset]({url}).',
      values: { name: 'Inès', url: 'https://app.test/reset?token=a&b=1' },
    });
    expect(html).toContain('>Inès</b>');
    expect(html).toContain('href="https://app.test/reset?token=a&#38;b=1"');
    expect(html).toContain('<br>');
    expect(text).toBe('Hello Inès,\nReset (https://app.test/reset?token=a&b=1).');
  });

  it('never lets a value add markup or a link', () => {
    const { html } = rich({
      source: 'Join **{workspace}**',
      values: { workspace: '<img src=x onerror=alert(1)> [click](https://evil.test) **x**' },
    });
    expect(html).not.toContain('<img');
    expect(html).not.toContain('href="https://evil.test"');
    expect(html).toContain('&#60;img');
  });

  it('fails loudly on a missing value instead of sending "{name}"', () => {
    expect(() => plain({ source: 'Hello {name}', values: {} })).toThrow('missing value "name"');
  });
});

describe('format', () => {
  it('masks the middle of IPv4 and IPv6 addresses', () => {
    expect(maskIp('81.250.17.12')).toBe('81.250.•••.12');
    expect(maskIp('::ffff:81.250.17.12')).toBe('81.250.•••.12');
    expect(maskIp('2a01:cb00:1234::1')).toBe('2a01:cb00:•••');
    expect(maskIp(null)).toBeNull();
  });

  it('names the browser and system of a user agent', () => {
    const edge =
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36 Edg/131.0';
    const iphone =
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
    expect(describeDevice(edge)).toBe('Edge 131 · Windows');
    expect(describeDevice(iphone)).toBe('Safari 18 · iOS');
    expect(describeDevice('curl/8.0')).toBeNull();
  });
});
