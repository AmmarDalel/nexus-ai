/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { registerDecorator, type ValidationOptions } from 'class-validator';

/* -------------------------------------------------------------------------- */
/*                                 Validator                                  */
/* -------------------------------------------------------------------------- */

// Canonical IANA names known to the runtime: the same list the apps offer (Intl), so a value
// saved here can always be displayed there. Aliases ("Asia/Calcutta") are refused on purpose.
const TIME_ZONES: ReadonlySet<string> = new Set([...Intl.supportedValuesOf('timeZone'), 'UTC']);

export function isTimeZone(value: unknown): value is string {
  return typeof value === 'string' && TIME_ZONES.has(value);
}

export function IsTimeZone(options?: ValidationOptions) {
  return (target: object, propertyName: string) =>
    registerDecorator({
      name: 'isTimeZone',
      target: target.constructor,
      propertyName,
      options: { message: `${propertyName} must be an IANA time zone`, ...options },
      validator: { validate: isTimeZone },
    });
}
