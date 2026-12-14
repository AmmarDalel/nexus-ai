/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { queryOptions, useMutation, useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import type {
  InvitationPreview,
  SignedInWorkspace,
  SupportedLocale
} from '@nexus/shared';
import { http } from '@lib/api-client';
import type { TMutationConfig } from '@lib/react-query';
import { INVITATION_ENDPOINTS } from '@shared/constants/api-endpoints';
import { startSession } from '@shared/helpers/session.helper';
import {
  newPasswordField,
  personNameField
} from '../helpers/validation.helper';

/* -------------------------------------------------------------------------- */
/*                                   Preview                                  */
/* -------------------------------------------------------------------------- */

/** Public preview of an invitation: workspace, role and invited address. */
export const getInvitationPreview = (
  token: string
): Promise<InvitationPreview> =>
  http.post<InvitationPreview>(
    INVITATION_ENDPOINTS.preview,
    { token },
    { skipAuthRefresh: true }
  );

export const getInvitationPreviewQueryOptions = (token: string) =>
  queryOptions({
    // The token is a secret: it never becomes part of the cache key.
    queryKey: ['invitations', 'preview'],
    queryFn: () => getInvitationPreview(token),
    staleTime: Infinity,
    gcTime: 0
  });

export const useInvitationPreview = (token: string | null) =>
  useQuery({
    ...getInvitationPreviewQueryOptions(token ?? ''),
    enabled: !!token
  });

/* -------------------------------------------------------------------------- */
/*                                   Accept                                   */
/* -------------------------------------------------------------------------- */

export const getAcceptInvitationInputSchema = () =>
  z.object({
    name: personNameField(),
    password: newPasswordField()
  });

export type AcceptInvitationInput = z.infer<
  ReturnType<typeof getAcceptInvitationInputSchema>
>;

export type AcceptInvitationPayload = AcceptInvitationInput & {
  token: string;
  locale: SupportedLocale;
};

/** Creates the account, joins the workspace and opens the session. */
export const acceptInvitation = (
  payload: AcceptInvitationPayload
): Promise<SignedInWorkspace> =>
  http.post<SignedInWorkspace>(INVITATION_ENDPOINTS.accept, payload, {
    skipAuthRefresh: true
  });

type UseAcceptInvitationOptions = {
  mutationConfig?: TMutationConfig<typeof acceptInvitation>;
};

export const useAcceptInvitationMutation = ({
  mutationConfig
}: UseAcceptInvitationOptions = {}) => {
  const { onSuccess, ...rest } = mutationConfig ?? {};
  return useMutation({
    ...rest,
    mutationFn: acceptInvitation,
    onSuccess: (signed, ...args) => {
      startSession(signed);
      return onSuccess?.(signed, ...args);
    }
  });
};
