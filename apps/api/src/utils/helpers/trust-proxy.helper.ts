/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { isIP } from 'node:net';

/* -------------------------------------------------------------------------- */
/*                                  Helpers                                   */
/* -------------------------------------------------------------------------- */

/** Express "trust proxy": a hop count, or the addresses of the proxies themselves. */
export type TrustProxySetting = number | string[];

/** Address ranges known to Express (proxy-addr). */
const PRESETS = new Set(['loopback', 'linklocal', 'uniquelocal']);

const isAddressOrRange = (entry: string): boolean => {
  if (PRESETS.has(entry)) return true;
  const [address = '', bits, ...rest] = entry.split('/');
  const version = isIP(address);
  if (!version || rest.length) return false;
  if (bits === undefined) return true;
  const max = version === 4 ? 32 : 128;
  return /^\d+$/.test(bits) && Number(bits) <= max;
};

/**
 * Parses TRUST_PROXY: a hop count ("1") or a comma-separated list of addresses, CIDR ranges and
 * presets ("loopback, 10.0.0.0/8"). Null when invalid. "true" is refused on purpose: trusting every
 * hop lets any client choose its IP through X-Forwarded-For (rate limits, audit trail).
 */
export function parseTrustProxy(value: string): TrustProxySetting | null {
  const trimmed = value.trim();
  if (/^\d+$/.test(trimmed)) return Number(trimmed);
  const entries = trimmed.split(',').map((entry) => entry.trim());
  return entries.every(isAddressOrRange) ? entries : null;
}
