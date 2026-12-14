/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useMutation } from '@tanstack/react-query';
import { z } from 'zod';
import type { SignedInWorkspace } from '@nexus/shared';
import { http } from '@lib/api-client';
import type { TMutationConfig } from '@lib/react-query';
import { AUTH_ENDPOINTS } from '@shared/constants/api-endpoints';
import { startSession } from '@shared/helpers/session.helper';
import { currentPasswordField, emailField } from '../helpers/validation.helper';

/* -------------------------------------------------------------------------- */
/*                                   Schema                                   */
/* -------------------------------------------------------------------------- */

export const getSignInInputSchema = () =>
  z.object({
    email: emailField(),
    password: currentPasswordField()
  });

export type SignInInput = z.infer<ReturnType<typeof getSignInInputSchema>>;

/* -------------------------------------------------------------------------- */
/*                                     API                                    */
/* -------------------------------------------------------------------------- */

export const signIn = (input: SignInInput): Promise<SignedInWorkspace> =>
  http.post<SignedInWorkspace>(AUTH_ENDPOINTS.signIn, input, {
    skipAuthRefresh: true
  });

/* -------------------------------------------------------------------------- */
/*                                    Hook                                    */
/* -------------------------------------------------------------------------- */

type UseSignInOptions = { mutationConfig?: TMutationConfig<typeof signIn> };

export const useSignInMutation = ({
  mutationConfig
}: UseSignInOptions = {}) => {
  const { onSuccess, ...rest } = mutationConfig ?? {};
  return useMutation({
    ...rest,
    mutationFn: signIn,
    onSuccess: (signed, ...args) => {
      startSession(signed);
      return onSuccess?.(signed, ...args);
    }
  });
};
