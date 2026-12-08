/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { z } from 'zod';

/* -------------------------------------------------------------------------- */
/*                                   Config                                   */
/* -------------------------------------------------------------------------- */

const schema = z.object({
  VITE_ENV: z
    .enum(['local', 'development', 'staging', 'production'])
    .default('local'),
  VITE_API_BASE_URL: z.string().default('/api'),
  VITE_CRYPTO_JS_SECRET: z.string().min(16),
  VITE_SENTRY_DSN: z.string().optional().default('')
});

const parsed = schema.safeParse(import.meta.env);

if (!parsed.success) {
  throw new Error(
    `❌ Invalid environment variables: ${JSON.stringify(parsed.error.format(), null, 2)}`
  );
}

export const env = {
  api: {
    baseUrl: parsed.data.VITE_API_BASE_URL
  },
  cryptoJs: {
    secret: parsed.data.VITE_CRYPTO_JS_SECRET
  },
  sentry: {
    dsn: parsed.data.VITE_SENTRY_DSN
  },
  isLocal: import.meta.env.DEV,
  isDevelop: parsed.data.VITE_ENV === 'development',
  isStaging: parsed.data.VITE_ENV === 'staging',
  isProduction: parsed.data.VITE_ENV === 'production',
  environment: parsed.data.VITE_ENV
} as const;
