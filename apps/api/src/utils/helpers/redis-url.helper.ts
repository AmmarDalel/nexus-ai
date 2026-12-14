/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { RedisOptions } from 'ioredis';

/* -------------------------------------------------------------------------- */
/*                                  Helpers                                   */
/* -------------------------------------------------------------------------- */

/** Connection fields carried by REDIS_URL, shared by every client (cache, rate limits, BullMQ). */
export type RedisConnection = Pick<
  RedisOptions,
  'host' | 'port' | 'username' | 'password' | 'db' | 'tls'
>;

const DEFAULT_PORT = 6379;

/** Userinfo stays percent-encoded in a WHATWG URL; malformed escapes make the URL unusable. */
const decodeCredential = (value: string): string | undefined | null => {
  if (!value) return undefined;
  try {
    return decodeURIComponent(value);
  } catch {
    return null;
  }
};

/**
 * Parses REDIS_URL (`redis[s]://[[user]:password@]host[:port][/db]`) into ioredis options. Null when
 * invalid. Every client builds its connection from here, so that none of them silently drops the
 * database index (tests isolated on another database) or TLS (`rediss://`, managed Redis).
 */
export function parseRedisUrl(value: string): RedisConnection | null {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (url.protocol !== 'redis:' && url.protocol !== 'rediss:') return null;

  // IPv6 hosts keep their brackets in URL.hostname; sockets expect the bare address.
  const host = url.hostname.replace(/^\[(.*)\]$/, '$1');
  const path = url.pathname.replace(/^\/$/, '');
  if (!host || (path && !/^\/\d+$/.test(path)) || url.search || url.hash) return null;

  const username = decodeCredential(url.username);
  const password = decodeCredential(url.password);
  if (username === null || password === null) return null;

  return {
    host,
    port: url.port ? Number(url.port) : DEFAULT_PORT,
    username,
    password,
    db: path ? Number(path.slice(1)) : 0,
    // Node sets the SNI from the host name, which managed Redis services require.
    tls: url.protocol === 'rediss:' ? {} : undefined,
  };
}
