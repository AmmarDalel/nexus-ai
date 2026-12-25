import { randomBytes } from 'node:crypto';
import { validateEnv } from './env.validation';

/** Published in .env.example: decodes to readable text. */
const EXAMPLE_ENCRYPTION_KEY = 'MDEyMzQ1Njc4OWFiY2RlZjAxMjM0NTY3ODlhYmNkZWY=';

const validEnv = (overrides: Record<string, unknown> = {}) => ({
  NODE_ENV: 'production',
  WEB_APP_URL: 'https://app.nexus-ai.app',
  ADMIN_APP_URL: 'https://console.nexus-ai.app',
  DATABASE_URL: 'postgresql://nexus:secret@db:5432/nexus',
  REDIS_URL: 'redis://cache:6379',
  TRUST_PROXY: '10.0.0.0/8',
  ENCRYPTION_KEY: randomBytes(32).toString('base64'),
  JWT_ACCESS_SECRET: randomBytes(48).toString('base64url'),
  PLATFORM_JWT_ACCESS_SECRET: randomBytes(48).toString('base64url'),
  MAIL_HOST: 'smtp.example.com',
  MAIL_PORT: '587',
  MAIL_FROM: 'Nexus AI <no-reply@nexus-ai.app>',
  CLOUDINARY_CLOUD_NAME: 'nexus-ai',
  CLOUDINARY_API_KEY: '123456789012345',
  CLOUDINARY_API_SECRET: 'secret',
  CLOUDINARY_FOLDER: 'nexus/prod',
  ...overrides,
});

const refusal = (env: Record<string, unknown>) => () => validateEnv(env);

describe('validateEnv', () => {
  it('accepts a complete production environment', () => {
    expect(validateEnv(validEnv()).NODE_ENV).toBe('production');
  });

  it('requires NODE_ENV instead of falling back to development', () => {
    expect(refusal(validEnv({ NODE_ENV: undefined }))).toThrow(/NODE_ENV/);
  });

  it('requires an encryption key of exactly 32 bytes', () => {
    const shortKey = randomBytes(16).toString('base64');
    expect(refusal(validEnv({ ENCRYPTION_KEY: shortKey }))).toThrow(/ENCRYPTION_KEY: must be 32/);
  });

  it('refuses the example encryption key in production only', () => {
    expect(refusal(validEnv({ ENCRYPTION_KEY: EXAMPLE_ENCRYPTION_KEY }))).toThrow(
      /ENCRYPTION_KEY: must be randomly generated/,
    );
    expect(
      validateEnv(validEnv({ NODE_ENV: 'development', ENCRYPTION_KEY: EXAMPLE_ENCRYPTION_KEY })),
    ).toBeDefined();
  });

  it('refuses placeholder JWT secrets in production', () => {
    const placeholder = 'change-me-workspace-access-secret-min-32-chars';
    expect(refusal(validEnv({ JWT_ACCESS_SECRET: placeholder }))).toThrow(/placeholder secrets/);
  });

  it('refuses a REDIS_URL that is not a Redis connection URL', () => {
    expect(refusal(validEnv({ REDIS_URL: 'http://cache:6379' }))).toThrow(/REDIS_URL/);
    expect(refusal(validEnv({ REDIS_URL: 'redis://cache:6379/db' }))).toThrow(/REDIS_URL/);
    expect(validateEnv(validEnv({ REDIS_URL: 'rediss://default:pw@cache:6380/2' }))).toBeDefined();
  });

  it('requires the trusted proxies in production only', () => {
    expect(refusal(validEnv({ TRUST_PROXY: undefined }))).toThrow(/TRUST_PROXY: required/);
    expect(
      validateEnv(validEnv({ NODE_ENV: 'development', TRUST_PROXY: undefined })),
    ).toBeDefined();
  });

  it('refuses a proxy setting that would trust any client', () => {
    expect(refusal(validEnv({ TRUST_PROXY: 'true' }))).toThrow(/TRUST_PROXY/);
  });

  it('requires a different secret for each realm', () => {
    const secret = randomBytes(48).toString('base64url');
    expect(
      refusal(validEnv({ JWT_ACCESS_SECRET: secret, PLATFORM_JWT_ACCESS_SECRET: secret })),
    ).toThrow(/must differ/);
  });

  it('requires a Cloudinary folder path per environment', () => {
    expect(refusal(validEnv({ CLOUDINARY_FOLDER: undefined }))).toThrow(/CLOUDINARY_FOLDER/);
    for (const folder of ['/nexus', 'nexus/', 'nexus//prod', '../prod']) {
      expect(refusal(validEnv({ CLOUDINARY_FOLDER: folder }))).toThrow(/CLOUDINARY_FOLDER/);
    }
    expect(validateEnv(validEnv({ CLOUDINARY_FOLDER: 'nexus' }))).toBeDefined();
  });
});
