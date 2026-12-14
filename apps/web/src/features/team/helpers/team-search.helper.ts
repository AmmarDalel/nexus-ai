/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { z } from 'zod';
import { WORKSPACE_ROLES } from '@nexus/shared';
import { TEAM_STATUS_FILTERS } from '../constants';

/* -------------------------------------------------------------------------- */
/*                                   Schema                                   */
/* -------------------------------------------------------------------------- */

/**
 * Filters of the member list, kept in the URL: a filtered view can be shared, survives a reload
 * and follows the back button. Invalid values are dropped instead of breaking the page.
 */
export const teamSearchSchema = z.object({
  q: z.string().trim().max(100).optional().catch(undefined),
  role: z.enum(WORKSPACE_ROLES).optional().catch(undefined),
  status: z.enum(TEAM_STATUS_FILTERS).optional().catch(undefined),
  page: z.number().int().min(1).optional().catch(undefined)
});

export type TeamSearch = z.infer<typeof teamSearchSchema>;

/**
 * Shared by every section of the team page. `invite` opens the invitation dialog, so it can be
 * reached from anywhere (the global search) and from a link.
 */
export const teamLayoutSearchSchema = z.object({
  invite: z.boolean().optional().catch(undefined)
});
