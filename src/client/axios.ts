/**
 * Axios instance factory with auth and base URL.
 * Auth priority: --token > GRAVITEE_TOKEN > config token > Basic auth from config.
 * Base path: {url}/management/v2 - envId/orgId go in path for each request.
 */

import axios, { type AxiosInstance } from 'axios';
import type { GraviteeContext } from '../config/types.js';

export interface ClientOptions {
  orgId?: string;
  envId?: string;
  token?: string;
  debug?: boolean;
}

export function createClient(
  context: GraviteeContext,
  overrides?: ClientOptions
): AxiosInstance {
  const url = process.env.GRAVITEE_URL || context.url || '';
  const baseURL = url.replace(/\/$/, '') + '/management/v2';

  const token =
    overrides?.token ??
    process.env.GRAVITEE_TOKEN ??
    context.token;

  const client = axios.create({
    baseURL,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(token
        ? { Authorization: token.startsWith('Bearer ') ? token : `Bearer ${token}` }
        : context.username && context.password
          ? {
              Authorization: `Basic ${Buffer.from(
                `${context.username}:${context.password}`
              ).toString('base64')}`,
            }
          : {}),
    },
    timeout: 30000,
  });

  client.interceptors.response.use(
    (r) => r,
    async (err) => {
      if (err.response?.status >= 500) {
        const retryCount = err.config?.retryCount ?? 0;
        if (retryCount < 1) {
          err.config.retryCount = 1;
          await new Promise((r) => setTimeout(r, 1000));
          return client(err.config);
        }
      }
      return Promise.reject(err);
    }
  );

  if (overrides?.debug) {
    client.interceptors.request.use((config) => {
      console.error('[DEBUG]', config.method?.toUpperCase(), config.url, config.params);
      return config;
    });
    client.interceptors.response.use(
      (r) => {
        console.error('[DEBUG]', r.status, r.data ? '(body present)' : '');
        return r;
      },
      (e) => {
        console.error('[DEBUG]', e.response?.status, e.response?.data);
        return Promise.reject(e);
      }
    );
  }

  return client;
}
