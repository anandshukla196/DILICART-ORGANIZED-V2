import { useState } from 'react';
import {
  User, CheckSquare, Calendar, Bell, Activity, LogOut, Menu, ShoppingBag,
  CheckCircle, Clock, AlertCircle, XCircle, Edit2, Save, X, ChevronRight,
  ArrowUpRight, Briefcase, MapPin, Phone, Mail, Hash, Shield, LayoutDashboard
} from 'lucide-react';
import type { AuthUser, EmployeeSection, Task, AttendanceRecord, Notification } from '../types';
import { mockEmployees, mockTasks, mockAttendance, mockNotifications, mockActivities } from '../data';

interface EmployeePortalProps {
  user: AuthUser;
  onLogout: () => void;
}

// ─── Shared ───────────────────────────────────────────────────────────────────

function PriorityBadge({ priority }: { priority: Task['priority'] }) {
  const styles: Record<Task['priority'], string> = {
    high: 'bg-red-50 text-red-600 border border-red-200',
    medium: 'bg-amber-50 text-amber-600 border border-amber-200',
    low: 'bg-emerald-50 text-emerald-600 border border-emerald-200',
  };
  return <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${styles[priority]}`}>{priority}</span>;
}

function TaskStatusBadge({ status }: { status: Task['status'] }) {
  const styles: Record<Task['status'], string> = {
    completed: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    'in-progress': 'bg-blue-50 text-blue-700 border border-blue-200',
    pending: 'bg-slate-100 text-slate-600 border border-slate-200',
  };
  const icons: Record<Task['status'], React.ReactNode> = {
    completed: <CheckCircle size={11} />,
    'in-progress': <Clock size={11} />,
    pending: <AlertCircle size={11} />,
  };
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${styles[status]}`}>
      {icons[status]} {status === 'in-progress' ? 'In Progress' : status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

function AttendanceBadge({ status }: { status: AttendanceRecord['status'] }) {
  const styles: Record<AttendanceRecord['status'], string> = {
    present: 'bg-emerald-50 text-emerald-700',
    late: 'bg-amber-50 text-amber-700',
    absent: 'bg-red-50 text-red-500',
    'half-day': 'bg-purple-50 text-purple-700',
  };
  return <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${styles[status]}`}>{status === 'half-day' ? 'Half Day' : status.charAt(0).toUpperCase() + status.slice(1)}</span>;
}

// ─── Employee Dashboard ───────────────────────────────────────────────────────

function EmpDashboard({ user, tasks, attendance, notifications, onNavigate }: {
  user: AuthUser; tasks: Task[]; attendance: AttendanceRecord[]; notifications: Notification[]; onNavigate: (s: EmployeeSection) => void;
}) {
  const completedTasks = tasks.filter((t) => t.status === 'completed').length;
  const inProgressTasks = tasks.filter((t) => t.status === 'in-progress').length;
  const presentDays = attendance.filter((a) => a.status === 'present' || a.status === 'late').length;
  const unreadNotifs = notifications.filter((n) => !n.read).length;

  return (
    <div className="space-y-6">
      {/* Welcome banner */}
      <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 rounded-2xl p-6 text-white relative overflow-hidden">
        <div className="absolute top-[-40px] right-[-40px] w-40 h-40 bg-white/10 rounded-full" />
        <div className="absolute bottom-[-30px] right-20 w-24 h-24 bg-white/5 rounded-full" />
        <div className="relative z-10">
          <p className="text-emerald-200 text-sm font-medium mb-1">Good morning,</p>
          <h2 className="text-2xl font-bold">{user.name}</h2>
          <p className="text-emerald-100/80 text-sm mt-1">{user.position} · {user.department}</p>
          <div className="flex items-center gap-2 mt-4">
            <span className="bg-white/20 text-white text-xs px-3 py-1 rounded-full font-medium">{user.employeeId}</span>
            <span className="text-emerald-200 text-xs">{new Date().toLocaleDateString('en-PH', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'My Tasks', value: String(tasks.length), sub: `${completedTasks} completed`, icon: CheckSquare, color: 'bg-emerald-600', action: () => onNavigate('tasks') },
          { label: 'In Progress', value: String(inProgressTasks), sub: 'Active tasks', icon: Clock, color: 'bg-blue-500', action: () => onNavigate('tasks') },
          { label: 'Days Present', value: String(presentDays), sub: `Out of ${attendance.length} logged`, icon: Calendar, color: 'bg-amber-500', action: () => onNavigate('attendance') },
          { label: 'Notifications', value: String(unreadNotifs), sub: 'Unread', icon: Bell, color: 'bg-purple-500', action: () => onNavigate('notifications') },
        ].map((s) => (
          <button key={s.label} onClick={s.action} className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm hover:shadow-md hover:border-emerald-100 transition-all text-left group">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${s.color} mb-3`}>
              <s.icon size={18} className="text-white" />
            </div>
            <div className="text-2xl font-bold text-slate-900 leading-none mb-1">{s.value}</div>
            <div className="text-sm font-medium text-slate-700">{s.label}</div>
            <div className="text-xs text-slate-400 mt-0.5 flex items-center gap-1">
              {s.sub} <ChevronRight size={11} className="opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          </button>
        ))}
      </div>

      {/* Tasks + Notifications */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* My tasks */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-50">
            <h3 className="font-semibold text-slate-900">My Tasks</h3>
            <button onClick={() => onNavigate('tasks')} className="text-xs text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-1">
              View all <ChevronRight size={14} />
            </button>
          </div>
          <div className="divide-y divide-slate-50">
            {tasks.slice(0, 4).map((t) => (
              <div key={t.id} className="px-5 py-3.5 hover:bg-slate-50/80 transition-colors">
                <div className="flex items-start justify-between gap-3 mb-1.5">
                  <span className="text-sm font-medium text-slate-900 flex-1">{t.title}</span>
                  <TaskStatusBadge status={t.status} />
                </div>
                <div className="flex items-center gap-3">
                  <PriorityBadge priority={t.priority} />
                  <span className="text-xs text-slate-400">Due: {new Date(t.dueDate).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' })}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Notifications */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-50">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-slate-900">Notifications</h3>
              {unreadNotifs > 0 && <span className="w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">{unreadNotifs}</span>}
            </div>
            <button onClick={() => onNavigate('notifications')} className="text-xs text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-1">
              View all <ChevronRight size={14} />
            </button>
          </div>
          <div className="divide-y divide-slate-50">
            {notifications.slice(0, 4).map((n) => {
              const colors = { info: 'bg-blue-50 text-blue-500', warning: 'bg-amber-50 text-amber-500', success: 'bg-emerald-50 text-emerald-500', alert: 'bg-red-50 text-red-500' };
              const icons = { info: '💬', warning: '⚠️', success: '✅', alert: '🔔' };
              return (
                <div key={n.id} className={`px-5 py-3.5 hover:bg-slate-50/80 transition-colors ${!n.read ? 'border-l-2 border-emerald-400' : ''}`}>
                  <div className="flex items-start gap-3">
                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-sm flex-shrink-0 ${colors[n.type]}`}>{icons[n.type]}</div>
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-900 truncate">{n.title}</div>
                      <div className="text-xs text-slate-400 mt-0.5">{n.timestamp}</div>
                    </div>
                    {!n.read && <div className="w-2 h-2 bg-emerald-500 rounded-full mt-1.5 flex-shrink-0" />}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Attendance summary */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-50">
          <h3 className="font-semibold text-slate-900">Recent Attendance</h3>
          <button onClick={() => onNavigate('attendance')} className="text-xs text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-1">
            Full record <ChevronRight size={14} />
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                <th className="px-5 py-3 text-left">Date</th>
                <th className="px-4 py-3 text-left">Check In</th>
                <th className="px-4 py-3 text-left">Check Out</th>
                <th className="px-4 py-3 text-left">Hours</th>
                <th className="px-4 py-3 text-left">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {attendance.slice(0, 5).map((a) => (
                <tr key={a.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="px-5 py-3 font-medium text-slate-900">{new Date(a.date).toLocaleDateString('en-PH', { weekday: 'short', month: 'short', day: 'numeric' })}</td>
                  <td className="px-4 py-3 text-slate-600 font-mono text-xs">{a.checkIn}</td>
                  <td className="px-4 py-3 text-slate-600 font-mono text-xs">{a.checkOut}</td>
                  <td className="px-4 py-3 text-slate-900 font-semibold">{a.hoursWorked > 0 ? `${a.hoursWorked}h` : '—'}</td>
                  <td className="px-4 py-3"><AttendanceBadge status={a.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── Profile Section ──────────────────────────────────────────────────────────

function ProfileSection({ user }: { user: AuthUser }) {
  const emp = mockEmployees.find((e) => e.employeeId === user.employeeId);
  const [editing, setEditing] = useState(false);
  const [phone, setPhone] = useState(emp?.phone || user.phone || '');
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setEditing(false);
    setTimeout(() => setSaved(false), 3000);
  };

  const initials = (name: string) => name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase();

  return (
    <div className="max-w-2xl space-y-5">
      <div>
        <h2 className="text-xl font-bold text-slate-900">My Profile</h2>
        <p className="text-sm text-slate-500 mt-0.5">Your personal information and account details</p>
      </div>

      {saved && (
        <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3">
          <CheckCircle size={16} className="text-emerald-600" />
          <span className="text-sm text-emerald-700 font-medium">Profile updated successfully</span>
        </div>
      )}

      {/* Profile card */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 h-24 relative">
          <div className="absolute -bottom-8 left-6">
            <div className="w-16 h-16 rounded-2xl bg-white border-4 border-white shadow-md flex items-center justify-center text-emerald-700 font-bold text-xl">
              {initials(user.name)}
            </div>
          </div>
          {!editing ? (
            <button onClick={() => setEditing(true)} className="absolute top-4 right-4 flex items-center gap-1.5 bg-white/20 hover:bg-white/30 text-white text-xs font-medium px-3 py-1.5 rounded-lg transition-colors">
              <Edit2 size={12} /> Edit Profile
            </button>
          ) : (
            <div className="absolute top-4 right-4 flex gap-2">
              <button onClick={handleSave} className="flex items-center gap-1.5 bg-white text-emerald-700 text-xs font-semibold px-3 py-1.5 rounded-lg">
                <Save size={12} /> Save
              </button>
              <button onClick={() => setEditing(false)} className="flex items-center gap-1.5 bg-white/20 text-white text-xs font-medium px-3 py-1.5 rounded-lg">
                <X size={12} /> Cancel
              </button>
            </div>
          )}
        </div>
        <div className="pt-12 pb-6 px-6">
          <div className="font-bold text-slate-900 text-xl">{user.name}</div>
          <div className="text-slate-500 text-sm">{user.position || emp?.position || 'Employee'}</div>
          <div className="flex items-center gap-2 mt-2">
            <span className="bg-emerald-50 text-emerald-700 text-xs px-2.5 py-0.5 rounded-full border border-emerald-200 font-medium">{user.employeeId}</span>
            <span className="bg-slate-50 text-slate-600 text-xs px-2.5 py-0.5 rounded-full border border-slate-200">Employee</span>
          </div>
        </div>
      </div>

      {/* Info fields */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
        <h3 className="font-semibold text-slate-900 text-sm">Personal Information</h3>
        {[
          { label: 'Full Name', value: user.name, icon: User, editable: false },
          { label: 'Email Address', value: user.email, icon: Mail, editable: false },
          { label: 'Phone Number', value: phone, icon: Phone, editable: true, key: 'phone' },
          { label: 'Department', value: user.department || emp?.department || '—', icon: Briefcase, editable: false },
          { label: 'Position', value: user.position || emp?.position || '—', icon: MapPin, editable: false },
          { label: 'Employee ID', value: user.employeeId || '—', icon: Hash, editable: false },
          { label: 'Joining Date', value: user.joiningDate || emp?.joiningDate || '—', icon: Calendar, editable: false },
        ].map((f) => (
          <div key={f.label} className="flex items-center gap-4 py-3 border-b border-slate-50 last:border-0">
            <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 flex-shrink-0">
              <f.icon size={15} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs text-slate-400 font-medium">{f.label}</div>
              {editing && f.editable ? (
                <input value={phone} onChange={(e) => setPhone(e.target.value)}
                  className="mt-1 w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
              ) : (
                <div className="text-sm font-medium text-slate-900 mt-0.5">{f.value}</div>
              )}
            </div>
            {!f.editable && <div className="text-xs text-slate-300 flex-shrink-0"><Shield size={12} /></div>}
          </div>
        ))}
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <AlertCircle size={16} className="text-amber-600 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-sm font-medium text-amber-900">Restricted Fields</p>
            <p className="text-xs text-amber-700 mt-0.5">Name, email, department, position and employee ID can only be modified by an administrator. Contact your admin to request changes.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Tasks Section ────────────────────────────────────────────────────────────

function TasksSection({ tasks, setTasks }: { tasks: Task[]; setTasks: (t: Task[]) => void }) {
  const [filter, setFilter] = useState<'all' | Task['status']>('all');
  const filtered = tasks.filter((t) => filter === 'all' || t.status === filter);

  const updateStatus = (id: string, status: Task['status']) => {
    setTasks(tasks.map((t) => t.id === id ? { ...t, status } : t));
  };

  const stats = {
    total: tasks.length,
    completed: tasks.filter(t => t.status === 'completed').length,
    inProgress: tasks.filter(t => t.status === 'in-progress').length,
    pending: tasks.filter(t => t.status === 'pending').length,
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-slate-900">My Tasks</h2>
        <p className="text-sm text-slate-500 mt-0.5">Tasks assigned to you by your manager</p>
      </div>

      {/* Progress */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-semibold text-slate-700">Overall Progress</span>
          <span className="text-sm font-bold text-emerald-600">{Math.round((stats.completed / stats.total) * 100)}%</span>
        </div>
        <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
          <div className="h-full bg-emerald-500 rounded-full transition-all" style={{ width: `${(stats.completed / stats.total) * 100}%` }} />
        </div>
        <div className="grid grid-cols-3 gap-3 mt-4">
          {[
            { label: 'Completed', count: stats.completed, color: 'text-emerald-600' },
            { label: 'In Progress', count: stats.inProgress, color: 'text-blue-600' },
            { label: 'Pending', count: stats.pending, color: 'text-slate-500' },
          ].map((s) => (
            <div key={s.label} className="text-center">
              <div className={`text-xl font-bold ${s.color}`}>{s.count}</div>
              <div className="text-xs text-slate-400">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Filter */}
      <div className="flex gap-1 bg-white border border-slate-200 rounded-xl p-1 w-fit">
        {(['all', 'pending', 'in-progress', 'completed'] as const).map((f) => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${filter === f ? 'bg-emerald-600 text-white' : 'text-slate-500 hover:text-slate-700'}`}>
            {f === 'in-progress' ? 'In Progress' : f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Task cards */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm py-12 text-center text-slate-400">
            No tasks in this category
          </div>
        ) : filtered.map((t) => (
          <div key={t.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-start gap-2 flex-wrap">
                  <h4 className={`font-semibold text-slate-900 ${t.status === 'completed' ? 'line-through text-slate-400' : ''}`}>{t.title}</h4>
                  <PriorityBadge priority={t.priority} />
                </div>
                <p className="text-sm text-slate-500 mt-1">{t.description}</p>
                <div className="flex items-center gap-4 mt-3 text-xs text-slate-400">
                  <span>Due: <strong className="text-slate-600">{new Date(t.dueDate).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' })}</strong></span>
                  <span>Assigned by: <strong className="text-slate-600">{t.assignedBy}</strong></span>
                </div>
              </div>
              <TaskStatusBadge status={t.status} />
            </div>
            {t.status !== 'completed' && (
              <div className="flex gap-2 mt-4 pt-4 border-t border-slate-50">
                {t.status === 'pending' && (
                  <button onClick={() => updateStatus(t.id, 'in-progress')}
                    className="flex-1 text-xs font-semibold bg-blue-50 hover:bg-blue-100 text-blue-700 py-2 rounded-lg transition-colors">
                    Start Task
                  </button>
                )}
                {t.status === 'in-progress' && (
                  <button onClick={() => updateStatus(t.id, 'completed')}
                    className="flex-1 text-xs font-semibold bg-emerald-50 hover:bg-emerald-100 text-emerald-700 py-2 rounded-lg transition-colors flex items-center justify-center gap-1.5">
                    <CheckCircle size={13} /> Mark Complete
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Attendance Section ───────────────────────────────────────────────────────

function AttendanceSection({ attendance }: { attendance: AttendanceRecord[] }) {
  const presentDays = attendance.filter((a) => a.status === 'present' || a.status === 'late').length;
  const absentDays = attendance.filter((a) => a.status === 'absent').length;
  const totalHours = attendance.reduce((s, a) => s + a.hoursWorked, 0);
  const pct = Math.round((presentDays / attendance.length) * 100);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-slate-900">My Attendance</h2>
        <p className="text-sm text-slate-500 mt-0.5">Your attendance records and hours worked</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Days Present', value: String(presentDays), icon: CheckCircle, color: 'bg-emerald-600' },
          { label: 'Days Absent', value: String(absentDays), icon: XCircle, color: 'bg-red-500' },
          { label: 'Total Hours', value: `${totalHours}h`, icon: Clock, color: 'bg-blue-500' },
          { label: 'Attendance Rate', value: `${pct}%`, icon: ArrowUpRight, color: 'bg-amber-500' },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${s.color} mb-3`}>
              <s.icon size={18} className="text-white" />
            </div>
            <div className="text-2xl font-bold text-slate-900 leading-none mb-1">{s.value}</div>
            <div className="text-sm text-slate-500">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Attendance rate bar */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-semibold text-slate-700">Attendance Rate</span>
          <span className={`text-sm font-bold ${pct >= 90 ? 'text-emerald-600' : pct >= 75 ? 'text-amber-600' : 'text-red-500'}`}>{pct}%</span>
        </div>
        <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
          <div className={`h-full rounded-full transition-all ${pct >= 90 ? 'bg-emerald-500' : pct >= 75 ? 'bg-amber-500' : 'bg-red-500'}`} style={{ width: `${pct}%` }} />
        </div>
        <p className="text-xs text-slate-400 mt-2">{pct >= 90 ? 'Excellent attendance! Keep it up.' : pct >= 75 ? 'Good attendance. Room for improvement.' : 'Attendance needs improvement.'}</p>
      </div>

      {/* Records table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-50">
          <h3 className="font-semibold text-slate-900">Attendance Records</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                <th className="px-5 py-3.5 text-left">Date</th>
                <th className="px-4 py-3.5 text-left">Day</th>
                <th className="px-4 py-3.5 text-left">Check In</th>
                <th className="px-4 py-3.5 text-left">Check Out</th>
                <th className="px-4 py-3.5 text-left">Hours</th>
                <th className="px-4 py-3.5 text-left">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {attendance.map((a) => {
                const d = new Date(a.date);
                return (
                  <tr key={a.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-5 py-3.5 font-medium text-slate-900">{d.toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                    <td className="px-4 py-3.5 text-slate-500 text-xs">{d.toLocaleDateString('en-PH', { weekday: 'long' })}</td>
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-700">{a.checkIn}</td>
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-700">{a.checkOut}</td>
                    <td className="px-4 py-3.5 font-semibold text-slate-900">{a.hoursWorked > 0 ? `${a.hoursWorked}h` : '—'}</td>
                    <td className="px-4 py-3.5"><AttendanceBadge status={a.status} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── Notifications Section ────────────────────────────────────────────────────

function NotificationsSection({ notifications, setNotifications }: { notifications: Notification[]; setNotifications: (n: Notification[]) => void }) {
  const markRead = (id: string) => setNotifications(notifications.map((n) => n.id === id ? { ...n, read: true } : n));
  const markAllRead = () => setNotifications(notifications.map((n) => ({ ...n, read: true })));
  const unread = notifications.filter((n) => !n.read).length;

  const typeConfig = {
    info: { bg: 'bg-blue-50', icon: '💬', text: 'text-blue-600', border: 'border-blue-200' },
    warning: { bg: 'bg-amber-50', icon: '⚠️', text: 'text-amber-600', border: 'border-amber-200' },
    success: { bg: 'bg-emerald-50', icon: '✅', text: 'text-emerald-600', border: 'border-emerald-200' },
    alert: { bg: 'bg-red-50', icon: '🔔', text: 'text-red-600', border: 'border-red-200' },
  };

  return (
    <div className="space-y-5 max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Notifications</h2>
          <p className="text-sm text-slate-500 mt-0.5">{unread > 0 ? `${unread} unread message${unread > 1 ? 's' : ''}` : 'All caught up!'}</p>
        </div>
        {unread > 0 && (
          <button onClick={markAllRead} className="text-xs text-emerald-600 hover:text-emerald-700 font-medium">
            Mark all as read
          </button>
        )}
      </div>

      <div className="space-y-3">
        {notifications.map((n) => {
          const cfg = typeConfig[n.type];
          return (
            <div key={n.id} onClick={() => markRead(n.id)} className={`bg-white rounded-2xl border ${n.read ? 'border-slate-100' : 'border-l-4 border-l-emerald-400 border-slate-100'} shadow-sm p-5 cursor-pointer hover:shadow-md transition-all`}>
              <div className="flex items-start gap-4">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0 ${cfg.bg}`}>{cfg.icon}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <span className={`text-sm font-semibold ${n.read ? 'text-slate-700' : 'text-slate-900'}`}>{n.title}</span>
                    {!n.read && <div className="w-2 h-2 bg-emerald-500 rounded-full mt-1 flex-shrink-0" />}
                  </div>
                  <p className="text-sm text-slate-500 mt-1 leading-relaxed">{n.message}</p>
                  <div className="flex items-center gap-3 mt-2">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${cfg.bg} ${cfg.text} font-medium`}>{n.type}</span>
                    <span className="text-xs text-slate-400">{n.timestamp}</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Activity Section ─────────────────────────────────────────────────────────

function MyActivitySection({ employeeId }: { employeeId?: string }) {
  const myActivity = mockActivities.filter((a) => a.employeeId === employeeId);

  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h2 className="text-xl font-bold text-slate-900">My Activity</h2>
        <p className="text-sm text-slate-500 mt-0.5">Your recent actions and events</p>
      </div>
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        {myActivity.length === 0 ? (
          <div className="py-16 text-center text-slate-400">No activity recorded yet</div>
        ) : (
          <div className="divide-y divide-slate-50">
            {myActivity.map((a, i) => (
              <div key={a.id} className="px-5 py-4 flex items-start gap-4 hover:bg-slate-50/80 transition-colors">
                <div className="relative flex-shrink-0">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-lg">{a.icon}</div>
                  {i < myActivity.length - 1 && <div className="absolute top-10 left-1/2 -translate-x-1/2 w-px h-full bg-slate-100" style={{ height: '16px', top: '40px' }} />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                      a.action === 'Login' ? 'bg-emerald-50 text-emerald-700' :
                      a.action === 'Logout' ? 'bg-slate-100 text-slate-600' :
                      a.action === 'Task completed' ? 'bg-blue-50 text-blue-700' :
                      'bg-amber-50 text-amber-700'
                    }`}>{a.action}</span>
                    <span className="text-xs text-slate-400">{a.timestamp}</span>
                  </div>
                  <p className="text-sm text-slate-500 mt-1">{a.details}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Employee Portal Shell ────────────────────────────────────────────────────

const EMP_NAV: { id: EmployeeSection; label: string; icon: React.ElementType }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'profile', label: 'My Profile', icon: User },
  { id: 'tasks', label: 'My Tasks', icon: CheckSquare },
  { id: 'attendance', label: 'Attendance', icon: Calendar },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'activity', label: 'My Activity', icon: Activity },
];

export default function EmployeePortal({ user, onLogout }: EmployeePortalProps) {
  const [activeSection, setActiveSection] = useState<EmployeeSection>('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);

  const empId = user.employeeId || 'EMP001';
  const tasks = mockTasks[empId] || [];
  const [myTasks, setMyTasks] = useState<Task[]>(tasks);
  const attendance = mockAttendance[empId] || [];
  const notifs = mockNotifications[empId] || [];
  const [myNotifs, setMyNotifs] = useState<Notification[]>(notifs);

  const unreadCount = myNotifs.filter((n) => !n.read).length;

  if (user.role !== 'employee') {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center p-8 bg-white rounded-2xl shadow-sm border border-red-100 max-w-sm">
          <div className="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Shield size={28} className="text-red-500" />
          </div>
          <h1 className="text-xl font-bold text-slate-900 mb-2">Access Denied</h1>
          <p className="text-sm text-slate-500 mb-4">Only employees can access this portal.</p>
          <button onClick={onLogout} className="bg-slate-900 text-white px-6 py-2.5 rounded-xl text-sm font-semibold">Return to Login</button>
        </div>
      </div>
    );
  }

  const navigate = (s: EmployeeSection) => { setActiveSection(s); setMobileOpen(false); };
  const initials = (name: string) => name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase();

  const sectionTitle: Record<EmployeeSection, string> = {
    dashboard: 'Dashboard', profile: 'My Profile', tasks: 'My Tasks',
    attendance: 'Attendance', notifications: 'Notifications', activity: 'My Activity',
  };

  const renderContent = () => {
    switch (activeSection) {
      case 'dashboard': return <EmpDashboard user={user} tasks={myTasks} attendance={attendance} notifications={myNotifs} onNavigate={navigate} />;
      case 'profile': return <ProfileSection user={user} />;
      case 'tasks': return <TasksSection tasks={myTasks} setTasks={setMyTasks} />;
      case 'attendance': return <AttendanceSection attendance={attendance} />;
      case 'notifications': return <NotificationsSection notifications={myNotifs} setNotifications={setMyNotifs} />;
      case 'activity': return <MyActivitySection employeeId={user.employeeId} />;
    }
  };

  const SidebarContent = () => (
    <aside className="w-64 bg-emerald-900 flex flex-col h-full">
      {/* Logo */}
      <div className="h-16 flex items-center gap-3 px-4 border-b border-emerald-800">
        <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center flex-shrink-0">
          <ShoppingBag size={15} className="text-white" />
        </div>
        <div>
          <div className="text-white font-bold text-sm leading-none">DILICART</div>
          <div className="text-emerald-400 text-[10px] font-medium tracking-widest uppercase">Employee Portal</div>
        </div>
      </div>

      {/* Employee info */}
      <div className="mx-3 mt-3 p-3 bg-emerald-800/60 rounded-xl border border-emerald-700/50">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
            {initials(user.name)}
          </div>
          <div className="min-w-0">
            <div className="text-white text-xs font-semibold truncate">{user.name}</div>
            <div className="text-emerald-300/70 text-[10px] truncate">{user.position || 'Employee'}</div>
            <div className="text-emerald-400 text-[10px] font-mono">{user.employeeId}</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3 px-2">
        {EMP_NAV.map((item) => {
          const active = activeSection === item.id;
          const hasNotif = item.id === 'notifications' && unreadCount > 0;
          return (
            <button key={item.id} onClick={() => navigate(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl mb-0.5 transition-all text-sm font-medium ${
                active ? 'bg-white/20 text-white' : 'text-emerald-200/70 hover:bg-white/10 hover:text-white'
              }`}>
              <item.icon size={16} className="flex-shrink-0" />
              <span className="flex-1 text-left">{item.label}</span>
              {hasNotif && (
                <span className="w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">{unreadCount}</span>
              )}
              {active && <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />}
            </button>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="p-3 border-t border-emerald-800">
        <button onClick={onLogout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-emerald-200/70 hover:bg-white/10 hover:text-white transition-colors text-sm">
          <LogOut size={16} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );

  return (
    <div className="flex h-screen bg-slate-50 font-[Plus_Jakarta_Sans,sans-serif] overflow-hidden">
      {/* Desktop sidebar */}
      <div className="hidden lg:block">
        <SidebarContent />
      </div>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <div className="relative z-50"><SidebarContent /></div>
        </div>
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-4 lg:px-6 flex-shrink-0">
          <div className="flex items-center gap-3">
            <button onClick={() => setMobileOpen(!mobileOpen)} className="lg:hidden w-8 h-8 flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100">
              <Menu size={18} />
            </button>
            <div>
              <h1 className="font-semibold text-slate-900 text-sm">{sectionTitle[activeSection]}</h1>
              <div className="text-xs text-slate-400">DiliCart Employee Portal</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => navigate('notifications')} className="relative w-8 h-8 flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100">
              <Bell size={16} />
              {unreadCount > 0 && <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-red-500 rounded-full" />}
            </button>
            <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center text-white text-xs font-bold">
              {initials(user.name)}
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}
