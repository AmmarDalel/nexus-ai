/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useMutation } from '@tanstack/react-query';
import type { SignedInPlatform } from '@nexus/shared';
import { http } from '@lib/api-client';
import type { TMutationConfig } from '@lib/react-query';
import { PLATFORM_AUTH_ENDPOINTS } from '@shared/constants/api-endpoints';
import { startSession } from '@shared/helpers/session.helper';

/* -------------------------------------------------------------------------- */
/*                                     API                                    */
/* -------------------------------------------------------------------------- */

export type VerifyCodeInput = { challengeId: string; code: string };

/** Step 2: the emailed code opens the session. */
export const verifyCode = (input: VerifyCodeInput): Promise<SignedInPlatform> =>
  http.post<SignedInPlatform>(PLATFORM_AUTH_ENDPOINTS.verifyCode, input, {
    skipAuthRefresh: true
  });

/* -------------------------------------------------------------------------- */
/*                                    Hook                                    */
/* -------------------------------------------------------------------------- */

type UseVerifyCodeOptions = {
  mutationConfig?: TMutationConfig<typeof verifyCode>;
};

export const useVerifyCodeMutation = ({
  mutationConfig
}: UseVerifyCodeOptions = {}) => {
  const { onSuccess, ...rest } = mutationConfig ?? {};
  return useMutation({
    ...rest,
    mutationFn: verifyCode,
    onSuccess: (signed, ...args) => {
      startSession(signed);
      return onSuccess?.(signed, ...args);
    }
  });
};
