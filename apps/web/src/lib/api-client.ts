/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import Axios, {
  type AxiosError,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig
} from 'axios';
import {
  CSRF_HEADER,
  CSRF_HEADER_VALUE,
  ERRORS,
  type ApiErrorResponseBody,
  type ApiSuccessResponse
} from '@nexus/shared';
import { env } from '@configs/env';

/* -------------------------------------------------------------------------- */
/*                               Authentication                               */
/* -------------------------------------------------------------------------- */

/**
 * The HTTP layer knows nothing about sessions: the session module plugs itself in here.
 * - `getAccessToken`: the in-memory access token, sent as a bearer.
 * - `refresh`: renews the access token from the refresh cookie. `expired` means the session is
 *   over; `failed` means the API could not be reached (the session may still be valid).
 * - `onSessionExpired`: called once a protected call fails and the session cannot be renewed.
 */
export type RefreshOutcome = 'renewed' | 'expired' | 'failed';

type AuthBridge = {
  getAccessToken: () => string | null;
  refresh: () => Promise<RefreshOutcome>;
  onSessionExpired: () => void;
};

let auth: AuthBridge | null = null;

export function connectAuth(bridge: AuthBridge) {
  auth = bridge;
}

/** Per-request options understood by the interceptors. */
declare module 'axios' {
  interface AxiosRequestConfig {
    /** Cookie-authenticated call (refresh, sign-out): adds the CSRF header. */
    csrf?: boolean;
    /** Never try to renew the session on a 401 (public auth calls, the refresh itself). */
    skipAuthRefresh?: boolean;
  }
}

type RetriableConfig = InternalAxiosRequestConfig & { _retried?: boolean };

/* -------------------------------------------------------------------------- */
/*                                   Client                                   */
/* -------------------------------------------------------------------------- */

export const apiClient = Axios.create({
  baseURL: env.api.baseUrl,
  // The refresh cookie is httpOnly and scoped to /api/auth: the browser sends it, scripts never see it.
  withCredentials: true,
  timeout: 20_000
});

apiClient.interceptors.request.use((config) => {
  if (!(config.data instanceof FormData)) {
    config.headers['Content-Type'] = 'application/json';
  }
  const token = auth?.getAccessToken();
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  if (config.csrf) config.headers[CSRF_HEADER] = CSRF_HEADER_VALUE;
  return config;
});

const isExpiredAccess = (error: AxiosError<ApiErrorResponseBody>) =>
  error.response?.status === 401 &&
  error.response.data?.error?.code === ERRORS.nest.unauthorized.code;

apiClient.interceptors.response.use(
  // The API always returns the envelope { success, statusCode, message, data, timestamp }.
  (response) => response.data,
  async (error: AxiosError<ApiErrorResponseBody>) => {
    const config = error.config as RetriableConfig | undefined;

    // Expired access token: renew it once, then replay the call transparently.
    if (
      auth &&
      config &&
      !config.skipAuthRefresh &&
      !config._retried &&
      isExpiredAccess(error)
    ) {
      config._retried = true;
      const outcome = await auth.refresh();
      if (outcome === 'renewed') {
        delete config.headers.Authorization;
        return apiClient(config);
      }
      if (outcome === 'expired') auth.onSessionExpired();
    }

    if (error.code === 'ERR_NETWORK' || error.code === 'ECONNABORTED') {
      return Promise.reject({ status: 'ERR_NETWORK', type: 'ERR_NETWORK' });
    }

    return Promise.reject(error.response?.data || error);
  }
);

/* -------------------------------------------------------------------------- */
/*                                Typed helpers                               */
/* -------------------------------------------------------------------------- */

/** Typed calls: resolve directly to the `data` of the success envelope. */
const unwrap = <T>(envelope: unknown) =>
  (envelope as ApiSuccessResponse<T>).data;

export const http = {
  get: <T>(url: string, config?: AxiosRequestConfig) =>
    apiClient.get(url, config).then(unwrap<T>),
  post: <T>(url: string, body?: unknown, config?: AxiosRequestConfig) =>
    apiClient.post(url, body ?? {}, config).then(unwrap<T>),
  put: <T>(url: string, body?: unknown, config?: AxiosRequestConfig) =>
    apiClient.put(url, body ?? {}, config).then(unwrap<T>),
  patch: <T>(url: string, body?: unknown, config?: AxiosRequestConfig) =>
    apiClient.patch(url, body ?? {}, config).then(unwrap<T>),
  delete: <T>(url: string, config?: AxiosRequestConfig) =>
    apiClient.delete(url, config).then(unwrap<T>)
};
