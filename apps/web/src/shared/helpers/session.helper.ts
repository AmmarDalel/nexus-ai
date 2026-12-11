/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import {
  ERRORS,
  type ApiErrorResponseBody,
  type SignedInWorkspace,
  type WorkspaceSession
} from '@nexus/shared';
import { connectAuth, http, type RefreshOutcome } from '@lib/api-client';
import { queryClient } from '@lib/react-query';
import { AUTH_ENDPOINTS } from '@shared/constants/api-endpoints';
import { useStore } from '@shared/store';

/* -------------------------------------------------------------------------- */
/*                                    State                                   */
/* -------------------------------------------------------------------------- */

// The access token stays in this module's memory: never in the store, storage or the URL, so a
// script injected into the page cannot read it back from a persisted location.
let accessToken: string | null = null;

/** In-flight refresh, shared by every caller of this tab. */
let refreshing: Promise<RefreshOutcome> | null = null;

/** Set once the first session lookup of this tab has run (signed in or not). */
let restored: Promise<WorkspaceSession | null> | null = null;

/** Tabs of the same browser share the refresh cookie: they tell each other when it is revoked. */
const channel =
  typeof BroadcastChannel === 'undefined'
    ? null
    : new BroadcastChannel('nexus-auth');

type SessionEvent = { type: 'signed-out' };

/* -------------------------------------------------------------------------- */
/*                                   Helpers                                  */
/* -------------------------------------------------------------------------- */

const SESSION_OVER_CODES = new Set<number>([
  ERRORS.nest.unauthorized.code,
  ERRORS.auth.sessionExpired.code,
  ERRORS.auth.accountSuspended.code,
  ERRORS.auth.workspaceSuspended.code,
  ERRORS.auth.invalidOrigin.code
]);

const isSessionOver = (error: unknown) => {
  const code = (error as Partial<ApiErrorResponseBody>)?.error?.code;
  return code !== undefined && SESSION_OVER_CODES.has(code);
};

/** Drops everything this tab knows about the signed-in user, including cached tenant data. */
function clearLocalSession() {
  accessToken = null;
  useStore.getState().clearSession();
  queryClient.clear();
}

/* -------------------------------------------------------------------------- */
/*                                Public API                                  */
/* -------------------------------------------------------------------------- */

export const getAccessToken = () => accessToken;

/** Opens the session returned by sign-in, email verification or invitation acceptance. */
export function startSession(signed: SignedInWorkspace) {
  accessToken = signed.accessToken;
  restored = Promise.resolve(signed.session);
  useStore.getState().setSession(signed.session);
}

/**
 * Renews the access token from the refresh cookie.
 * The API rotates the cookie on every refresh and treats a replayed one as theft (it then revokes
 * the whole session): concurrent refreshes, in this tab or in other tabs, are therefore serialized.
 */
export function refreshSession(): Promise<RefreshOutcome> {
  refreshing ??= withCrossTabLock(async (): Promise<RefreshOutcome> => {
    try {
      const signed = await http.post<SignedInWorkspace>(
        AUTH_ENDPOINTS.refresh,
        undefined,
        { csrf: true, skipAuthRefresh: true }
      );
      startSession(signed);
      return 'renewed';
    } catch (error) {
      if (!isSessionOver(error)) return 'failed';
      clearLocalSession();
      return 'expired';
    }
  }).finally(() => {
    refreshing = null;
  });
  return refreshing;
}

/**
 * Current session, restored from the refresh cookie on the first call of the tab. `waitForApi`
 * retries while the API cannot be reached (protected pages: a passing outage must not sign out
 * someone with a valid cookie); guest pages try once and render right away.
 */
export function ensureSession({
  waitForApi = false
}: { waitForApi?: boolean } = {}): Promise<WorkspaceSession | null> {
  const current = useStore.getState().session;
  if (current) return Promise.resolve(current);
  restored ??= restoreSession(waitForApi ? RESTORE_RETRY_DELAYS_MS : []).then(
    (outcome) => {
      // API unreachable: the next navigation tries again instead of reusing this failure.
      if (outcome === 'failed') restored = null;
      return useStore.getState().session;
    }
  );
  return restored;
}

/** Signs out of this device; the other tabs follow. Local state is cleared even offline. */
export async function signOut() {
  try {
    await http.post(AUTH_ENDPOINTS.signOut, undefined, {
      csrf: true,
      skipAuthRefresh: true
    });
  } catch {
    // The refresh cookie may already be gone: signing out locally is what matters to the user.
  } finally {
    restored = Promise.resolve(null);
    clearLocalSession();
    channel?.postMessage({ type: 'signed-out' } satisfies SessionEvent);
  }
}

/** Wires the session to the HTTP client and to the other tabs. Called once at startup. */
export function initSession() {
  connectAuth({
    getAccessToken,
    refresh: refreshSession,
    onSessionExpired: () => {
      restored = Promise.resolve(null);
      clearLocalSession();
    }
  });

  channel?.addEventListener('message', (event: MessageEvent<SessionEvent>) => {
    if (event.data?.type !== 'signed-out') return;
    restored = Promise.resolve(null);
    clearLocalSession();
  });
}

/* -------------------------------------------------------------------------- */
/*                                  Internals                                 */
/* -------------------------------------------------------------------------- */

/** Waits before each new attempt while the API cannot be reached (deploy, server starting). */
const RESTORE_RETRY_DELAYS_MS = [500, 1500, 3000] as const;

/** First refresh of the tab, tried again after each delay while the API is unreachable. */
async function restoreSession(
  retryDelays: readonly number[]
): Promise<RefreshOutcome> {
  let outcome = await refreshSession();
  for (const delay of retryDelays) {
    if (outcome !== 'failed') break;
    await new Promise((resolve) => setTimeout(resolve, delay));
    outcome = await refreshSession();
  }
  return outcome;
}

/** Runs `task` while holding a lock shared by every tab of this origin (Web Locks API). */
async function withCrossTabLock<T>(task: () => Promise<T>): Promise<T> {
  if (typeof navigator === 'undefined' || !navigator.locks) return task();
  return await navigator.locks.request('nexus-auth-refresh', task);
}
