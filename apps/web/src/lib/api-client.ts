/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import Axios, { AxiosError, type AxiosRequestConfig } from 'axios';
import type { ApiSuccessResponse, RefreshTokensResponse } from '@nexus/shared';
import { env } from '@configs/env';
import { useStore } from '@shared/store';

/* -------------------------------------------------------------------------- */
/*                                    Lib                                     */
/* -------------------------------------------------------------------------- */

// Track if a token refresh is in progress
let isRefreshing = false;

// Queue of failed requests to retry after token refresh
let failedRequestsQueue: {
  resolve: (token: string) => void;
  reject: (error: unknown) => void;
}[] = [];

// Process the queue of failed requests with the new token
const processQueue = (error: unknown, token: string | null = null) => {
  failedRequestsQueue.forEach((promise) => {
    if (error) promise.reject(error);
    else if (token) promise.resolve(token);
  });
  failedRequestsQueue = [];
};

export const apiClient = Axios.create({
  baseURL: env.api.baseUrl,
  withCredentials: true
});

const redirectToSignIn = () => {
  useStore.getState().clearAuth();
  if (!window.location.pathname.startsWith('/auth')) {
    const callbackUrl = encodeURIComponent(window.location.pathname);
    window.location.href = `/auth?callbackUrl=${callbackUrl}`;
  }
};

apiClient.interceptors.request.use((config) => {
  const accessToken = useStore.getState().getAuthAccessToken();
  if (accessToken) {
    config.headers['Authorization'] = `Bearer ${accessToken}`;
  }
  if (!(config.data instanceof FormData)) {
    config.headers['Content-Type'] = 'application/json';
  }
  return config;
});

apiClient.interceptors.response.use(
  // L'API renvoie toujours l'enveloppe { success, statusCode, message, data, timestamp }.
  (response) => response.data,
  async (error) => {
    const originalRequest = error.config;

    if (error.code === 'ERR_NETWORK') {
      return Promise.reject({ status: 'ERR_NETWORK', type: 'ERR_NETWORK' });
    }

    if (error.response?.status === 401 && !originalRequest._retry) {
      // Les routes d'authentification renvoient leurs propres erreurs : pas de refresh.
      const url: string = originalRequest.url ?? '';
      const isAuthRoute =
        url.startsWith('/auth/') && !url.startsWith('/auth/me');
      if (isAuthRoute) {
        return Promise.reject(error.response?.data || error);
      }

      if (isRefreshing) {
        return new Promise<string>((resolve, reject) => {
          failedRequestsQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers['Authorization'] = `Bearer ${token}`;
          return apiClient(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        // Le refresh token voyage dans un cookie httpOnly (jamais lisible en JavaScript).
        const { accessToken } = await http.post<RefreshTokensResponse>(
          '/auth/refresh-tokens'
        );
        useStore.getState().setAuthAccessToken(accessToken);
        originalRequest.headers['Authorization'] = `Bearer ${accessToken}`;
        processQueue(null, accessToken);
        return apiClient(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError);
        redirectToSignIn();
        return Promise.reject(
          refreshError instanceof AxiosError
            ? refreshError.response?.data || refreshError
            : refreshError
        );
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error.response?.data || error);
  }
);

/** Appels typés : renvoient directement `data` de l'enveloppe de succès. */
const unwrap = <T>(envelope: unknown) =>
  (envelope as ApiSuccessResponse<T>).data;

export const http = {
  get: <T>(url: string, config?: AxiosRequestConfig) =>
    apiClient.get(url, config).then(unwrap<T>),
  post: <T>(url: string, body?: unknown, config?: AxiosRequestConfig) =>
    apiClient.post(url, body ?? {}, config).then(unwrap<T>),
  patch: <T>(url: string, body?: unknown, config?: AxiosRequestConfig) =>
    apiClient.patch(url, body ?? {}, config).then(unwrap<T>),
  delete: <T>(url: string, config?: AxiosRequestConfig) =>
    apiClient.delete(url, config).then(unwrap<T>)
};
