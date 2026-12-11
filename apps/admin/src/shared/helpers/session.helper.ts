/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import {
  ERRORS,
  type ApiErrorResponseBody,
  type PlatformAdminProfile,
  type SignedInPlatform
} from '@nexus/shared';
import { connectAuth, http, type RefreshOutcome } from '@lib/api-client';
import { queryClient } from '@lib/react-query';
import { PLATFORM_AUTH_ENDPOINTS } from '@shared/constants/api-endpoints';
import { useStore } from '@shared/store';

/* -------------------------------------------------------------------------- */
/*                                    State                                   */
/* -------------------------------------------------------------------------- */

// The access token stays in this module's memory: never in the store, storage or the URL.
let accessToken: string | null = null;

/** In-flight refresh, shared by every caller of this tab. */
let refreshing: Promise<RefreshOutcome> | null = null;

/** Set once the first session lookup of this tab has run (signed in or not). */
let restored: Promise<PlatformAdminProfile | null> | null = null;

/** Tabs of the same browser share the refresh cookie: they tell each other when it is revoked. */
const channel =
  typeof BroadcastChannel === 'undefined'
    ? null
    : new BroadcastChannel('nexus-admin-auth');

type SessionEvent = { type: 'signed-out' };

/* -------------------------------------------------------------------------- */
/*                                   Helpers                                  */
/* -------------------------------------------------------------------------- */

const SESSION_OVER_CODES = new Set<number>([
  ERRORS.nest.unauthorized.code,
  ERRORS.auth.sessionExpired.code,
  ERRORS.auth.invalidOrigin.code
]);

const isSessionOver = (error: unknown) => {
  const code = (error as Partial<ApiErrorResponseBody>)?.error?.code;
  return code !== undefined && SESSION_OVER_CODES.has(code);
};

function clearLocalSession() {
  accessToken = null;
  useStore.getState().clearAdmin();
  queryClient.clear();
}

/* -------------------------------------------------------------------------- */
/*                                Public API                                  */
/* -------------------------------------------------------------------------- */

export const getAccessToken = () => accessToken;

/** Opens the session returned by the code verification or a refresh. */
export function startSession(signed: SignedInPlatform) {
  accessToken = signed.accessToken;
  restored = Promise.resolve(signed.admin);
  useStore.getState().setAdmin(signed.admin);
}

/**
 * Renews the access token from the refresh cookie. The API rotates the cookie and treats a
 * replayed one as theft: concurrent refreshes, in this tab or in other tabs, are serialized.
 */
export function refreshSession(): Promise<RefreshOutcome> {
  refreshing ??= withCrossTabLock(async (): Promise<RefreshOutcome> => {
    try {
      const signed = await http.post<SignedInPlatform>(
        PLATFORM_AUTH_ENDPOINTS.refresh,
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
}: { waitForApi?: boolean } = {}): Promise<PlatformAdminProfile | null> {
  const current = useStore.getState().admin;
  if (current) return Promise.resolve(current);
  restored ??= restoreSession(waitForApi ? RESTORE_RETRY_DELAYS_MS : []).then(
    (outcome) => {
      // API unreachable: the next navigation tries again instead of reusing this failure.
      if (outcome === 'failed') restored = null;
      return useStore.getState().admin;
    }
  );
  return restored;
}

/** Signs out of this device; the other tabs follow. Local state is cleared even offline. */
export async function signOut() {
  try {
    await http.post(PLATFORM_AUTH_ENDPOINTS.signOut, undefined, {
      csrf: true,
      skipAuthRefresh: true
    });
  } catch {
    // The refresh cookie may already be gone: signing out locally is what matters.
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
  return await navigator.locks.request('nexus-admin-auth-refresh', task);
}
