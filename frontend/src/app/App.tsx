import { useState } from 'react';
import LoginPage from './LoginPage';
import AdminPortal from './admin/AdminPortal';
import EmployeePortal from './employee/EmployeePortal';
import type { AuthUser } from './types';
import { logout as apiLogout, setToken } from './api';

export default function App() {
  const [user, setUser] = useState<AuthUser | null>(null);

  const handleLogout = async () => {
    await apiLogout();
    setToken(null);
    setUser(null);
  };

  if (!user) return <LoginPage onLogin={setUser} />;
  if (user.role === 'admin') return <AdminPortal user={user} onLogout={handleLogout} />;
  return <EmployeePortal user={user} onLogout={handleLogout} />;
}
