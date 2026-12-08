import { config } from 'dotenv';
import { defineConfig, env } from 'prisma/config';

// Prisma 7 ne charge plus le .env tout seul : même fichier que l'application.
config({ path: `.env.${process.env.NODE_ENV ?? 'development'}`, quiet: true });

export default defineConfig({
  schema: 'prisma/schema.prisma',
  // document_chunks porte un index HNSW (pgvector) que Prisma ne sait pas décrire :
  // la table est exclue du diff des migrations, sinon chaque migration voudrait supprimer l'index.
  // Sa structure et son index vivent dans les migrations SQL (init + pgvector_hnsw).
  experimental: { externalTables: true },
  tables: { external: ['public.document_chunks'] },
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seeder/db-seeder.ts',
  },
  datasource: { url: env('DATABASE_URL') },
});
