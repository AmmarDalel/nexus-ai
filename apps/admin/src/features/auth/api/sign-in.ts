/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useMutation } from '@tanstack/react-query';
import { z } from 'zod';
import {
  PASSWORD_MAX_LENGTH,
  type PlatformSignInChallenge
} from '@nexus/shared';
import { http } from '@lib/api-client';
import type { TMutationConfig } from '@lib/react-query';
import { PLATFORM_AUTH_ENDPOINTS } from '@shared/constants/api-endpoints';

/* -------------------------------------------------------------------------- */
/*                                   Schema                                   */
/* -------------------------------------------------------------------------- */

// Messages are i18n keys, translated when displayed.
const V = 'auth.validation';

export const getSignInInputSchema = () =>
  z.object({
    email: z
      .string()
      .trim()
      .min(1, `${V}.emailRequired`)
      .max(254, `${V}.emailInvalid`)
      .pipe(z.email(`${V}.emailInvalid`)),
    password: z
      .string()
      .min(1, `${V}.passwordRequired`)
      .max(PASSWORD_MAX_LENGTH, `${V}.passwordTooLong`)
  });

export type SignInInput = z.infer<ReturnType<typeof getSignInInputSchema>>;

/* -------------------------------------------------------------------------- */
/*                                     API                                    */
/* -------------------------------------------------------------------------- */

/** Step 1: checks the password and emails a one-time code. */
export const signIn = (input: SignInInput): Promise<PlatformSignInChallenge> =>
  http.post<PlatformSignInChallenge>(PLATFORM_AUTH_ENDPOINTS.signIn, input, {
    skipAuthRefresh: true
  });

/* -------------------------------------------------------------------------- */
/*                                    Hook                                    */
/* -------------------------------------------------------------------------- */

type UseSignInOptions = { mutationConfig?: TMutationConfig<typeof signIn> };

export const useSignInMutation = ({ mutationConfig }: UseSignInOptions = {}) =>
  useMutation({ ...mutationConfig, mutationFn: signIn });
