import { AUTH_TOKEN_STORAGE_KEY } from '../utils/navigationState';
import { handleOfflineRequest } from './offlineFallback';

const API_BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

function getStoredAuthToken() {
  try {
    return localStorage.getItem(AUTH_TOKEN_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

function isCapacitorNativeRuntime() {
  return (
    typeof window !== 'undefined' &&
    Boolean(window.Capacitor?.isNativePlatform?.() || window.location?.protocol === 'capacitor:')
  );
}

async function tryOfflineOrThrow(endpoint, options, fallbackError) {
  const offlineResult = await handleOfflineRequest(endpoint, options);
  if (offlineResult !== null) {
    return offlineResult;
  }
  throw fallbackError;
}

async function request(endpoint, options = {}) {
  const normalizedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const url = `${API_BASE}${normalizedEndpoint}`;
  const token = getStoredAuthToken();
  const isFormData = options.body instanceof FormData;

  // In standalone Android APK without a configured remote VITE_API_URL,
  // avoid hitting Capacitor's local WebView asset server (/api -> index.html) directly.
  if (isCapacitorNativeRuntime() && !import.meta.env.VITE_API_URL) {
    const offlineResult = await handleOfflineRequest(normalizedEndpoint, options);
    if (offlineResult !== null) {
      return offlineResult;
    }
  }

  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  let response;
  let payload = null;

  try {
    response = await fetch(url, {
      ...options,
      headers,
    });
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      payload = await response.json().catch(() => null);
    }
  } catch (networkErr) {
    return tryOfflineOrThrow(normalizedEndpoint, options, networkErr);
  }

  // If the server returned non-JSON (e.g. WebView HTML fallback or 404/502 proxy error), use offline store
  if (!payload && (!response.ok || response.status === 200)) {
    const offlineResult = await handleOfflineRequest(normalizedEndpoint, options);
    if (offlineResult !== null) {
      return offlineResult;
    }
  }

  if (!response.ok) {
    if (response.status === 401 && token && typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('stageva:unauthorized', {
          detail: { message: payload?.message || 'Session expired. Please sign in again.' },
        })
      );
    }
    const message =
      (payload && payload.message) || `Request failed with status ${response.status}`;
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  return payload;
}

export const apiClient = {
  get: (endpoint) => request(endpoint, { method: 'GET' }),
  post: (endpoint, body, options = {}) =>
    request(endpoint, {
      method: 'POST',
      body: body instanceof FormData ? body : JSON.stringify(body),
      ...options,
    }),
  put: (endpoint, body, options = {}) =>
    request(endpoint, {
      method: 'PUT',
      body: body instanceof FormData ? body : JSON.stringify(body),
      ...options,
    }),
  patch: (endpoint, body, options = {}) =>
    request(endpoint, {
      method: 'PATCH',
      body: body instanceof FormData ? body : JSON.stringify(body),
      ...options,
    }),
  delete: (endpoint) => request(endpoint, { method: 'DELETE' }),
};
