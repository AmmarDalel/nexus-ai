import { parseRedisUrl } from './redis-url.helper';

describe('parseRedisUrl', () => {
  it('applies the Redis defaults to a bare URL', () => {
    expect(parseRedisUrl('redis://localhost')).toEqual({
      host: 'localhost',
      port: 6379,
      username: undefined,
      password: undefined,
      db: 0,
      tls: undefined,
    });
  });

  it('keeps the database index, the ACL user and the decoded password', () => {
    expect(parseRedisUrl('redis://worker:p%40ss%2Fword@cache:6380/3')).toMatchObject({
      host: 'cache',
      port: 6380,
      username: 'worker',
      password: 'p@ss/word',
      db: 3,
    });
  });

  it('reads a password without a user', () => {
    expect(parseRedisUrl('redis://:secret@cache:6379/1')).toMatchObject({
      username: undefined,
      password: 'secret',
      db: 1,
    });
  });

  it('enables TLS for rediss://', () => {
    expect(parseRedisUrl('rediss://default:secret@redis.example.com:6380')).toMatchObject({
      host: 'redis.example.com',
      tls: {},
    });
  });

  it('strips the brackets of an IPv6 host', () => {
    expect(parseRedisUrl('redis://[::1]:6379')).toMatchObject({ host: '::1' });
  });

  it('refuses other protocols, malformed databases and unsupported parts', () => {
    for (const value of [
      'not a url',
      'http://cache:6379',
      'redis://cache:6379/db',
      'redis://cache:6379/1/2',
      'redis://cache:6379?db=1',
      'redis://user:%E0%A4%A@cache:6379',
    ])
      expect(parseRedisUrl(value)).toBeNull();
  });
});
