/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Transform } from 'class-transformer';
import { ValidateIf } from 'class-validator';

/* -------------------------------------------------------------------------- */
/*                                 Decorators                                 */
/* -------------------------------------------------------------------------- */

/**
 * Partial update of a required field: it may be left out, but null is validated (and refused).
 * @IsOptional() would let null through and clear a column that must keep a value.
 */
export const OmittableField = () => ValidateIf((_object, value: unknown) => value !== undefined);

/** Optional text cleared by an empty string: "" and null both mean "no value". */
export const EmptyToNull = () =>
  Transform(({ value }: { value: unknown }) => (value === '' ? null : value));
