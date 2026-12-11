/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { isSafeDisplayName } from '@nexus/shared';
import { registerDecorator, type ValidationOptions } from 'class-validator';

/* -------------------------------------------------------------------------- */
/*                                 Validator                                  */
/* -------------------------------------------------------------------------- */

/** Names repeated in our emails: no link, address, markup or control character (shared rule). */
export function IsDisplayName(options?: ValidationOptions) {
  return (target: object, propertyName: string) =>
    registerDecorator({
      name: 'isDisplayName',
      target: target.constructor,
      propertyName,
      options: {
        message: `${propertyName} must not contain a link, an email address or special characters`,
        ...options,
      },
      validator: {
        validate: (value: unknown) => typeof value === 'string' && isSafeDisplayName(value),
      },
    });
}
