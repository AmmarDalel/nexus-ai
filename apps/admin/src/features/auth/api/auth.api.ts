/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type {
  PlatformAuthenticatedResponse,
  PlatformSignInResponse
} from '@nexus/shared';
import { http } from '@lib/api-client';

/* -------------------------------------------------------------------------- */
/*                                    API                                     */
/* -------------------------------------------------------------------------- */

/** Connexion en deux étapes : mot de passe, puis code à usage unique envoyé par email. */
export const authApi = {
  signIn: (body: { email: string; password: string }) =>
    http.post<PlatformSignInResponse>('/platform/auth/sign-in', body),
  verifyCode: (body: { email: string; code: string }) =>
    http.post<PlatformAuthenticatedResponse>('/platform/auth/verify-code', body)
};
