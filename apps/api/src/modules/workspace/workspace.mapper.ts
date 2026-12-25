/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { isSupportedLocale } from '@nexus/shared';
import { type PublicUrlResolver, workspaceLogoUrl } from 'src/utils/helpers/workspace-logo.helper';
import type { Prisma } from 'src/utils/types';
import type { WorkspaceSettingsResponseDto } from './dto/responses/workspace-settings.dto';

/* -------------------------------------------------------------------------- */
/*                                  Mappers                                   */
/* -------------------------------------------------------------------------- */

export const WORKSPACE_SETTINGS_SELECT = {
  id: true,
  name: true,
  logoKey: true,
  sector: true,
  teamSize: true,
  timezone: true,
  defaultLocale: true,
  website: true,
  supportEmail: true,
  status: true,
  trialEndsAt: true,
  createdAt: true,
} satisfies Prisma.WorkspaceSelect;

export type WorkspaceSettingsRecord = Prisma.WorkspaceGetPayload<{
  select: typeof WORKSPACE_SETTINGS_SELECT;
}>;

export function mapWorkspaceToSettingsResponseDto(
  workspace: WorkspaceSettingsRecord,
  publicUrl: PublicUrlResolver,
): WorkspaceSettingsResponseDto {
  return {
    id: workspace.id,
    name: workspace.name,
    logoUrl: workspaceLogoUrl(workspace.logoKey, publicUrl),
    sector: workspace.sector,
    teamSize: workspace.teamSize,
    timezone: workspace.timezone,
    // Written only through the validated DTO; the fallback guards rows edited by hand.
    defaultLocale: isSupportedLocale(workspace.defaultLocale) ? workspace.defaultLocale : 'fr',
    website: workspace.website,
    supportEmail: workspace.supportEmail,
    subscription: {
      status: workspace.status,
      trialEndsAt: workspace.trialEndsAt?.toISOString() ?? null,
    },
    createdAt: workspace.createdAt.toISOString(),
  };
}
