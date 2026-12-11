/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client';
import { seedPlatformAdmin } from './seeds/platform-admin.seed';

/* -------------------------------------------------------------------------- */
/*                                    Seed                                    */
/* -------------------------------------------------------------------------- */

/**
 * Data the platform needs before anyone can sign in: `pnpm db:seed` (prisma db seed).
 * Idempotent, so it can run after every deployment. The environment is the one prisma.config.ts
 * loads (.env.<NODE_ENV>).
 */
async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error('DATABASE_URL is not set');

  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
  const log = (line: string) => process.stdout.write(`${line}\n`);
  try {
    await seedPlatformAdmin(db, log);
  } finally {
    await db.$disconnect();
  }
}

main().catch((error: unknown) => {
  process.stderr.write(`Seed failed: ${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(1);
});
