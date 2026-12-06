

import type { AuthUser } from './types';

// ── API Configuration ─────────────────────────────────────────────

export const API_BASE =
  import.meta.env.VITE_API_BASE ||
  'https://dilicart-organized-v2-1.onrender.com/api';
let _token: string | null = null;

export function setToken(token: string | null) {
  _token = token;
}

export function getToken() {
  return _token;
}

// ── Common API Fetch Function ─────────────────────────────────────

async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<{ ok: boolean; data: T; status: number }> {

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',

    ...(_token
      ? { Authorization: `Bearer ${_token}` }
      : {}),

    ...(options.headers as Record<string, string>),
  };

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  const data = await response.json().catch(() => ({}));

  return {
    ok: response.ok,
    data: data as T,
    status: response.status,
  };
}

// ── Authentication ───────────────────────────────────────────────

export async function login(
  email: string,
  password: string
): Promise<AuthUser> {

  try {

    const response = await apiFetch<{
      success: boolean;
      message: string;
      data: {
        user: AuthUser;
        accessToken: string;
        role: string;
      };
    }>('/auth/login', {

      method: 'POST',

      body: JSON.stringify({
        email: email.toLowerCase().trim(),
        password,
      }),

    });

    if (!response.ok) {

      const errorData = response.data as {
        message?: string;
      };

      throw new Error(
        errorData.message || 'Invalid email or password.'
      );
    }

    const result = response.data.data;

    if (!result?.user || !result?.accessToken) {
      throw new Error('Invalid server response.');
    }

    // Save authentication token
    setToken(result.accessToken);

    // Return authenticated MongoDB user
    return result.user;

  } catch (error: unknown) {

    if (error instanceof TypeError) {
      throw new Error(
        'Unable to connect to server. Please check your internet connection or try again later.'
      );
    }

    throw error;
  }
}

// ── Logout ────────────────────────────────────────────────────────

export async function logout(): Promise<void> {

  try {
    await apiFetch('/auth/logout', {
      method: 'POST',
    });
  } catch (error) {
    console.error('Logout API error:', error);
  }

  setToken(null);
}

// ── Admin APIs ────────────────────────────────────────────────────

export async function fetchAdminStats() {

  try {

    const response = await apiFetch<{
      data: unknown;
    }>('/admin/dashboard/stats');

    if (response.ok) {
      return response.data;
    }

    return null;

  } catch {
    return null;
  }
}

// Get all employees

export async function fetchAdminEmployees() {

  try {

    const response = await apiFetch<{
      data: {
        employees: unknown[];
      };
    }>('/admin/employees');

    if (response.ok) {
      return response.data.data.employees;
    }

    return null;

  } catch {
    return null;
  }
}

// Create employee

export async function createEmployee(
  data: Record<string, string>
) {

  return await apiFetch('/admin/employees', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

// Update employee status

export async function updateEmployeeStatus(
  id: string,
  status: 'active' | 'inactive'
) {

  return await apiFetch(
    `/admin/employees/${id}/status`,
    {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }
  );
}

// Delete employee

export async function deleteEmployeeById(id: string) {

  return await apiFetch(
    `/admin/employees/${id}`,
    {
      method: 'DELETE',
    }
  );
}

// Reset employee password

export async function resetEmployeePasswordById(
  id: string,
  newPassword: string
) {

  return await apiFetch(
    `/admin/employees/${id}/reset-password`,
    {
      method: 'PATCH',
      body: JSON.stringify({ newPassword }),
    }
  );
}

// Admin activity

export async function fetchAdminActivity() {

  try {

    const response = await apiFetch<{
      data: {
        activities: unknown[];
      };
    }>('/admin/activity');

    if (response.ok) {
      return response.data.data.activities;
    }

    return null;

  } catch {
    return null;
  }
}

// Admin transactions

export async function fetchAdminTransactions() {

  try {

    const response = await apiFetch<{
      data: {
        transactions: unknown[];
      };
    }>('/admin/transactions');

    if (response.ok) {
      return response.data.data.transactions;
    }

    return null;

  } catch {
    return null;
  }
}

// ── Employee APIs ─────────────────────────────────────────────────

// Employee profile

export async function fetchEmployeeProfile() {

  try {

    const response = await apiFetch<{
      data: {
        employee: unknown;
      };
    }>('/employee/profile');

    if (response.ok) {
      return response.data.data.employee;
    }

    return null;

  } catch {
    return null;
  }
}

// Update employee profile

export async function updateEmployeeProfile(
  data: { phone?: string }
) {

  return await apiFetch('/employee/profile', {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

// Employee tasks

export async function fetchEmployeeTasks() {

  try {

    const response = await apiFetch<{
      data: {
        tasks: unknown[];
      };
    }>('/employee/tasks');

    if (response.ok) {
      return response.data.data.tasks;
    }

    return null;

  } catch {
    return null;
  }
}

// Update task status

export async function updateTaskStatus(
  id: string,
  status: string
) {

  return await apiFetch(
    `/employee/tasks/${id}/status`,
    {
      method: 'PUT',
      body: JSON.stringify({ status }),
    }
  );
}

// Employee attendance

export async function fetchEmployeeAttendance() {

  try {

    const response = await apiFetch<{
      data: {
        records: unknown[];
      };
    }>('/employee/attendance');

    if (response.ok) {
      return response.data.data.records;
    }

    return null;

  } catch {
    return null;
  }
}

// Employee notifications

export async function fetchEmployeeNotifications() {

  try {

    const response = await apiFetch<{
      data: {
        notifications: unknown[];
        unreadCount: number;
      };
    }>('/employee/notifications');

    if (response.ok) {
      return response.data.data;
    }

    return null;

  } catch {
    return null;
  }
}

// Mark notification as read

export async function markNotificationAsRead(
  id: string
) {

  try {

    await apiFetch(
      `/employee/notifications/${id}/read`,
      {
        method: 'PATCH',
      }
    );

  } catch (error) {
    console.error('Notification update failed:', error);
  }
}

// Mark all notifications as read

export async function markAllNotificationsRead() {

  try {

    await apiFetch(
      '/employee/notifications/read-all',
      {
        method: 'PATCH',
      }
    );

  } catch (error) {
    console.error('Notification update failed:', error);
  }
}

// Employee activity

export async function fetchEmployeeActivity() {

  try {

    const response = await apiFetch<{
      data: {
        activities: unknown[];
      };
    }>('/employee/activity');

    if (response.ok) {
      return response.data.data.activities;
    }

    return null;

  } catch {
    return null;
  }
}