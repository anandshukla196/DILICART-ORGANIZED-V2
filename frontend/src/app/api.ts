/**
 * DiliCart Portal — API Service Layer
 *
 * Tries the real backend first. Falls back to demo/mock mode if the
 * backend is unreachable (e.g. running locally without the server).
 */

import { DEMO_CREDENTIALS } from './data';
import type { AuthUser } from './types';

export const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000/api';

let _token: string | null = null;

export function setToken(t: string | null) { _token = t; }
export function getToken() { return _token; }

async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<{ ok: boolean; data: T; status: number }> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(_token ? { Authorization: `Bearer ${_token}` } : {}),
    ...(options.headers as Record<string, string>),
  };
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, data, status: res.status };
}

// ── Auth ──────────────────────────────────────────────────────────────────────

export async function login(email: string, password: string): Promise<AuthUser> {
  // 1. Try real backend
  try {
    const res = await apiFetch<{ data: { user: AuthUser; accessToken: string } }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: email.toLowerCase().trim(), password }),
    });
    if (res.ok) {
      const { user, accessToken } = res.data.data;
      setToken(accessToken);
      return user;
    }
    const errData = res.data as { message?: string };
    throw new Error(errData.message || 'Login failed');
  } catch (err: unknown) {
    // If backend is unreachable (network error), fall back to demo credentials
    const isNetworkError =
      err instanceof TypeError && (err.message.includes('fetch') || err.message.includes('Failed'));
    if (!isNetworkError) throw err;
  }

  // 2. Demo fallback (no backend running)
  const match = DEMO_CREDENTIALS.find(
    (c) => c.email === email.toLowerCase().trim() && c.password === password
  );
  if (!match) throw new Error('Invalid email or password.');

  const demoUser: AuthUser = {
    id: match.id,
    name: match.name,
    email: match.email,
    role: match.role,
    employeeId: match.employeeId,
    department: match.department,
    position: match.position,
    phone: match.phone,
    joiningDate: match.joiningDate,
    avatarInitials: match.avatarInitials,
  };
  setToken('demo-token');
  return demoUser;
}

export async function logout(): Promise<void> {
  try {
    await apiFetch('/auth/logout', { method: 'POST' });
  } catch {}
  setToken(null);
}

// ── Admin ─────────────────────────────────────────────────────────────────────

export async function fetchAdminStats() {
  try {
    const res = await apiFetch<{ data: unknown }>('/admin/dashboard/stats');
    if (res.ok) return res.data;
  } catch {}
  return null;
}

export async function fetchAdminEmployees() {
  try {
    const res = await apiFetch<{ data: { employees: unknown[] } }>('/admin/employees');
    if (res.ok) return res.data.data.employees;
  } catch {}
  return null;
}

export async function createEmployee(data: Record<string, string>) {
  const res = await apiFetch<{ data: unknown }>('/admin/employees', {
    method: 'POST',
    body: JSON.stringify(data),
  });
  return res;
}

export async function updateEmployeeStatus(id: string, status: 'active' | 'inactive') {
  const res = await apiFetch(`/admin/employees/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
  return res;
}

export async function deleteEmployeeById(id: string) {
  const res = await apiFetch(`/admin/employees/${id}`, { method: 'DELETE' });
  return res;
}

export async function resetEmployeePasswordById(id: string, newPassword: string) {
  const res = await apiFetch(`/admin/employees/${id}/reset-password`, {
    method: 'PATCH',
    body: JSON.stringify({ newPassword }),
  });
  return res;
}

export async function fetchAdminActivity() {
  try {
    const res = await apiFetch<{ data: { activities: unknown[] } }>('/admin/activity');
    if (res.ok) return res.data.data.activities;
  } catch {}
  return null;
}

export async function fetchAdminTransactions() {
  try {
    const res = await apiFetch<{ data: { transactions: unknown[] } }>('/admin/transactions');
    if (res.ok) return res.data.data.transactions;
  } catch {}
  return null;
}

// ── Employee ──────────────────────────────────────────────────────────────────

export async function fetchEmployeeProfile() {
  try {
    const res = await apiFetch<{ data: { employee: unknown } }>('/employee/profile');
    if (res.ok) return res.data.data.employee;
  } catch {}
  return null;
}

export async function updateEmployeeProfile(data: { phone?: string }) {
  const res = await apiFetch('/employee/profile', {
    method: 'PUT',
    body: JSON.stringify(data),
  });
  return res;
}

export async function fetchEmployeeTasks() {
  try {
    const res = await apiFetch<{ data: { tasks: unknown[] } }>('/employee/tasks');
    if (res.ok) return res.data.data.tasks;
  } catch {}
  return null;
}

export async function updateTaskStatus(id: string, status: string) {
  const res = await apiFetch(`/employee/tasks/${id}/status`, {
    method: 'PUT',
    body: JSON.stringify({ status }),
  });
  return res;
}

export async function fetchEmployeeAttendance() {
  try {
    const res = await apiFetch<{ data: { records: unknown[] } }>('/employee/attendance');
    if (res.ok) return res.data.data.records;
  } catch {}
  return null;
}

export async function fetchEmployeeNotifications() {
  try {
    const res = await apiFetch<{ data: { notifications: unknown[]; unreadCount: number } }>('/employee/notifications');
    if (res.ok) return res.data.data;
  } catch {}
  return null;
}

export async function markNotificationAsRead(id: string) {
  try {
    await apiFetch(`/employee/notifications/${id}/read`, { method: 'PATCH' });
  } catch {}
}

export async function markAllNotificationsRead() {
  try {
    await apiFetch('/employee/notifications/read-all', { method: 'PATCH' });
  } catch {}
}

export async function fetchEmployeeActivity() {
  try {
    const res = await apiFetch<{ data: { activities: unknown[] } }>('/employee/activity');
    if (res.ok) return res.data.data.activities;
  } catch {}
  return null;
}
