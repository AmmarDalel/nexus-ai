/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { isStrongPassword, PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from '@nexus/shared';
import { registerDecorator, type ValidationOptions } from 'class-validator';

/* -------------------------------------------------------------------------- */
/*                                 Validator                                  */
/* -------------------------------------------------------------------------- */

/** Shared password policy (same rules as the sign-up form). */
export function MeetsPasswordPolicy(options?: ValidationOptions) {
  return (target: object, propertyName: string) =>
    registerDecorator({
      name: 'meetsPasswordPolicy',
      target: target.constructor,
      propertyName,
      options: {
        message: `${propertyName} must be ${PASSWORD_MIN_LENGTH}-${PASSWORD_MAX_LENGTH} characters with an uppercase letter, a digit and a symbol`,
        ...options,
      },
      validator: {
        validate: (value: unknown) => typeof value === 'string' && isStrongPassword(value),
      },
    });
}
