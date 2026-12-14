/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import {
  useMutation,
  useQueryClient,
  type UseMutationOptions
} from '@tanstack/react-query';
import { teamKeys } from './query-keys';

/* -------------------------------------------------------------------------- */
/*                                    Hook                                    */
/* -------------------------------------------------------------------------- */

export type TeamMutationConfig<TData, TVariables> = Omit<
  UseMutationOptions<TData, unknown, TVariables>,
  'mutationFn'
>;

/**
 * A change to the team: once it succeeds, the caller reacts first (toast, navigation), then every
 * team query (list, summary, member page, invitations) is refreshed so counts never drift.
 */
export function useTeamMutation<TData, TVariables>(
  mutationFn: (variables: TVariables) => Promise<TData>,
  config: TeamMutationConfig<TData, TVariables> = {}
) {
  const queryClient = useQueryClient();
  const { onSuccess, ...rest } = config;
  return useMutation({
    ...rest,
    mutationFn,
    onSuccess: async (...args) => {
      await onSuccess?.(...args);
      await queryClient.invalidateQueries({ queryKey: teamKeys.all });
    }
  });
}
