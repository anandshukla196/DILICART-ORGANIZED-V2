/**
 * DiliCart Portal — Auth Utility
 * Handles JWT token storage, role-based redirects, and session guards.
 * Tokens are stored in memory (primary) + sessionStorage (tab persistence).
 * Do NOT use localStorage for JWT in production — use httpOnly cookies via backend.
 */

const Auth = (() => {
  const TOKEN_KEY = 'dc_access_token';
  const USER_KEY  = 'dc_user';
  const API_BASE  = window.DC_API_BASE || 'http://localhost:5000/api';

  // ── Token storage ───────────────────────────────────────────────────────────

  function setSession(token, user) {
    sessionStorage.setItem(TOKEN_KEY, token);
    sessionStorage.setItem(USER_KEY, JSON.stringify(user));
  }

  function clearSession() {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
  }

  function getToken() {
    return sessionStorage.getItem(TOKEN_KEY);
  }

  function getUser() {
    try {
      return JSON.parse(sessionStorage.getItem(USER_KEY));
    } catch {
      return null;
    }
  }

  function isLoggedIn() {
    return !!(getToken() && getUser());
  }

  // ── Route guards ────────────────────────────────────────────────────────────

  function requireLogin() {
    if (!isLoggedIn()) {
      window.location.replace('/login.html');
      return false;
    }
    return true;
  }

  function requireAdminRole() {
    if (!requireLogin()) return false;
    const user = getUser();
    if (user.role !== 'admin') {
      console.warn(`[DiliCart] Access denied: ${user.email} (${user.role}) tried to access admin page.`);
      window.location.replace('/employee.html');
      return false;
    }
    return true;
  }

  function requireEmployeeRole() {
    if (!requireLogin()) return false;
    const user = getUser();
    if (user.role !== 'employee') {
      window.location.replace('/admin.html');
      return false;
    }
    return true;
  }

  // ── API helpers ─────────────────────────────────────────────────────────────

  async function apiFetch(path, options = {}) {
    const token = getToken();
    const headers = {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    };
    const res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
      credentials: 'include',
    });
    const data = await res.json();
    if (res.status === 401) {
      clearSession();
      window.location.replace('/login.html');
      throw new Error('Session expired');
    }
    return { ok: res.ok, status: res.status, data };
  }

  // ── Login ────────────────────────────────────────────────────────────────────

  async function login(email, password) {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email: email.toLowerCase().trim(), password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Login failed');
    setSession(data.data.accessToken, data.data.user);
    return data.data;
  }

  // ── Logout ────────────────────────────────────────────────────────────────────

  async function logout() {
    try {
      await apiFetch('/auth/logout', { method: 'POST' });
    } catch {}
    clearSession();
    window.location.replace('/login.html');
  }

  return { login, logout, getToken, getUser, isLoggedIn, requireLogin, requireAdminRole, requireEmployeeRole, apiFetch };
})();

window.Auth = Auth;
