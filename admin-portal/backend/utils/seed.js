/**
 * Seed script — run ONCE to create the admin user + demo employees
 * Usage: node utils/seed.js
 */
require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const User = require('../models/User');
const Task = require('../models/Task');
const Attendance = require('../models/Attendance');
const Notification = require('../models/Notification');
const Transaction = require('../models/Transaction');
const Activity = require('../models/Activity');

const employees = [
  { name: 'Maria Santos',    employeeId: 'EMP001', email: 'maria@dilicart.com',  password: 'Maria@123',  phone: '+63 912 345 6789', department: 'Operations',       position: 'Operations Manager',    joiningDate: '2022-03-15', status: 'active' },
  { name: 'Juan dela Cruz',  employeeId: 'EMP002', email: 'juan@dilicart.com',   password: 'Juan@123',   phone: '+63 917 654 3210', department: 'Sales',            position: 'Sales Representative',  joiningDate: '2022-07-01', status: 'active' },
  { name: 'Ana Reyes',       employeeId: 'EMP003', email: 'ana@dilicart.com',    password: 'Ana@123',    phone: '+63 918 111 2222', department: 'Marketing',        position: 'Marketing Specialist',  joiningDate: '2023-01-10', status: 'active' },
  { name: 'Carlo Mendoza',   employeeId: 'EMP004', email: 'carlo@dilicart.com',  password: 'Carlo@123',  phone: '+63 919 333 4444', department: 'IT',               position: 'System Administrator',  joiningDate: '2021-11-20', status: 'inactive' },
  { name: 'Liza Torres',     employeeId: 'EMP005', email: 'liza@dilicart.com',   password: 'Liza@123',   phone: '+63 915 555 6666', department: 'Finance',          position: 'Accountant',            joiningDate: '2023-06-05', status: 'active' },
  { name: 'Rodel Fernandez', employeeId: 'EMP006', email: 'rodel@dilicart.com',  password: 'Rodel@123',  phone: '+63 916 777 8888', department: 'Logistics',        position: 'Delivery Coordinator',  joiningDate: '2023-09-12', status: 'active' },
  { name: 'Grace Villanueva',employeeId: 'EMP007', email: 'grace@dilicart.com',  password: 'Grace@123',  phone: '+63 920 999 0000', department: 'Customer Service', position: 'CS Representative',     joiningDate: '2022-04-18', status: 'active' },
  { name: 'Mark Aguilar',    employeeId: 'EMP008', email: 'mark@dilicart.com',   password: 'Mark@123',   phone: '+63 921 112 3456', department: 'Sales',            position: 'Senior Sales Officer',  joiningDate: '2021-06-08', status: 'inactive' },
];

const transactions = [
  { transactionId: 'TXN-2024-001', orderId: 'ORD-2024-089', customer: 'Lorelie Aquino',   amount: 2450,  method: 'GCash',           status: 'completed' },
  { transactionId: 'TXN-2024-002', orderId: 'ORD-2024-088', customer: 'Roberto Castillo', amount: 1890,  method: 'Cash on Delivery', status: 'completed' },
  { transactionId: 'TXN-2024-003', orderId: 'ORD-2024-087', customer: 'Patricia Tan',     amount: 5600,  method: 'Credit Card',      status: 'completed' },
  { transactionId: 'TXN-2024-004', orderId: 'ORD-2024-086', customer: 'Ferdinand Lim',    amount: 3200,  method: 'Maya',             status: 'pending' },
  { transactionId: 'TXN-2024-005', orderId: 'ORD-2024-085', customer: 'Carmen Uy',        amount: 1500,  method: 'GCash',            status: 'refunded' },
  { transactionId: 'TXN-2024-006', orderId: 'ORD-2024-084', customer: 'Eduardo Ramos',    amount: 4100,  method: 'Credit Card',      status: 'completed' },
  { transactionId: 'TXN-2024-007', orderId: 'ORD-2024-083', customer: 'Florencia Mapa',   amount: 980,   method: 'Cash on Delivery', status: 'failed' },
  { transactionId: 'TXN-2024-008', orderId: 'ORD-2024-082', customer: 'Gideon Cruz',      amount: 7200,  method: 'Credit Card',      status: 'completed' },
  { transactionId: 'TXN-2024-009', orderId: 'ORD-2024-081', customer: 'Helena de Leon',   amount: 2100,  method: 'Maya',             status: 'completed' },
  { transactionId: 'TXN-2024-010', orderId: 'ORD-2024-080', customer: 'Ignacio Perez',    amount: 3750,  method: 'GCash',            status: 'completed' },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB connected for seeding...');

    // Clear existing data (non-destructive: skip if data exists)
    const existingAdmin = await User.findOne({ email: process.env.ADMIN_EMAIL || 'admin@dilicart.com' });
    if (existingAdmin) {
      console.log('Admin already exists. Skipping admin creation.');
    } else {
      await User.create({
        name: process.env.ADMIN_NAME || 'Admin User',
        email: process.env.ADMIN_EMAIL || 'admin@dilicart.com',
        passwordHash: process.env.ADMIN_PASSWORD || 'Admin@123',
        role: 'admin',
        status: 'active',
      });
      console.log('✓ Admin user created');
    }

    let adminUser = await User.findOne({ role: 'admin' });
    const createdEmployees = [];

    for (const emp of employees) {
      const existing = await User.findOne({ email: emp.email });
      if (existing) {
        console.log(`  Skip (exists): ${emp.email}`);
        createdEmployees.push(existing);
        continue;
      }
      const user = await User.create({
        name: emp.name,
        email: emp.email,
        phone: emp.phone,
        employeeId: emp.employeeId,
        passwordHash: emp.password,
        role: 'employee',
        department: emp.department,
        position: emp.position,
        joiningDate: new Date(emp.joiningDate),
        status: emp.status,
        lastLogin: emp.status === 'active' ? new Date() : null,
      });
      createdEmployees.push(user);
      console.log(`  ✓ Employee created: ${emp.name} (${emp.employeeId})`);
    }

    // Seed tasks for first active employee
    const maria = createdEmployees.find((e) => e.employeeId === 'EMP001');
    const juan = createdEmployees.find((e) => e.employeeId === 'EMP002');
    if (maria && adminUser) {
      const existingTasks = await Task.countDocuments({ assignedTo: maria._id });
      if (existingTasks === 0) {
        await Task.insertMany([
          { title: 'Process Q1 Pending Orders', description: 'Review all pending Q1 orders', assignedTo: maria._id, assignedBy: adminUser._id, status: 'in-progress', priority: 'high', dueDate: new Date('2024-02-15') },
          { title: 'Update Product Inventory', description: 'Audit warehouse stock levels', assignedTo: maria._id, assignedBy: adminUser._id, status: 'pending', priority: 'medium', dueDate: new Date('2024-02-20') },
          { title: 'Q4 Customer Satisfaction Report', description: 'Compile monthly CSR', assignedTo: maria._id, assignedBy: adminUser._id, status: 'completed', priority: 'low', dueDate: new Date('2024-01-31'), completedAt: new Date('2024-01-30') },
        ]);
        console.log('  ✓ Tasks seeded for Maria Santos');
      }
    }
    if (juan && adminUser) {
      const existingTasks = await Task.countDocuments({ assignedTo: juan._id });
      if (existingTasks === 0) {
        await Task.insertMany([
          { title: 'Q4 Sales Report', description: 'Finalize Q4 sales numbers', assignedTo: juan._id, assignedBy: adminUser._id, status: 'completed', priority: 'high', dueDate: new Date('2024-01-20'), completedAt: new Date('2024-01-18') },
          { title: 'Client Outreach Campaign', description: 'Contact 20 potential clients', assignedTo: juan._id, assignedBy: adminUser._id, status: 'in-progress', priority: 'medium', dueDate: new Date('2024-02-28') },
        ]);
        console.log('  ✓ Tasks seeded for Juan dela Cruz');
      }
    }

    // Seed notifications
    if (maria) {
      const existingNotifs = await Notification.countDocuments({ user: maria._id });
      if (existingNotifs === 0) {
        await Notification.insertMany([
          { user: maria._id, title: 'New Task Assigned', message: 'You have been assigned: "Vendor Coordination Meeting". Due date: Feb 28, 2024.', type: 'info', read: false },
          { user: maria._id, title: 'Task Approved', message: 'Your Q4 Customer Satisfaction Report has been reviewed and approved.', type: 'success', read: true },
          { user: maria._id, title: 'System Update', message: 'DiliCart system maintenance scheduled for Jan 20, 2024 from 2:00–4:00 AM.', type: 'alert', read: true },
        ]);
        console.log('  ✓ Notifications seeded for Maria Santos');
      }
    }

    // Seed transactions
    const existingTxn = await Transaction.countDocuments();
    if (existingTxn === 0) {
      await Transaction.insertMany(transactions);
      console.log('  ✓ Transactions seeded');
    }

    // Seed activity log
    const existingActivity = await Activity.countDocuments();
    if (existingActivity === 0 && maria) {
      await Activity.insertMany([
        { user: maria._id, employeeId: 'EMP001', employeeName: 'Maria Santos', action: 'Login', details: 'Logged in from Chrome on Windows' },
        { user: juan?._id, employeeId: 'EMP002', employeeName: 'Juan dela Cruz', action: 'Task completed', details: 'Completed: Process Q4 Orders' },
      ]);
      console.log('  ✓ Activity log seeded');
    }

    console.log('\n✅ Seed complete!\n');
    console.log('  Admin login:    admin@dilicart.com  /  Admin@123');
    console.log('  Employee login: maria@dilicart.com  /  Maria@123');
    console.log('  Employee login: juan@dilicart.com   /  Juan@123\n');
  } catch (err) {
    console.error('Seed error:', err.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

seed();
