/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { isStrongPassword } from '@nexus/shared';
import { z } from 'zod';
import type { PrismaClient } from '../../src/generated/prisma/client';
import { hashPassword } from '../../src/utils/helpers/password.helper';

/* -------------------------------------------------------------------------- */
/*                                    Seed                                    */
/* -------------------------------------------------------------------------- */

const PLATFORM_ADMIN_ENV = z.object({
  PLATFORM_ADMIN_EMAIL: z.string().trim().toLowerCase().pipe(z.email()),
  PLATFORM_ADMIN_NAME: z.string().trim().min(2).max(100),
  PLATFORM_ADMIN_PASSWORD: z
    .string()
    .refine(isStrongPassword, 'must meet the password policy (8+ chars, uppercase, digit, symbol)'),
});

/**
 * First Nexus AI team account: the admin console has no sign-up. Read from PLATFORM_ADMIN_EMAIL,
 * PLATFORM_ADMIN_NAME and PLATFORM_ADMIN_PASSWORD; skipped when none is set.
 *
 * Creates the account only: an existing one is left untouched, so running the seed again never
 * resets a password that was changed since.
 */
export async function seedPlatformAdmin(db: PrismaClient, log: (line: string) => void) {
  const keys = Object.keys(PLATFORM_ADMIN_ENV.shape);
  if (keys.every((key) => !process.env[key])) {
    log('Platform admin: skipped (PLATFORM_ADMIN_* not set)');
    return;
  }

  const parsed = PLATFORM_ADMIN_ENV.safeParse(process.env);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `${i.path.join('.')} ${i.message}`);
    throw new Error(`Platform admin: invalid environment\n  - ${issues.join('\n  - ')}`);
  }
  const { PLATFORM_ADMIN_EMAIL: email, PLATFORM_ADMIN_NAME: name } = parsed.data;

  const existing = await db.platformAdmin.findUnique({ where: { email }, select: { id: true } });
  if (existing) {
    log(`Platform admin: ${email} already exists, unchanged`);
    return;
  }

  await db.platformAdmin.create({
    data: { email, name, passwordHash: await hashPassword(parsed.data.PLATFORM_ADMIN_PASSWORD) },
  });
  log(`Platform admin: ${email} created`);
}
