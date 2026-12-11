import { Prisma } from 'src/generated/prisma/client';
import { ERRORS } from 'src/utils/constants/errors.constant';
import { prismaErrorDefinition } from './prisma.helper';

const prismaError = (code: string) =>
  new Prisma.PrismaClientKnownRequestError('Database error', { code, clientVersion: 'test' });

describe('prismaErrorDefinition', () => {
  it.each([
    ['P2002', ERRORS.nest.conflict],
    ['P2003', ERRORS.nest.conflict],
    ['P2025', ERRORS.nest.resourceNotFound],
    ['P2000', ERRORS.nest.validation],
  ])('maps %s to an API error instead of a 500', (code, expected) => {
    expect(prismaErrorDefinition(prismaError(code))).toBe(expected);
  });

  it('leaves the other errors to the generic 500', () => {
    expect(prismaErrorDefinition(prismaError('P1001'))).toBeNull();
    expect(prismaErrorDefinition(new Error('boom'))).toBeNull();
  });
});
