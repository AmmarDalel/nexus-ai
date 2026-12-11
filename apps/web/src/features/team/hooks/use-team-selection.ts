/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useCallback, useMemo, useState } from 'react';
import { rowKey, type TeamRow } from '../helpers/team-rows.helper';

/* -------------------------------------------------------------------------- */
/*                                    Hook                                    */
/* -------------------------------------------------------------------------- */

const EMPTY: ReadonlySet<string> = new Set();

/**
 * Rows checked in the team list, by key. Only keys are kept: the rows themselves are read from
 * the list on screen, so a selection always acts on fresh data (a role changed meanwhile).
 * A new `scope` (filters, page) starts an empty selection.
 */
export function useTeamSelection(scope: string) {
  const [state, setState] = useState<{
    scope: string;
    keys: ReadonlySet<string>;
  }>({
    scope,
    keys: EMPTY
  });
  const keys = state.scope === scope ? state.keys : EMPTY;

  const update = useCallback(
    (change: (keys: Set<string>) => void) =>
      setState((prev) => {
        const next = new Set(prev.scope === scope ? prev.keys : EMPTY);
        change(next);
        return { scope, keys: next };
      }),
    [scope]
  );

  return useMemo(
    () => ({
      isSelected: (row: TeamRow) => keys.has(rowKey(row)),
      /** Checks or unchecks rows. */
      set: (rows: readonly TeamRow[], checked: boolean) =>
        update((next) => {
          for (const row of rows) {
            if (checked) next.add(rowKey(row));
            else next.delete(rowKey(row));
          }
        }),
      /** The checked rows among the given ones (the list on screen). */
      pick: (rows: readonly TeamRow[]) =>
        rows.filter((row) => keys.has(rowKey(row))),
      clear: () => update((next) => next.clear())
    }),
    [keys, update]
  );
}

export type TeamSelection = ReturnType<typeof useTeamSelection>;
