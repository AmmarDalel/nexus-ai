import { parseTrustProxy } from './trust-proxy.helper';

describe('parseTrustProxy', () => {
  it('reads a hop count', () => {
    expect(parseTrustProxy('1')).toBe(1);
  });

  it('reads addresses, CIDR ranges and presets', () => {
    expect(parseTrustProxy('loopback, 10.0.0.0/8, fd00::/8, 172.16.0.4')).toEqual([
      'loopback',
      '10.0.0.0/8',
      'fd00::/8',
      '172.16.0.4',
    ]);
  });

  it('refuses settings that would trust any client, and malformed entries', () => {
    for (const value of ['true', '*', '', 'loopback,', '10.0.0.0/33', '10.0.0/8', 'proxy.local'])
      expect(parseTrustProxy(value)).toBeNull();
  });
});
