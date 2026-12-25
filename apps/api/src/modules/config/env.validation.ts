/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { parseRedisUrl } from 'src/utils/helpers/redis-url.helper';
import { parseTrustProxy } from 'src/utils/helpers/trust-proxy.helper';
import { z } from 'zod';

/* -------------------------------------------------------------------------- */
/*                                 Validation                                 */
/* -------------------------------------------------------------------------- */

// Fail fast: no default secrets, the app refuses to start if a variable is missing.

/** 32 random bytes, base64-encoded (AES-256-GCM). */
const ENCRYPTION_KEY_BYTES = 32;

const decodeKey = (value: string) => Buffer.from(value, 'base64');

/** Placeholder secrets of .env.example: accepted locally, refused in production. */
const isPlaceholderSecret = (value: string) => value.startsWith('change-me');

/**
 * A generated key is random bytes; one that decodes to readable text was typed by hand or copied
 * from an example (such as the one in .env.example).
 */
const isTextualKey = (value: string) => /^[\x20-\x7e]+$/.test(decodeKey(value).toString('latin1'));

const envSchema = z
  .object({
    // Required, no default: a forgotten NODE_ENV must not silently run production in development
    // mode (insecure cookies, public Swagger, placeholder secrets accepted).
    NODE_ENV: z.enum(['development', 'test', 'staging', 'production']),
    PORT: z.coerce.number().default(3000),
    GLOBAL_PREFIX: z.string().default('api'),
    // Proxies allowed to set X-Forwarded-For. Optional locally (loopback), required in production.
    TRUST_PROXY: z
      .string()
      .refine((value) => parseTrustProxy(value) !== null, {
        message: 'must be a hop count or a list of proxy addresses / CIDR ranges',
      })
      .optional(),
    WEB_APP_URL: z.url(),
    ADMIN_APP_URL: z.url(),
    DATABASE_URL: z.url(),
    REDIS_URL: z.string().refine((value) => parseRedisUrl(value) !== null, {
      message: 'must be redis[s]://[[user]:password@]host[:port][/db]',
    }),
    ENCRYPTION_KEY: z.string().refine((value) => decodeKey(value).length === ENCRYPTION_KEY_BYTES, {
      message: `must be ${ENCRYPTION_KEY_BYTES} bytes, base64-encoded`,
    }),
    JWT_ACCESS_SECRET: z.string().min(32, 'at least 32 characters'),
    PLATFORM_JWT_ACCESS_SECRET: z.string().min(32, 'at least 32 characters'),
    MAIL_HOST: z.string(),
    MAIL_PORT: z.coerce.number(),
    MAIL_USER: z.string().optional(),
    MAIL_PASS: z.string().optional(),
    MAIL_FROM: z.string(),
    SITE_URL: z.url({ protocol: /^https?$/ }).default('https://nexus-ai.app'),
    MAIL_LEGAL_ADDRESS: z.string().optional(),
    CLOUDINARY_CLOUD_NAME: z.string().regex(/^[a-z0-9_-]+$/i, 'must be a Cloudinary cloud name'),
    CLOUDINARY_API_KEY: z.string().min(1),
    CLOUDINARY_API_SECRET: z.string().min(1),
    // One root folder per environment (nexus/dev, nexus/prod): they never share files.
    CLOUDINARY_FOLDER: z
      .string()
      .regex(/^[a-z0-9_-]+(\/[a-z0-9_-]+)*$/i, 'must be a folder path such as nexus/prod'),
  })
  .refine((env) => env.JWT_ACCESS_SECRET !== env.PLATFORM_JWT_ACCESS_SECRET, {
    path: ['PLATFORM_JWT_ACCESS_SECRET'],
    message: 'must differ from JWT_ACCESS_SECRET',
  })
  .refine(
    (env) =>
      env.NODE_ENV !== 'production' ||
      ![env.JWT_ACCESS_SECRET, env.PLATFORM_JWT_ACCESS_SECRET].some(isPlaceholderSecret),
    { path: ['JWT_ACCESS_SECRET'], message: 'placeholder secrets are forbidden in production' },
  )
  .refine((env) => env.NODE_ENV !== 'production' || env.TRUST_PROXY !== undefined, {
    path: ['TRUST_PROXY'],
    message: 'required in production: without it every client shares the IP of the proxy',
  })
  .refine((env) => env.NODE_ENV !== 'production' || !isTextualKey(env.ENCRYPTION_KEY), {
    path: ['ENCRYPTION_KEY'],
    message: 'must be randomly generated in production (example or hand-typed key)',
  });

export type Env = z.infer<typeof envSchema>;

export function validateEnv(raw: Record<string, unknown>): Env {
  const parsed = envSchema.safeParse(raw);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((i) => `  - ${i.path.join('.')}: ${i.message}`)
      .join('\n');
    throw new Error(`Invalid environment variables:\n${issues}`);
  }
  return parsed.data;
}
