/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { config } from 'dotenv';
import { PrismaPg } from '@prisma/adapter-pg';
import { hash } from 'bcryptjs';
import { PrismaClient } from '../../src/generated/prisma/client';

/* -------------------------------------------------------------------------- */
/*                                   Seeder                                   */
/* -------------------------------------------------------------------------- */

config({ path: `.env.${process.env.NODE_ENV ?? 'development'}`, quiet: true });
const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

async function main() {
  const rounds = Number(process.env.AUTH_BCRYPT_ROUNDS ?? 12);
  const adminEmail = process.env.ADMIN_EMAIL ?? 'admin@nexus-ai.app';
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) throw new Error('ADMIN_PASSWORD manquant');
  // Relancer le seed resynchronise le mot de passe des comptes de démo avec le .env.
  const passwordHash = await hash(adminPassword, rounds);

  // Console Nexus AI
  await prisma.platformAdmin.upsert({
    where: { email: adminEmail },
    update: { passwordHash },
    create: {
      email: adminEmail,
      name: 'Équipe Nexus AI',
      passwordHash,
    },
  });
  for (const p of [
    { provider: 'anthropic', defaultModel: 'claude-sonnet-5-5', fallback: 'openai' },
    { provider: 'openai', defaultModel: 'gpt-5', fallback: 'anthropic' },
  ]) {
    await prisma.aIProviderConfig.upsert({
      where: { provider: p.provider },
      update: {},
      create: p,
    });
  }

  // Espace de démonstration
  const owner = await prisma.user.upsert({
    where: { email: 'owner@atlas-shop.ma' },
    update: { passwordHash },
    create: {
      email: 'owner@atlas-shop.ma',
      name: 'Yasmine Benali',
      passwordHash,
      emailVerifiedAt: new Date(),
    },
  });
  const tenant = await prisma.tenant.upsert({
    where: { slug: 'atlas-shop' },
    update: {},
    create: {
      name: 'Atlas Shop',
      slug: 'atlas-shop',
      sector: 'E-commerce',
      plan: 'GROWTH',
      status: 'ACTIVE',
      agentConfig: { create: {} },
      subscription: {
        create: {
          plan: 'GROWTH',
          priceCents: 9900,
          seats: 10,
          currentPeriodEnd: new Date(Date.now() + 30 * 864e5),
        },
      },
    },
  });
  await prisma.membership.upsert({
    where: { tenantId_userId: { tenantId: tenant.id, userId: owner.id } },
    update: {},
    create: { tenantId: tenant.id, userId: owner.id, role: 'OWNER' },
  });
  await prisma.channelConnection.upsert({
    where: {
      channel_externalAccountId: { channel: 'WEB_CHAT', externalAccountId: 'wc_atlas_demo' },
    },
    update: {},
    create: {
      tenantId: tenant.id,
      channel: 'WEB_CHAT',
      externalAccountId: 'wc_atlas_demo',
      displayName: 'Chat du site',
    },
  });

  console.log(
    `Seed terminé : ${adminEmail} (console) et owner@atlas-shop.ma (espace Atlas Shop), même mot de passe.`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
