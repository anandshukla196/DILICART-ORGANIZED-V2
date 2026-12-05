import type { Employee, Activity, Task, AttendanceRecord, Notification, Transaction } from './types';

export const DEMO_CREDENTIALS = [
  { email: 'admin@dilicart.com', password: 'Admin@123', role: 'admin' as const, name: 'Rizal Bautista', id: 'admin-001', avatarInitials: 'RB' },
  { email: 'maria@dilicart.com', password: 'Maria@123', role: 'employee' as const, name: 'Maria Santos', id: '1', employeeId: 'EMP001', department: 'Operations', position: 'Operations Manager', phone: '+63 912 345 6789', joiningDate: '2022-03-15', avatarInitials: 'MS' },
  { email: 'juan@dilicart.com', password: 'Juan@123', role: 'employee' as const, name: 'Juan dela Cruz', id: '2', employeeId: 'EMP002', department: 'Sales', position: 'Sales Representative', phone: '+63 917 654 3210', joiningDate: '2022-07-01', avatarInitials: 'JC' },
  { email: 'ana@dilicart.com', password: 'Ana@123', role: 'employee' as const, name: 'Ana Reyes', id: '3', employeeId: 'EMP003', department: 'Marketing', position: 'Marketing Specialist', phone: '+63 918 111 2222', joiningDate: '2023-01-10', avatarInitials: 'AR' },
];

export const mockEmployees: Employee[] = [
  { id: '1', name: 'Maria Santos', employeeId: 'EMP001', email: 'maria@dilicart.com', phone: '+63 912 345 6789', department: 'Operations', position: 'Operations Manager', joiningDate: '2022-03-15', status: 'active', lastLogin: 'Jan 15, 2024 — 9:23 AM', password: 'Maria@123' },
  { id: '2', name: 'Juan dela Cruz', employeeId: 'EMP002', email: 'juan@dilicart.com', phone: '+63 917 654 3210', department: 'Sales', position: 'Sales Representative', joiningDate: '2022-07-01', status: 'active', lastLogin: 'Jan 14, 2024 — 2:45 PM', password: 'Juan@123' },
  { id: '3', name: 'Ana Reyes', employeeId: 'EMP003', email: 'ana@dilicart.com', phone: '+63 918 111 2222', department: 'Marketing', position: 'Marketing Specialist', joiningDate: '2023-01-10', status: 'active', lastLogin: 'Jan 15, 2024 — 8:12 AM', password: 'Ana@123' },
  { id: '4', name: 'Carlo Mendoza', employeeId: 'EMP004', email: 'carlo@dilicart.com', phone: '+63 919 333 4444', department: 'IT', position: 'System Administrator', joiningDate: '2021-11-20', status: 'inactive', lastLogin: 'Jan 10, 2024 — 11:30 AM', password: 'Carlo@123' },
  { id: '5', name: 'Liza Torres', employeeId: 'EMP005', email: 'liza@dilicart.com', phone: '+63 915 555 6666', department: 'Finance', position: 'Accountant', joiningDate: '2023-06-05', status: 'active', lastLogin: 'Jan 15, 2024 — 10:05 AM', password: 'Liza@123' },
  { id: '6', name: 'Rodel Fernandez', employeeId: 'EMP006', email: 'rodel@dilicart.com', phone: '+63 916 777 8888', department: 'Logistics', position: 'Delivery Coordinator', joiningDate: '2023-09-12', status: 'active', lastLogin: 'Jan 15, 2024 — 7:45 AM', password: 'Rodel@123' },
  { id: '7', name: 'Grace Villanueva', employeeId: 'EMP007', email: 'grace@dilicart.com', phone: '+63 920 999 0000', department: 'Customer Service', position: 'CS Representative', joiningDate: '2022-04-18', status: 'active', lastLogin: 'Jan 14, 2024 — 5:00 PM', password: 'Grace@123' },
  { id: '8', name: 'Mark Aguilar', employeeId: 'EMP008', email: 'mark@dilicart.com', phone: '+63 921 112 3456', department: 'Sales', position: 'Senior Sales Officer', joiningDate: '2021-06-08', status: 'inactive', lastLogin: 'Jan 05, 2024 — 3:20 PM', password: 'Mark@123' },
];

export const mockActivities: Activity[] = [
  { id: '1', employeeId: 'EMP001', employeeName: 'Maria Santos', action: 'Login', timestamp: 'Jan 15, 2024 — 9:23 AM', details: 'Logged in from Chrome on Windows', icon: '🔓' },
  { id: '2', employeeId: 'EMP002', employeeName: 'Juan dela Cruz', action: 'Task completed', timestamp: 'Jan 15, 2024 — 9:15 AM', details: 'Completed: Process Q4 Orders', icon: '✅' },
  { id: '3', employeeId: 'EMP003', employeeName: 'Ana Reyes', action: 'Login', timestamp: 'Jan 15, 2024 — 8:12 AM', details: 'Logged in from Safari on macOS', icon: '🔓' },
  { id: '4', employeeId: 'EMP005', employeeName: 'Liza Torres', action: 'Attendance marked', timestamp: 'Jan 15, 2024 — 8:00 AM', details: 'Check-in at 8:00 AM', icon: '📅' },
  { id: '5', employeeId: 'EMP006', employeeName: 'Rodel Fernandez', action: 'Login', timestamp: 'Jan 15, 2024 — 7:45 AM', details: 'Logged in from Mobile App', icon: '🔓' },
  { id: '6', employeeId: 'EMP001', employeeName: 'Maria Santos', action: 'Profile updated', timestamp: 'Jan 14, 2024 — 3:30 PM', details: 'Updated phone number', icon: '👤' },
  { id: '7', employeeId: 'EMP002', employeeName: 'Juan dela Cruz', action: 'Logout', timestamp: 'Jan 14, 2024 — 6:00 PM', details: 'Session ended', icon: '🔒' },
  { id: '8', employeeId: 'EMP007', employeeName: 'Grace Villanueva', action: 'Task completed', timestamp: 'Jan 14, 2024 — 4:45 PM', details: 'Completed: Monthly Customer Report', icon: '✅' },
  { id: '9', employeeId: 'EMP003', employeeName: 'Ana Reyes', action: 'Attendance marked', timestamp: 'Jan 14, 2024 — 5:30 PM', details: 'Check-out at 5:30 PM', icon: '📅' },
  { id: '10', employeeId: 'EMP005', employeeName: 'Liza Torres', action: 'Password changed', timestamp: 'Jan 13, 2024 — 2:00 PM', details: 'Password updated successfully', icon: '🔑' },
];

export const mockTasks: Record<string, Task[]> = {
  EMP001: [
    { id: 't1', title: 'Process Q1 Pending Orders', description: 'Review and process all pending Q1 orders from the operations queue', status: 'in-progress', dueDate: '2024-02-15', priority: 'high', assignedBy: 'Admin' },
    { id: 't2', title: 'Update Product Inventory', description: 'Audit and update stock levels in the warehouse management system', status: 'pending', dueDate: '2024-02-20', priority: 'medium', assignedBy: 'Admin' },
    { id: 't3', title: 'Q4 Customer Satisfaction Report', description: 'Compile and submit the Q4 2023 customer satisfaction report', status: 'completed', dueDate: '2024-01-31', priority: 'low', assignedBy: 'Admin' },
    { id: 't4', title: 'Vendor Coordination Meeting', description: 'Schedule and coordinate meetings with top 5 vendors for Q1 review', status: 'pending', dueDate: '2024-02-28', priority: 'medium', assignedBy: 'Admin' },
  ],
  EMP002: [
    { id: 't5', title: 'Q4 Sales Report Finalization', description: 'Finalize Q4 2023 sales numbers and submit to management', status: 'completed', dueDate: '2024-01-20', priority: 'high', assignedBy: 'Admin' },
    { id: 't6', title: 'New Client Outreach Campaign', description: 'Contact and qualify 20 potential clients in Metro Manila', status: 'in-progress', dueDate: '2024-02-28', priority: 'medium', assignedBy: 'Admin' },
    { id: 't7', title: 'Product Demo Preparation', description: 'Prepare product demo materials for the February client presentation', status: 'pending', dueDate: '2024-02-10', priority: 'high', assignedBy: 'Admin' },
  ],
  EMP003: [
    { id: 't8', title: 'Social Media Content Calendar', description: 'Create content calendar for Q1 2024 social media posts', status: 'completed', dueDate: '2024-01-10', priority: 'medium', assignedBy: 'Admin' },
    { id: 't9', title: 'Email Marketing Campaign', description: 'Design and launch the Valentines Day email campaign', status: 'in-progress', dueDate: '2024-02-07', priority: 'high', assignedBy: 'Admin' },
  ],
};

export const mockAttendance: Record<string, AttendanceRecord[]> = {
  EMP001: [
    { id: 'a1', date: '2024-01-15', checkIn: '9:00 AM', checkOut: '6:00 PM', status: 'present', hoursWorked: 9 },
    { id: 'a2', date: '2024-01-14', checkIn: '9:15 AM', checkOut: '6:00 PM', status: 'late', hoursWorked: 8.75 },
    { id: 'a3', date: '2024-01-13', checkIn: '9:00 AM', checkOut: '6:00 PM', status: 'present', hoursWorked: 9 },
    { id: 'a4', date: '2024-01-12', checkIn: '-', checkOut: '-', status: 'absent', hoursWorked: 0 },
    { id: 'a5', date: '2024-01-11', checkIn: '9:00 AM', checkOut: '6:00 PM', status: 'present', hoursWorked: 9 },
    { id: 'a6', date: '2024-01-10', checkIn: '9:00 AM', checkOut: '1:00 PM', status: 'half-day', hoursWorked: 4 },
    { id: 'a7', date: '2024-01-09', checkIn: '9:00 AM', checkOut: '6:00 PM', status: 'present', hoursWorked: 9 },
    { id: 'a8', date: '2024-01-08', checkIn: '9:00 AM', checkOut: '6:00 PM', status: 'present', hoursWorked: 9 },
  ],
  EMP002: [
    { id: 'a9', date: '2024-01-15', checkIn: '8:45 AM', checkOut: '5:45 PM', status: 'present', hoursWorked: 9 },
    { id: 'a10', date: '2024-01-14', checkIn: '9:00 AM', checkOut: '6:00 PM', status: 'present', hoursWorked: 9 },
    { id: 'a11', date: '2024-01-13', checkIn: '-', checkOut: '-', status: 'absent', hoursWorked: 0 },
    { id: 'a12', date: '2024-01-12', checkIn: '9:00 AM', checkOut: '6:00 PM', status: 'present', hoursWorked: 9 },
    { id: 'a13', date: '2024-01-11', checkIn: '9:00 AM', checkOut: '6:00 PM', status: 'present', hoursWorked: 9 },
  ],
};

export const mockNotifications: Record<string, Notification[]> = {
  EMP001: [
    { id: 'n1', title: 'New Task Assigned', message: 'You have been assigned: "Vendor Coordination Meeting". Due date: Feb 28, 2024.', type: 'info', timestamp: 'Jan 15, 2024 — 10:00 AM', read: false },
    { id: 'n2', title: 'Attendance Reminder', message: 'You have not marked attendance for today. Please check in.', type: 'warning', timestamp: 'Jan 15, 2024 — 9:00 AM', read: false },
    { id: 'n3', title: 'Task Approved', message: 'Your Q4 Customer Satisfaction Report has been reviewed and approved.', type: 'success', timestamp: 'Jan 14, 2024 — 4:30 PM', read: true },
    { id: 'n4', title: 'System Update', message: 'DiliCart system maintenance scheduled for Jan 20, 2024 from 2:00–4:00 AM.', type: 'alert', timestamp: 'Jan 13, 2024 — 9:00 AM', read: true },
  ],
  EMP002: [
    { id: 'n5', title: 'Q4 Report Approved', message: 'Your Q4 Sales Report has been submitted and approved by management.', type: 'success', timestamp: 'Jan 15, 2024 — 11:00 AM', read: false },
    { id: 'n6', title: 'Meeting Tomorrow', message: 'Reminder: Sales team meeting tomorrow at 9:00 AM in Conference Room B.', type: 'info', timestamp: 'Jan 14, 2024 — 3:00 PM', read: true },
  ],
  EMP003: [
    { id: 'n7', title: 'Campaign Approved', message: 'The Valentines Day email campaign design has been approved. Proceed to launch.', type: 'success', timestamp: 'Jan 15, 2024 — 8:30 AM', read: false },
    { id: 'n8', title: 'Content Calendar', message: 'Please submit the February social media content calendar by Jan 25, 2024.', type: 'warning', timestamp: 'Jan 12, 2024 — 2:00 PM', read: true },
  ],
};

export const mockTransactions: Transaction[] = [
  { id: 'TXN-2024-001', orderId: 'ORD-2024-089', customer: 'Lorelie Aquino', amount: 2450, method: 'GCash', status: 'completed', date: 'Jan 15, 2024' },
  { id: 'TXN-2024-002', orderId: 'ORD-2024-088', customer: 'Roberto Castillo', amount: 1890, method: 'Cash on Delivery', status: 'completed', date: 'Jan 15, 2024' },
  { id: 'TXN-2024-003', orderId: 'ORD-2024-087', customer: 'Patricia Tan', amount: 5600, method: 'Credit Card', status: 'completed', date: 'Jan 14, 2024' },
  { id: 'TXN-2024-004', orderId: 'ORD-2024-086', customer: 'Ferdinand Lim', amount: 3200, method: 'Maya', status: 'pending', date: 'Jan 14, 2024' },
  { id: 'TXN-2024-005', orderId: 'ORD-2024-085', customer: 'Carmen Uy', amount: 1500, method: 'GCash', status: 'refunded', date: 'Jan 13, 2024' },
  { id: 'TXN-2024-006', orderId: 'ORD-2024-084', customer: 'Eduardo Ramos', amount: 4100, method: 'Credit Card', status: 'completed', date: 'Jan 13, 2024' },
  { id: 'TXN-2024-007', orderId: 'ORD-2024-083', customer: 'Florencia Mapa', amount: 980, method: 'Cash on Delivery', status: 'failed', date: 'Jan 12, 2024' },
  { id: 'TXN-2024-008', orderId: 'ORD-2024-082', customer: 'Gideon Cruz', amount: 7200, method: 'Credit Card', status: 'completed', date: 'Jan 12, 2024' },
  { id: 'TXN-2024-009', orderId: 'ORD-2024-081', customer: 'Helena de Leon', amount: 2100, method: 'Maya', status: 'completed', date: 'Jan 11, 2024' },
  { id: 'TXN-2024-010', orderId: 'ORD-2024-080', customer: 'Ignacio Perez', amount: 3750, method: 'GCash', status: 'completed', date: 'Jan 11, 2024' },
];

export const revenueData = [
  { month: 'Jan', revenue: 245000, orders: 412 },
  { month: 'Feb', revenue: 289000, orders: 487 },
  { month: 'Mar', revenue: 312000, orders: 523 },
  { month: 'Apr', revenue: 278000, orders: 468 },
  { month: 'May', revenue: 356000, orders: 601 },
  { month: 'Jun', revenue: 389000, orders: 655 },
  { month: 'Jul', revenue: 421000, orders: 709 },
  { month: 'Aug', revenue: 398000, orders: 670 },
  { month: 'Sep', revenue: 445000, orders: 748 },
  { month: 'Oct', revenue: 467000, orders: 785 },
  { month: 'Nov', revenue: 512000, orders: 862 },
  { month: 'Dec', revenue: 589000, orders: 990 },
];

export const DEPARTMENTS = ['Operations', 'Sales', 'Marketing', 'IT', 'Finance', 'Logistics', 'Customer Service', 'HR'];
export const API_BASE = 'https://felicity-dilicart.onrender.com/api';
