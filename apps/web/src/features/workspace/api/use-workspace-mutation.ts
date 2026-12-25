/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import {
  useMutation,
  useQueryClient,
  type UseMutationOptions
} from '@tanstack/react-query';
import type { WorkspaceSettings } from '@nexus/shared';
import { useStore } from '@shared/store';
import { workspaceKeys } from './query-keys';

/* -------------------------------------------------------------------------- */
/*                                    Hook                                    */
/* -------------------------------------------------------------------------- */

export type WorkspaceMutationConfig<TVariables> = Omit<
  UseMutationOptions<WorkspaceSettings, unknown, TVariables>,
  'mutationFn'
>;

/**
 * A change to the workspace settings. Every route answers with the updated settings: they replace
 * the cached ones at once, and the session takes the new name and logo, so the sidebar, the
 * account menu and the search follow without waiting for a refetch.
 */
export function useWorkspaceMutation<TVariables>(
  mutationFn: (variables: TVariables) => Promise<WorkspaceSettings>,
  config: WorkspaceMutationConfig<TVariables> = {}
) {
  const queryClient = useQueryClient();
  const { onSuccess, ...rest } = config;
  return useMutation({
    ...rest,
    mutationFn,
    onSuccess: async (settings, ...args) => {
      queryClient.setQueryData(workspaceKeys.settings(), settings);
      const { session, setSession } = useStore.getState();
      if (session)
        setSession({
          ...session,
          workspace: {
            ...session.workspace,
            name: settings.name,
            logoUrl: settings.logoUrl
          }
        });
      await onSuccess?.(settings, ...args);
      await queryClient.invalidateQueries({ queryKey: workspaceKeys.all });
    }
  });
}
