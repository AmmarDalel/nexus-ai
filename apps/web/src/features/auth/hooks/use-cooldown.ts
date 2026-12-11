/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useCallback, useEffect, useState } from 'react';

/* -------------------------------------------------------------------------- */
/*                                    Hook                                    */
/* -------------------------------------------------------------------------- */

/**
 * Seconds left before an action may run again (resend an email, redirect…).
 * `autoStart` starts the countdown on mount.
 */
export function useCooldown(seconds: number, { autoStart = false } = {}) {
  const [remaining, setRemaining] = useState(autoStart ? seconds : 0);

  useEffect(() => {
    if (remaining <= 0) return;
    const timer = window.setTimeout(() => setRemaining((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [remaining]);

  const start = useCallback(() => setRemaining(seconds), [seconds]);

  return { remaining, isActive: remaining > 0, start };
}
