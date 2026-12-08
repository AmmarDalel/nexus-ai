/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import Axios, { type AxiosRequestConfig } from 'axios';
import type { ApiSuccessResponse } from '@nexus/shared';
import { env } from '@configs/env';

/* -------------------------------------------------------------------------- */
/*                                    Lib                                     */
/* -------------------------------------------------------------------------- */

export const apiClient = Axios.create({
  baseURL: env.api.baseUrl
});

apiClient.interceptors.request.use((config) => {
  if (!(config.data instanceof FormData)) {
    config.headers['Content-Type'] = 'application/json';
  }
  return config;
});

apiClient.interceptors.response.use(
  // The API always returns the envelope { success, statusCode, message, data, timestamp }.
  (response) => response.data,
  async (error) => {
    if (error.code === 'ERR_NETWORK') {
      return Promise.reject({ status: 'ERR_NETWORK', type: 'ERR_NETWORK' });
    }

    return Promise.reject(error.response?.data || error);
  }
);

/** Typed calls: resolve directly to the `data` of the success envelope. */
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
