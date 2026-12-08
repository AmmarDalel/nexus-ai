/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { z } from 'zod';
import i18n from '@i18n/index';

/* -------------------------------------------------------------------------- */
/*                                  Helpers                                   */
/* -------------------------------------------------------------------------- */

export type FieldErrors<T> = Partial<Record<keyof T, string>>;

/** Valide des valeurs de formulaire ; renvoie les données ou une erreur par champ. */
export function validate<S extends z.ZodTypeAny>(
  schema: S,
  values: unknown
):
  | { success: true; data: z.infer<S> }
  | { success: false; errors: FieldErrors<z.infer<S>> } {
  const parsed = schema.safeParse(values);
  if (parsed.success) return { success: true, data: parsed.data };
  const errors: Record<string, string> = {};
  for (const issue of parsed.error.issues) {
    const key = String(issue.path[0] ?? '');
    errors[key] ??= issue.message;
  }
  return { success: false, errors: errors as FieldErrors<z.infer<S>> };
}

/** Règles partagées, alignées sur la validation de l'API. */
export const rules = {
  required: () => z.string().trim().min(1, i18n.t('common.required')),
  email: () =>
    z
      .string()
      .trim()
      .min(1, i18n.t('common.required'))
      .email(i18n.t('common.invalidEmail')),
  password: () =>
    z
      .string()
      .min(8, i18n.t('common.passwordRule'))
      .regex(/[a-z]/, i18n.t('common.passwordRule'))
      .regex(/[A-Z]/, i18n.t('common.passwordRule'))
      .regex(/\d/, i18n.t('common.passwordRule'))
};
