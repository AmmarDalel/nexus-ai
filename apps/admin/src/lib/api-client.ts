/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import Axios, { type AxiosRequestConfig } from 'axios';
import type { ApiSuccessResponse } from '@nexus/shared';
import { env } from '@configs/env';
import { useStore } from '@shared/store';

/* -------------------------------------------------------------------------- */
/*                                    Lib                                     */
/* -------------------------------------------------------------------------- */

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

    // Console : session courte (8 h) sans refresh. Session expirée → retour à la connexion.
    const url: string = originalRequest?.url ?? '';
    if (error.response?.status === 401 && !url.startsWith('/platform/auth/')) {
      redirectToSignIn();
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
