/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useMutation } from '@tanstack/react-query';
import { z } from 'zod';
import { http } from '@lib/api-client';
import type { TMutationConfig } from '@lib/react-query';
import { AUTH_ENDPOINTS } from '@shared/constants/api-endpoints';
import { emailField } from '../helpers/validation.helper';

/* -------------------------------------------------------------------------- */
/*                                   Schema                                   */
/* -------------------------------------------------------------------------- */

export const getForgotPasswordInputSchema = () =>
  z.object({ email: emailField() });

export type ForgotPasswordInput = z.infer<
  ReturnType<typeof getForgotPasswordInputSchema>
>;

/* -------------------------------------------------------------------------- */
/*                                     API                                    */
/* -------------------------------------------------------------------------- */

/** Same answer whether an account exists or not (no enumeration). */
export const forgotPassword = (input: ForgotPasswordInput): Promise<unknown> =>
  http.post(AUTH_ENDPOINTS.forgotPassword, input, { skipAuthRefresh: true });

/* -------------------------------------------------------------------------- */
/*                                    Hook                                    */
/* -------------------------------------------------------------------------- */

type UseForgotPasswordOptions = {
  mutationConfig?: TMutationConfig<typeof forgotPassword>;
};

export const useForgotPasswordMutation = ({
  mutationConfig
}: UseForgotPasswordOptions = {}) =>
  useMutation({ ...mutationConfig, mutationFn: forgotPassword });
