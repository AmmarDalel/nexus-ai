/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { ReactNode } from 'react';
import { Spinner } from '@shared/components/ui';
import { primaryButtonClass } from './styles';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

/** Full-width submit; the label keeps its place behind the spinner while loading. */
export function SubmitButton({
  loading,
  children
}: {
  loading: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="submit"
      disabled={loading}
      aria-busy={loading || undefined}
      className={primaryButtonClass}
    >
      <span className={loading ? 'opacity-0' : undefined}>{children}</span>
      {loading && <Spinner aria-hidden className="absolute size-[18px]" />}
    </button>
  );
}
