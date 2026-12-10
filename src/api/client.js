import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'ks_access_token';
const REFRESH_KEY = 'ks_refresh_token';
const API_URL_KEY = 'ks_api_base_url';

export function getDefaultApiBase() {
  if (process.env.EXPO_PUBLIC_API_URL) return process.env.EXPO_PUBLIC_API_URL;
  if (Platform.OS === 'android') return 'http://10.0.2.2:4000/api/v1';
  return 'http://localhost:4000/api/v1';
}

let cachedBase = getDefaultApiBase();
let refreshing = null;
let sessionListener = null;

export function setSessionChangeListener(fn) {
  sessionListener = fn;
}

export async function initApiBase() {
  try {
    const saved = await AsyncStorage.getItem(API_URL_KEY);
    if (saved && /^https?:\/\//i.test(saved)) {
      cachedBase = saved.replace(/\/+$/, '');
    }
  } catch {}
  return cachedBase;
}

export function getApiBase() {
  return cachedBase;
}

export async function setApiBase(nextUrl) {
  const clean = String(nextUrl || '').trim().replace(/\/+$/, '');
  if (!/^https?:\/\/.+/i.test(clean)) {
    throw new Error('Enter a valid URL like http://192.168.1.10:4000/api/v1');
  }
  cachedBase = clean;
  await AsyncStorage.setItem(API_URL_KEY, clean);
  return cachedBase;
}

async function setSecureItem(key, value) {
  if (Platform.OS === 'web') {
    await AsyncStorage.setItem(key, value);
    return;
  }
  await SecureStore.setItemAsync(key, value);
}

async function getSecureItem(key) {
  if (Platform.OS === 'web') {
    return AsyncStorage.getItem(key);
  }
  return SecureStore.getItemAsync(key);
}

async function removeSecureItem(key) {
  if (Platform.OS === 'web') {
    await AsyncStorage.removeItem(key);
    return;
  }
  await SecureStore.deleteItemAsync(key);
}

export async function getAccessToken() {
  return getSecureItem(TOKEN_KEY);
}

export async function saveSession(data) {
  if (data?.accessToken) await setSecureItem(TOKEN_KEY, data.accessToken);
  if (data?.refreshToken) await setSecureItem(REFRESH_KEY, data.refreshToken);
  sessionListener?.(data?.accessToken || '');
}

export async function clearSession() {
  await Promise.all([removeSecureItem(TOKEN_KEY), removeSecureItem(REFRESH_KEY)]);
  sessionListener?.('');
}

async function renewToken(failedToken) {
  if (!refreshing) {
    refreshing = (async () => {
      const current = await getSecureItem(TOKEN_KEY);
      if (current && current !== failedToken) return true;
      const refreshToken = await getSecureItem(REFRESH_KEY);
      if (!refreshToken) {
        await clearSession();
        return false;
      }
      const res = await fetch(`${cachedBase}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });
      if (res.status === 401) {
        await clearSession();
        return false;
      }
      if (!res.ok) throw new Error('Could not refresh session');
      await saveSession(await res.json());
      return true;
    })().finally(() => {
      refreshing = null;
    });
  }
  return refreshing;
}

export function friendlyError(err, fallback = 'Something went wrong. Please try again.') {
  const msg = String(err?.message || err || '').trim();
  if (!msg) return fallback;
  if (/network request failed|failed to fetch|networkerror|err_connection_refused/i.test(msg)) {
    return `Cannot reach KaamSang API (${cachedBase}). Check server or update API URL in Profile → Server Settings.`;
  }
  return msg;
}

export async function apiRequest(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (options.auth) {
    const token = await getAccessToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  if (options.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  const url = path.startsWith('http') ? path : `${cachedBase}${path}`;
  const failedToken = options.auth ? headers.Authorization?.replace(/^Bearer /, '') : null;

  let res = await fetch(url, {
    method: options.method || 'GET',
    headers,
    ...(options.body ? { body: typeof options.body === 'string' ? options.body : JSON.stringify(options.body) } : {}),
  });

  if (res.status === 401 && options.auth && (await renewToken(failedToken))) {
    const nextToken = await getAccessToken();
    if (nextToken) headers.Authorization = `Bearer ${nextToken}`;
    res = await fetch(url, {
      method: options.method || 'GET',
      headers,
      ...(options.body ? { body: typeof options.body === 'string' ? options.body : JSON.stringify(options.body) } : {}),
    });
  }

  const data = res.status === 204 ? {} : await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Request failed (${res.status})`);
  }
  return data;
}

export async function lookupMemberByCode(code) {
  const cleaned = String(code || '').trim().toUpperCase();
  if (!/^KS[A-Z0-9]{5,12}$/.test(cleaned)) {
    throw new Error('Enter a valid member code like KS9880668');
  }
  return apiRequest(`/users/code/${encodeURIComponent(cleaned)}`, { auth: true });
}

export async function searchMembers(query) {
  const q = String(query || '').trim();
  if (q.length < 2) return [];
  const res = await apiRequest(`/users/search?q=${encodeURIComponent(q)}`, { auth: true });
  return res.data || [];
}
