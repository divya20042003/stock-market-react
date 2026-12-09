import { API_BASE } from './api';

const TOKEN_KEY = 'pm_admin_token';
const USER_KEY = 'pm_admin_user';

export function getAuthToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getAuthUser() {
  return localStorage.getItem(USER_KEY) || 'Admin';
}

export function setAuthSession(token, username = 'admin') {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, username);
}

export function clearAuthSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export async function authFetch(url, options = {}) {
  const token = getAuthToken();
  const headers = new Headers(options.headers || {});
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  const response = await fetch(url, { ...options, headers });
  if (response.status === 401) {
    clearAuthSession();
    window.dispatchEvent(new CustomEvent('pm:unauthorized'));
  }
  return response;
}

export async function verifySession() {
  const token = getAuthToken();
  if (!token) return false;
  try {
    const res = await fetch(`${API_BASE}/auth/verify`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.status === 401) {
      clearAuthSession();
      return false;
    }
    return res.ok;
  } catch {
    return true;
  }
}
