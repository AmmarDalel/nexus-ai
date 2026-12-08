/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { ErrorDefinition } from 'src/utils/constants/errors.constants';

/* -------------------------------------------------------------------------- */
/*                                  Contrat                                   */
/* -------------------------------------------------------------------------- */

/**
 * Erreur d'infrastructure typée (stockage, fournisseur IA…) que le filtre global sait traduire
 * sans connaître le module qui la lève (common/ ne dépend jamais de modules/).
 */
export interface MappableError {
  toErrorDefinition(): ErrorDefinition;
  retryAfterSeconds?: number;
}

export function isMappableError(e: unknown): e is MappableError & Error {
  return (
    e instanceof Error && typeof (e as Partial<MappableError>).toErrorDefinition === 'function'
  );
}
