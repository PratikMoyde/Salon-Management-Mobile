import axios, {type AxiosError, type InternalAxiosRequestConfig} from 'axios';
import {notifySessionExpired} from '../constants/events';
import {env} from '../config/env';
import {clearStoredToken, getStoredToken} from '../utils/storage.util';

/**
 * Central Axios client for all backend REST calls.
 */
export const apiClient = axios.create({
  baseURL: env.API_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

export function isAuthLoginRequest(
  config: InternalAxiosRequestConfig | undefined,
): boolean {
  const url = config?.url ?? '';
  return url.includes('/auth/login');
}

/** Clears the JWT and notifies AuthContext. */
export async function handleSessionExpired(): Promise<void> {
  await clearStoredToken();
  notifySessionExpired();
}

apiClient.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
  const token = await getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  response => response,
  async (error: AxiosError) => {
    if (error.response?.status === 401 && !isAuthLoginRequest(error.config)) {
      await handleSessionExpired();
    }
    return Promise.reject(error);
  },
);
