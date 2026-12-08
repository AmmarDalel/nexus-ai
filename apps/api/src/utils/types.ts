import type { Prisma } from 'src/generated/prisma/client';

export { Prisma } from 'src/generated/prisma/client';
/** Types des modèles (Tenant, User, Conversation…) générés par Prisma. */
export type * from 'src/generated/prisma/client';

/** Client reçu par les méthodes privées exécutées dans un $transaction(async (tx) => …). */
export type PrismaTransactionClient = Prisma.TransactionClient;
