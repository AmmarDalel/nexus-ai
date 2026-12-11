/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useMutation } from '@tanstack/react-query';
import type { PasswordResetResult } from '@nexus/shared';
import { z } from 'zod';
import { http } from '@lib/api-client';
import type { TMutationConfig } from '@lib/react-query';
import { AUTH_ENDPOINTS } from '@shared/constants/api-endpoints';
import { newPasswordField } from '../helpers/validation.helper';

/* -------------------------------------------------------------------------- */
/*                                   Schema                                   */
/* -------------------------------------------------------------------------- */

export const getResetPasswordInputSchema = () =>
  z
    .object({
      password: newPasswordField(),
      confirmPassword: z.string()
    })
    .refine((v) => v.password === v.confirmPassword, {
      path: ['confirmPassword'],
      message: 'auth.validation.passwordMismatch'
    });

export type ResetPasswordInput = z.infer<
  ReturnType<typeof getResetPasswordInputSchema>
>;

/* -------------------------------------------------------------------------- */
/*                                     API                                    */
/* -------------------------------------------------------------------------- */

export type ResetPasswordPayload = { token: string; password: string };

/** Sets the new password and closes every open session of the account. */
export const resetPassword = (
  payload: ResetPasswordPayload
): Promise<PasswordResetResult> =>
  http.post<PasswordResetResult>(AUTH_ENDPOINTS.resetPassword, payload, {
    skipAuthRefresh: true
  });

/* -------------------------------------------------------------------------- */
/*                                    Hook                                    */
/* -------------------------------------------------------------------------- */

type UseResetPasswordOptions = {
  mutationConfig?: TMutationConfig<typeof resetPassword>;
};

export const useResetPasswordMutation = ({
  mutationConfig
}: UseResetPasswordOptions = {}) =>
  useMutation({ ...mutationConfig, mutationFn: resetPassword });
