/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Prisma } from 'src/generated/prisma/client';
import { ERRORS, type ErrorDefinition } from 'src/utils/constants/errors.constant';

/* -------------------------------------------------------------------------- */
/*                                  Helpers                                   */
/* -------------------------------------------------------------------------- */

const isKnownPrismaError = (e: unknown): e is Prisma.PrismaClientKnownRequestError =>
  e instanceof Prisma.PrismaClientKnownRequestError;

export const isUniqueConstraintError = (e: unknown): e is Prisma.PrismaClientKnownRequestError =>
  isKnownPrismaError(e) && e.code === 'P2002';

/**
 * API error for a Prisma error that no service handled: a request the database refuses is a
 * client-side case, never a 500. Null for anything else (connection lost, timeout…).
 */
export function prismaErrorDefinition(e: unknown): ErrorDefinition | null {
  if (!isKnownPrismaError(e)) return null;
  switch (e.code) {
    case 'P2002': // Unique constraint
    case 'P2003': // Foreign key constraint
      return ERRORS.nest.conflict;
    case 'P2025': // Record required by the operation not found
      return ERRORS.nest.resourceNotFound;
    case 'P2000': // Value too long for the column
      return ERRORS.nest.validation;
    default:
      return null;
  }
}
