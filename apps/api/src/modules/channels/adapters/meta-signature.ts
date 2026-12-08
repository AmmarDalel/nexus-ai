import { createHmac, timingSafeEqual } from 'node:crypto';
import type { Request } from 'express';

/** Signature X-Hub-Signature-256 de Meta (Instagram, Messenger, WhatsApp). */
export function verifyMetaSignature(req: Request, appSecret: string | undefined): boolean {
  const header = req.headers['x-hub-signature-256'];
  const raw = (req as Request & { rawBody?: Buffer }).rawBody;
  if (!appSecret || typeof header !== 'string' || !raw) return false;
  const expected = `sha256=${createHmac('sha256', appSecret).update(raw).digest('hex')}`;
  const a = Buffer.from(header);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
