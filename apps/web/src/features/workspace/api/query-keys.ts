/* -------------------------------------------------------------------------- */
/*                                 Query keys                                 */
/* -------------------------------------------------------------------------- */

/** Every workspace query lives under ['workspace']: one invalidation refreshes them all. */
export const workspaceKeys = {
  all: ['workspace'] as const,
  settings: () => [...workspaceKeys.all, 'settings'] as const
};
