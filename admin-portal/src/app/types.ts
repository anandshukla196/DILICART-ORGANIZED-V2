export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'employee';
  employeeId?: string;
  department?: string;
  position?: string;
  phone?: string;
  joiningDate?: string;
  avatarInitials?: string;
}

export interface Employee {
  id: string;
  name: string;
  employeeId: string;
  email: string;
  phone: string;
  department: string;
  position: string;
  joiningDate: string;
  status: 'active' | 'inactive';
  lastLogin: string;
  password: string;
}

export interface Activity {
  id: string;
  employeeId: string;
  employeeName: string;
  action: 'Login' | 'Logout' | 'Task completed' | 'Attendance marked' | 'Profile updated' | 'Password changed';
  timestamp: string;
  details: string;
  icon: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'in-progress' | 'completed';
  dueDate: string;
  priority: 'low' | 'medium' | 'high';
  assignedBy: string;
}

export interface AttendanceRecord {
  id: string;
  date: string;
  checkIn: string;
  checkOut: string;
  status: 'present' | 'absent' | 'late' | 'half-day';
  hoursWorked: number;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'alert';
  timestamp: string;
  read: boolean;
}

export interface Transaction {
  id: string;
  orderId: string;
  customer: string;
  amount: number;
  method: 'GCash' | 'Cash on Delivery' | 'Credit Card' | 'Maya';
  status: 'completed' | 'pending' | 'refunded' | 'failed';
  date: string;
}

export type AdminSection =
  | 'dashboard'
  | 'employees'
  | 'add-employee'
  | 'employee-activity'
  | 'products'
  | 'orders'
  | 'transactions'
  | 'revenue'
  | 'settings';

export type EmployeeSection =
  | 'dashboard'
  | 'profile'
  | 'tasks'
  | 'attendance'
  | 'notifications'
  | 'activity';
