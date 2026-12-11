/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { z } from 'zod';
import {
  PASSWORD_MAX_LENGTH,
  failedPasswordRules,
  isSafeDisplayName
} from '@nexus/shared';

/* -------------------------------------------------------------------------- */
/*                               Field schemas                                */
/* -------------------------------------------------------------------------- */

// Messages are i18n keys, translated when displayed: they follow a language switch.
// Bounds mirror the API DTOs, so the server never has to reject what the form accepted.

const V = 'auth.validation';

export const emailField = () =>
  z
    .string()
    .trim()
    .min(1, `${V}.emailRequired`)
    .max(254, `${V}.emailInvalid`)
    .pipe(z.email(`${V}.emailInvalid`));

export const currentPasswordField = () =>
  z
    .string()
    .min(1, `${V}.passwordRequired`)
    .max(PASSWORD_MAX_LENGTH, `${V}.passwordTooLong`);

/** A new password must pass the shared policy (the same rules as the API). */
export const newPasswordField = () =>
  z
    .string()
    .min(1, `${V}.passwordRequired`)
    .max(PASSWORD_MAX_LENGTH, `${V}.passwordTooLong`)
    .refine((value) => failedPasswordRules(value).length === 0, {
      message: `${V}.passwordWeak`
    });

/** Person or workspace name, later repeated in emails: no links, addresses or markup. */
export const displayNameField = ({
  max,
  required,
  length
}: {
  max: number;
  required: string;
  length: string;
}) =>
  z
    .string()
    .trim()
    .min(1, `${V}.${required}`)
    .min(2, `${V}.${length}`)
    .max(max, `${V}.${length}`)
    .refine(isSafeDisplayName, { message: `${V}.unsafeName` });

export const personNameField = () =>
  displayNameField({
    max: 100,
    required: 'nameRequired',
    length: 'nameLength'
  });

export const companyNameField = () =>
  displayNameField({
    max: 80,
    required: 'companyRequired',
    length: 'companyLength'
  });

/** Choice among a fixed list; an empty select shows a readable message. */
export const choiceField = <const T extends readonly [string, ...string[]]>(
  values: T
) => z.enum(values, { error: `${V}.choiceRequired` });
