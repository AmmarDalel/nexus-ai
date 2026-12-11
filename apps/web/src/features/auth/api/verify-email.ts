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
import { emailField } from '../helpers/validation.helper';

/* -------------------------------------------------------------------------- */
/*                                Confirmation                                */
/* -------------------------------------------------------------------------- */

/** Confirms the sign-up: the API creates the workspace and opens the session. */
export const verifyEmail = (token: string): Promise<SignedInWorkspace> =>
  http.post<SignedInWorkspace>(
    AUTH_ENDPOINTS.verifyEmail,
    { token },
    { skipAuthRefresh: true }
  );

type UseVerifyEmailOptions = {
  mutationConfig?: TMutationConfig<typeof verifyEmail>;
};

export const useVerifyEmailMutation = ({
  mutationConfig
}: UseVerifyEmailOptions = {}) => {
  const { onSuccess, ...rest } = mutationConfig ?? {};
  return useMutation({
    ...rest,
    mutationFn: verifyEmail,
    onSuccess: (signed, ...args) => {
      startSession(signed);
      return onSuccess?.(signed, ...args);
    }
  });
};

/* -------------------------------------------------------------------------- */
/*                                   Resend                                   */
/* -------------------------------------------------------------------------- */

export const getResendVerificationInputSchema = () =>
  z.object({ email: emailField() });

export type ResendVerificationInput = z.infer<
  ReturnType<typeof getResendVerificationInputSchema>
>;

/** Silent on unknown addresses (no enumeration): the UI always shows the same message. */
export const resendVerification = (
  input: ResendVerificationInput
): Promise<unknown> =>
  http.post(AUTH_ENDPOINTS.resendVerification, input, {
    skipAuthRefresh: true
  });

type UseResendVerificationOptions = {
  mutationConfig?: TMutationConfig<typeof resendVerification>;
};

export const useResendVerificationMutation = ({
  mutationConfig
}: UseResendVerificationOptions = {}) =>
  useMutation({ ...mutationConfig, mutationFn: resendVerification });
