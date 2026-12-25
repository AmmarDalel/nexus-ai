/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useQuery } from '@tanstack/react-query';
import type { UpdateWorkspaceInput, WorkspaceSettings } from '@nexus/shared';
import { http } from '@lib/api-client';
import { WORKSPACE_ENDPOINTS as ENDPOINTS } from '@shared/constants/api-endpoints';
import { workspaceKeys } from './query-keys';
import {
  useWorkspaceMutation,
  type WorkspaceMutationConfig
} from './use-workspace-mutation';

/* -------------------------------------------------------------------------- */
/*                                   Queries                                  */
/* -------------------------------------------------------------------------- */

export const getWorkspaceSettings = () =>
  http.get<WorkspaceSettings>(ENDPOINTS.settings);

export const useWorkspaceSettings = () =>
  useQuery({
    queryKey: workspaceKeys.settings(),
    queryFn: getWorkspaceSettings
  });

/* -------------------------------------------------------------------------- */
/*                                  Mutations                                 */
/* -------------------------------------------------------------------------- */

export const updateWorkspace = (input: UpdateWorkspaceInput) =>
  http.patch<WorkspaceSettings>(ENDPOINTS.settings, input);

/** The API re-encodes the image: what it stores is never the uploaded file itself. */
export const uploadWorkspaceLogo = (file: File) => {
  const body = new FormData();
  body.append('file', file);
  return http.put<WorkspaceSettings>(ENDPOINTS.logo, body);
};

export const removeWorkspaceLogo = () =>
  http.delete<WorkspaceSettings>(ENDPOINTS.logo);

export const useUpdateWorkspaceMutation = (
  config?: WorkspaceMutationConfig<UpdateWorkspaceInput>
) => useWorkspaceMutation(updateWorkspace, config);

export const useUploadWorkspaceLogoMutation = (
  config?: WorkspaceMutationConfig<File>
) => useWorkspaceMutation(uploadWorkspaceLogo, config);

export const useRemoveWorkspaceLogoMutation = (
  config?: WorkspaceMutationConfig<void>
) => useWorkspaceMutation(removeWorkspaceLogo, config);
