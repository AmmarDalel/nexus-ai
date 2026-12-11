/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useMutation } from '@tanstack/react-query';
import { z } from 'zod';
import {
  SECTORS,
  TEAM_SIZES,
  type SignUpResult,
  type SupportedLocale
} from '@nexus/shared';
import { http } from '@lib/api-client';
import type { TMutationConfig } from '@lib/react-query';
import { AUTH_ENDPOINTS } from '@shared/constants/api-endpoints';
import {
  choiceField,
  companyNameField,
  emailField,
  newPasswordField,
  personNameField
} from '../helpers/validation.helper';

/* -------------------------------------------------------------------------- */
/*                                   Schema                                   */
/* -------------------------------------------------------------------------- */

/** Step 1: the person. Step 2: the company. One form, validated step by step. */
export const SIGN_UP_ACCOUNT_FIELDS = ['name', 'email', 'password'] as const;

export const getSignUpInputSchema = () =>
  z.object({
    name: personNameField(),
    email: emailField(),
    password: newPasswordField(),
    workspaceName: companyNameField(),
    teamSize: choiceField(TEAM_SIZES),
    sector: choiceField(SECTORS)
  });

export type SignUpInput = z.infer<ReturnType<typeof getSignUpInputSchema>>;

/* -------------------------------------------------------------------------- */
/*                                     API                                    */
/* -------------------------------------------------------------------------- */

export type SignUpPayload = SignUpInput & { locale: SupportedLocale };

/** Always answers the same way, whether the address is new or not (no account enumeration). */
export const signUp = (payload: SignUpPayload): Promise<SignUpResult> =>
  http.post<SignUpResult>(AUTH_ENDPOINTS.signUp, payload, {
    skipAuthRefresh: true
  });

/* -------------------------------------------------------------------------- */
/*                                    Hook                                    */
/* -------------------------------------------------------------------------- */

type UseSignUpOptions = { mutationConfig?: TMutationConfig<typeof signUp> };

export const useSignUpMutation = ({ mutationConfig }: UseSignUpOptions = {}) =>
  useMutation({ ...mutationConfig, mutationFn: signUp });
