import { useState, useEffect } from 'react';
import {
  LayoutDashboard, Users, UserPlus, Activity, Package, ShoppingCart, CreditCard,
  TrendingUp, Settings, LogOut, Menu, X, Bell, Search, Plus, Edit2, Trash2,
  Eye, EyeOff, ToggleLeft, ToggleRight, Key, CheckCircle, XCircle, ChevronDown,
  ShoppingBag, DollarSign, BarChart2, ArrowUpRight, ArrowDownRight, AlertTriangle,
  RefreshCw, Filter, Download, ChevronRight, User, Shield
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, Legend
} from 'recharts';
import type { AuthUser, Employee, AdminSection } from '../types';
import {
  mockEmployees, mockActivities, mockTransactions, revenueData, DEPARTMENTS, API_BASE
} from '../data';

interface AdminPortalProps {
  user: AuthUser;
  onLogout: () => void;
}

// ─── Shared components ──────────────────────────────────────────────────────

function Modal({ isOpen, onClose, title, children, wide = false }: {
  isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode; wide?: boolean;
}) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className={`relative bg-white rounded-2xl shadow-2xl w-full ${wide ? 'max-w-2xl' : 'max-w-lg'} max-h-[90vh] overflow-y-auto`}>
        <div className="sticky top-0 bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between rounded-t-2xl">
          <h3 className="font-semibold text-slate-900">{title}</h3>
          <button onClick={onClose} className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors">
            <X size={16} />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: 'active' | 'inactive' }) {
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${
      status === 'active' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-500 border border-slate-200'
    }`}>
      <span className={`w-1.5 h-1.5 rounded-full ${status === 'active' ? 'bg-emerald-500' : 'bg-slate-400'}`} />
      {status === 'active' ? 'Active' : 'Inactive'}
    </span>
  );
}

function StatCard({ title, value, sub, icon: Icon, color, trend }: {
  title: string; value: string; sub: string; icon: React.ElementType; color: string; trend?: { value: string; up: boolean };
}) {
  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
          <Icon size={18} className="text-white" />
        </div>
        {trend && (
          <span className={`flex items-center gap-0.5 text-xs font-medium ${trend.up ? 'text-emerald-600' : 'text-red-500'}`}>
            {trend.up ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
            {trend.value}
          </span>
        )}
      </div>
      <div className="text-2xl font-bold text-slate-900 leading-none mb-1">{value}</div>
      <div className="text-sm font-medium text-slate-700">{title}</div>
      <div className="text-xs text-slate-400 mt-0.5">{sub}</div>
    </div>
  );
}

// ─── Employee Form ───────────────────────────────────────────────────────────

function EmployeeForm({
  initial, onSubmit, onCancel, submitLabel
}: {
  initial?: Partial<Employee>;
  onSubmit: (data: Omit<Employee, 'id' | 'lastLogin'>) => void;
  onCancel: () => void;
  submitLabel: string;
}) {
  const [form, setForm] = useState({
    name: initial?.name ?? '',
    employeeId: initial?.employeeId ?? '',
    email: initial?.email ?? '',
    phone: initial?.phone ?? '',
    department: initial?.department ?? '',
    position: initial?.position ?? '',
    joiningDate: initial?.joiningDate ?? '',
    password: initial?.password ?? '',
    status: initial?.status ?? 'active',
  });
  const [showPw, setShowPw] = useState(false);

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">Full Name *</label>
          <input value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Maria Santos"
            className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">Employee ID *</label>
          <input value={form.employeeId} onChange={(e) => set('employeeId', e.target.value)} placeholder="EMP001"
            className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">Joining Date *</label>
          <input type="date" value={form.joiningDate} onChange={(e) => set('joiningDate', e.target.value)}
            className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">Email *</label>
          <input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="employee@dilicart.com"
            className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">Phone</label>
          <input value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="+63 9XX XXX XXXX"
            className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">Department *</label>
          <select value={form.department} onChange={(e) => set('department', e.target.value)}
            className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500">
            <option value="">Select department</option>
            {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">Position *</label>
          <input value={form.position} onChange={(e) => set('position', e.target.value)} placeholder="Job title"
            className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">Password *</label>
          <div className="relative">
            <input type={showPw ? 'text' : 'password'} value={form.password} onChange={(e) => set('password', e.target.value)} placeholder="Min. 8 characters"
              className="w-full pl-3 pr-9 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500" />
            <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
              {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
            </button>
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">Status</label>
          <select value={form.status} onChange={(e) => set('status', e.target.value as 'active' | 'inactive')}
            className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500">
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>
      <div className="flex gap-3 pt-2">
        <button onClick={() => onSubmit(form as Omit<Employee, 'id' | 'lastLogin'>)}
          className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 rounded-xl text-sm transition-colors">
          {submitLabel}
        </button>
        <button onClick={onCancel} className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-2.5 rounded-xl text-sm transition-colors">
          Cancel
        </button>
      </div>
    </div>
  );
}

// ─── Admin Dashboard ─────────────────────────────────────────────────────────

function DashboardSection({ employees, onNavigate }: { employees: Employee[]; onNavigate: (s: AdminSection) => void }) {
  const [products, setProducts] = useState<unknown[]>([]);
  const [orders, setOrders] = useState<unknown[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`${API_BASE}/products`).then((r) => r.json()).catch(() => []),
      fetch(`${API_BASE}/orders`).then((r) => r.json()).catch(() => []),
    ]).then(([p, o]) => {
      setProducts(Array.isArray(p) ? p : p?.products ?? p?.data ?? []);
      setOrders(Array.isArray(o) ? o : o?.orders ?? o?.data ?? []);
      setLoading(false);
    });
  }, []);

  const activeCount = employees.filter((e) => e.status === 'active').length;
  const inactiveCount = employees.filter((e) => e.status === 'inactive').length;
  const totalRevenue = revenueData.reduce((s, r) => s + r.revenue, 0);

  return (
    <div className="space-y-6">
      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard title="Total Employees" value={String(employees.length)} sub="All registered staff" icon={Users} color="bg-emerald-600" trend={{ value: '+2 this month', up: true }} />
        <StatCard title="Active Employees" value={String(activeCount)} sub="Currently working" icon={CheckCircle} color="bg-emerald-500" />
        <StatCard title="Inactive" value={String(inactiveCount)} sub="Deactivated accounts" icon={XCircle} color="bg-slate-500" />
        <StatCard title="Products" value={loading ? '…' : String(products.length || 0)} sub="In catalogue" icon={Package} color="bg-amber-500" trend={{ value: '+8 this week', up: true }} />
        <StatCard title="Orders" value={loading ? '…' : String(orders.length || 0)} sub="Total orders" icon={ShoppingCart} color="bg-blue-500" trend={{ value: '+14 today', up: true }} />
        <StatCard title="Annual Revenue" value={`₱${(totalRevenue / 1000000).toFixed(2)}M`} sub="FY 2023" icon={DollarSign} color="bg-purple-500" trend={{ value: '+18% YoY', up: true }} />
      </div>

      {/* Chart + Activity */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Revenue chart */}
        <div className="xl:col-span-2 bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-semibold text-slate-900">Revenue Overview</h3>
              <p className="text-xs text-slate-400 mt-0.5">Monthly revenue — FY 2023</p>
            </div>
            <button onClick={() => onNavigate('revenue')} className="text-xs text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-1">
              View full report <ChevronRight size={14} />
            </button>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={revenueData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#059669" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#059669" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₱${(v / 1000).toFixed(0)}K`} />
              <Tooltip formatter={(v: number) => [`₱${v.toLocaleString()}`, 'Revenue']} contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
              <Area type="monotone" dataKey="revenue" stroke="#059669" strokeWidth={2} fill="url(#revGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Department breakdown */}
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
          <h3 className="font-semibold text-slate-900 mb-1">Employees by Dept.</h3>
          <p className="text-xs text-slate-400 mb-4">Team distribution</p>
          {Object.entries(
            employees.reduce((acc, e) => { acc[e.department] = (acc[e.department] || 0) + 1; return acc; }, {} as Record<string, number>)
          ).map(([dept, count], i) => {
            const colors = ['bg-emerald-500', 'bg-amber-500', 'bg-blue-500', 'bg-purple-500', 'bg-rose-500', 'bg-teal-500'];
            const pct = Math.round((count / employees.length) * 100);
            return (
              <div key={dept} className="mb-3">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-600 font-medium">{dept}</span>
                  <span className="text-slate-400">{count} ({pct}%)</span>
                </div>
                <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div className={`h-full ${colors[i % colors.length]} rounded-full transition-all`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Activity + Recent Orders */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Recent employee activity */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-50">
            <h3 className="font-semibold text-slate-900">Recent Employee Activity</h3>
            <button onClick={() => onNavigate('employee-activity')} className="text-xs text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-1">
              View all <ChevronRight size={14} />
            </button>
          </div>
          <div className="divide-y divide-slate-50">
            {mockActivities.slice(0, 6).map((a) => (
              <div key={a.id} className="px-5 py-3 flex items-start gap-3 hover:bg-slate-50 transition-colors">
                <div className="w-8 h-8 rounded-xl bg-emerald-50 flex items-center justify-center flex-shrink-0 text-sm">
                  {a.icon}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-medium text-slate-900 truncate">{a.employeeName}</div>
                  <div className="text-xs text-slate-500">{a.action} · {a.timestamp}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Orders */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-50">
            <h3 className="font-semibold text-slate-900">Recent Orders</h3>
            <button onClick={() => onNavigate('orders')} className="text-xs text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-1">
              View all <ChevronRight size={14} />
            </button>
          </div>
          {loading ? (
            <div className="py-12 text-center text-slate-400 text-sm">Loading orders…</div>
          ) : orders.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-sm">No orders found from API</div>
          ) : (
            <div className="divide-y divide-slate-50">
              {orders.slice(0, 6).map((o: any, i) => (
                <div key={i} className="px-5 py-3 flex items-center justify-between hover:bg-slate-50 transition-colors">
                  <div>
                    <div className="text-sm font-medium text-slate-900">{o.orderNumber || o._id?.slice(-8) || `ORD-${i + 1}`}</div>
                    <div className="text-xs text-slate-500">{o.customerName || o.customer || 'Customer'}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold text-slate-900">₱{(o.total || o.totalAmount || 0).toLocaleString()}</div>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      (o.status || '').toLowerCase() === 'delivered' ? 'bg-emerald-50 text-emerald-700' :
                      (o.status || '').toLowerCase() === 'pending' ? 'bg-amber-50 text-amber-700' :
                      'bg-blue-50 text-blue-700'
                    }`}>{o.status || 'Processing'}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Employees Section ───────────────────────────────────────────────────────

function EmployeesSection({ employees, onUpdate }: { employees: Employee[]; onUpdate: (e: Employee[]) => void }) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [addOpen, setAddOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Employee | null>(null);
  const [viewTarget, setViewTarget] = useState<Employee | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Employee | null>(null);
  const [resetTarget, setResetTarget] = useState<Employee | null>(null);
  const [newPassword, setNewPassword] = useState('');

  const filtered = employees.filter((e) => {
    const matchSearch = e.name.toLowerCase().includes(search.toLowerCase()) ||
      e.employeeId.toLowerCase().includes(search.toLowerCase()) ||
      e.email.toLowerCase().includes(search.toLowerCase()) ||
      e.department.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || e.status === filter;
    return matchSearch && matchFilter;
  });

  const handleAdd = (data: Omit<Employee, 'id' | 'lastLogin'>) => {
    const newEmp: Employee = { ...data, id: String(Date.now()), lastLogin: 'Never' };
    onUpdate([...employees, newEmp]);
    setAddOpen(false);
  };

  const handleEdit = (data: Omit<Employee, 'id' | 'lastLogin'>) => {
    onUpdate(employees.map((e) => e.id === editTarget!.id ? { ...e, ...data } : e));
    setEditTarget(null);
  };

  const handleDelete = () => {
    onUpdate(employees.filter((e) => e.id !== deleteTarget!.id));
    setDeleteTarget(null);
  };

  const handleToggleStatus = (emp: Employee) => {
    onUpdate(employees.map((e) => e.id === emp.id ? { ...e, status: e.status === 'active' ? 'inactive' : 'active' } : e));
  };

  const handleResetPassword = () => {
    onUpdate(employees.map((e) => e.id === resetTarget!.id ? { ...e, password: newPassword } : e));
    setResetTarget(null);
    setNewPassword('');
  };

  const initials = (name: string) => name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase();

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Employees</h2>
          <p className="text-sm text-slate-500 mt-0.5">{employees.length} total · {employees.filter(e => e.status === 'active').length} active</p>
        </div>
        <button onClick={() => setAddOpen(true)}
          className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors">
          <Plus size={16} /> Add Employee
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name, ID, email, department…"
            className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500" />
        </div>
        <div className="flex gap-1 bg-white border border-slate-200 rounded-xl p-1">
          {(['all', 'active', 'inactive'] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${filter === f ? 'bg-emerald-600 text-white' : 'text-slate-500 hover:text-slate-700'}`}>
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                <th className="px-5 py-3.5 text-left">Employee</th>
                <th className="px-4 py-3.5 text-left">ID</th>
                <th className="px-4 py-3.5 text-left">Department</th>
                <th className="px-4 py-3.5 text-left">Position</th>
                <th className="px-4 py-3.5 text-left">Status</th>
                <th className="px-4 py-3.5 text-left">Last Login</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.length === 0 ? (
                <tr><td colSpan={7} className="py-12 text-center text-slate-400">No employees found</td></tr>
              ) : filtered.map((emp) => (
                <tr key={emp.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 text-xs font-bold flex-shrink-0">
                        {initials(emp.name)}
                      </div>
                      <div>
                        <div className="font-medium text-slate-900">{emp.name}</div>
                        <div className="text-xs text-slate-400">{emp.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs text-slate-600">{emp.employeeId}</td>
                  <td className="px-4 py-3.5 text-slate-600">{emp.department}</td>
                  <td className="px-4 py-3.5 text-slate-600">{emp.position}</td>
                  <td className="px-4 py-3.5"><StatusBadge status={emp.status} /></td>
                  <td className="px-4 py-3.5 text-xs text-slate-400">{emp.lastLogin}</td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => setViewTarget(emp)} title="View" className="w-7 h-7 flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors">
                        <Eye size={14} />
                      </button>
                      <button onClick={() => setEditTarget(emp)} title="Edit" className="w-7 h-7 flex items-center justify-center rounded-lg text-slate-400 hover:bg-blue-50 hover:text-blue-600 transition-colors">
                        <Edit2 size={14} />
                      </button>
                      <button onClick={() => handleToggleStatus(emp)} title={emp.status === 'active' ? 'Deactivate' : 'Activate'}
                        className={`w-7 h-7 flex items-center justify-center rounded-lg transition-colors ${emp.status === 'active' ? 'text-emerald-500 hover:bg-emerald-50' : 'text-slate-400 hover:bg-emerald-50 hover:text-emerald-500'}`}>
                        {emp.status === 'active' ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
                      </button>
                      <button onClick={() => { setResetTarget(emp); setNewPassword(''); }} title="Reset password" className="w-7 h-7 flex items-center justify-center rounded-lg text-slate-400 hover:bg-amber-50 hover:text-amber-600 transition-colors">
                        <Key size={14} />
                      </button>
                      <button onClick={() => setDeleteTarget(emp)} title="Delete" className="w-7 h-7 flex items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-500 transition-colors">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Employee Modal */}
      <Modal isOpen={addOpen} onClose={() => setAddOpen(false)} title="Add New Employee" wide>
        <EmployeeForm onSubmit={handleAdd} onCancel={() => setAddOpen(false)} submitLabel="Create Employee" />
      </Modal>

      {/* Edit Employee Modal */}
      <Modal isOpen={!!editTarget} onClose={() => setEditTarget(null)} title="Edit Employee" wide>
        {editTarget && <EmployeeForm initial={editTarget} onSubmit={handleEdit} onCancel={() => setEditTarget(null)} submitLabel="Save Changes" />}
      </Modal>

      {/* View Employee Modal */}
      <Modal isOpen={!!viewTarget} onClose={() => setViewTarget(null)} title="Employee Details">
        {viewTarget && (
          <div className="space-y-4">
            <div className="flex items-center gap-4 pb-4 border-b border-slate-100">
              <div className="w-14 h-14 rounded-2xl bg-emerald-100 flex items-center justify-center text-emerald-700 text-lg font-bold">
                {initials(viewTarget.name)}
              </div>
              <div>
                <div className="font-bold text-slate-900 text-lg">{viewTarget.name}</div>
                <div className="text-sm text-slate-500">{viewTarget.position}</div>
                <StatusBadge status={viewTarget.status} />
              </div>
            </div>
            {[
              { label: 'Employee ID', value: viewTarget.employeeId },
              { label: 'Email', value: viewTarget.email },
              { label: 'Phone', value: viewTarget.phone || '—' },
              { label: 'Department', value: viewTarget.department },
              { label: 'Joining Date', value: viewTarget.joiningDate },
              { label: 'Last Login', value: viewTarget.lastLogin },
            ].map((f) => (
              <div key={f.label} className="flex justify-between py-2 border-b border-slate-50">
                <span className="text-sm text-slate-500">{f.label}</span>
                <span className="text-sm font-medium text-slate-900">{f.value}</span>
              </div>
            ))}
            <button onClick={() => setViewTarget(null)} className="w-full mt-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium py-2.5 rounded-xl text-sm transition-colors">Close</button>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete Employee">
        {deleteTarget && (
          <div className="text-center space-y-4">
            <div className="w-14 h-14 bg-red-100 rounded-2xl flex items-center justify-center mx-auto">
              <Trash2 size={24} className="text-red-500" />
            </div>
            <div>
              <p className="font-semibold text-slate-900">Delete {deleteTarget.name}?</p>
              <p className="text-sm text-slate-500 mt-1">This will permanently remove this employee and all their data. This action cannot be undone.</p>
            </div>
            <div className="flex gap-3">
              <button onClick={handleDelete} className="flex-1 bg-red-500 hover:bg-red-600 text-white font-semibold py-2.5 rounded-xl text-sm transition-colors">Delete</button>
              <button onClick={() => setDeleteTarget(null)} className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-2.5 rounded-xl text-sm transition-colors">Cancel</button>
            </div>
          </div>
        )}
      </Modal>

      {/* Reset Password Modal */}
      <Modal isOpen={!!resetTarget} onClose={() => setResetTarget(null)} title="Reset Password">
        {resetTarget && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-3 bg-amber-50 border border-amber-200 rounded-xl">
              <Key size={18} className="text-amber-600" />
              <div>
                <p className="text-sm font-medium text-amber-900">Resetting password for {resetTarget.name}</p>
                <p className="text-xs text-amber-700 mt-0.5">The employee will need to log in with the new password.</p>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">New Password</label>
              <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Enter new password"
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
            <div className="flex gap-3">
              <button onClick={handleResetPassword} disabled={newPassword.length < 4}
                className="flex-1 bg-amber-500 hover:bg-amber-600 disabled:bg-amber-300 text-white font-semibold py-2.5 rounded-xl text-sm transition-colors">
                Reset Password
              </button>
              <button onClick={() => setResetTarget(null)} className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-2.5 rounded-xl text-sm transition-colors">Cancel</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

// ─── Add Employee Page ────────────────────────────────────────────────────────

function AddEmployeePage({ employees, onUpdate, onDone }: { employees: Employee[]; onUpdate: (e: Employee[]) => void; onDone: () => void }) {
  const [success, setSuccess] = useState(false);
  const [lastAdded, setLastAdded] = useState<Employee | null>(null);

  const handleAdd = (data: Omit<Employee, 'id' | 'lastLogin'>) => {
    const newEmp: Employee = { ...data, id: String(Date.now()), lastLogin: 'Never' };
    onUpdate([...employees, newEmp]);
    setLastAdded(newEmp);
    setSuccess(true);
  };

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-slate-900">Add New Employee</h2>
        <p className="text-sm text-slate-500 mt-0.5">Create a new employee account with portal access</p>
      </div>
      {success && lastAdded ? (
        <div className="bg-white rounded-2xl border border-emerald-200 shadow-sm p-8 text-center space-y-4">
          <div className="w-16 h-16 bg-emerald-100 rounded-2xl flex items-center justify-center mx-auto">
            <CheckCircle size={32} className="text-emerald-600" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">{lastAdded.name} added successfully!</h3>
            <p className="text-sm text-slate-500 mt-1">Employee ID: <span className="font-mono font-semibold text-emerald-700">{lastAdded.employeeId}</span></p>
          </div>
          <div className="p-4 bg-slate-50 rounded-xl text-left">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Login Credentials</p>
            <div className="text-sm space-y-1">
              <div className="flex justify-between"><span className="text-slate-500">Email:</span><span className="font-mono">{lastAdded.email}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Password:</span><span className="font-mono">{lastAdded.password}</span></div>
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={() => setSuccess(false)} className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 rounded-xl text-sm">Add Another</button>
            <button onClick={onDone} className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-2.5 rounded-xl text-sm">View Employees</button>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <EmployeeForm onSubmit={handleAdd} onCancel={onDone} submitLabel="Create Employee Account" />
        </div>
      )}
    </div>
  );
}

// ─── Employee Activity ────────────────────────────────────────────────────────

function EmployeeActivitySection() {
  const [search, setSearch] = useState('');
  const filtered = mockActivities.filter((a) =>
    a.employeeName.toLowerCase().includes(search.toLowerCase()) ||
    a.action.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Employee Activity</h2>
          <p className="text-sm text-slate-500 mt-0.5">All employee actions and events</p>
        </div>
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Filter by name or action…"
            className="pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 w-64" />
        </div>
      </div>
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider">
              <th className="px-5 py-3.5 text-left">Employee</th>
              <th className="px-4 py-3.5 text-left">Action</th>
              <th className="px-4 py-3.5 text-left">Details</th>
              <th className="px-4 py-3.5 text-left">Timestamp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filtered.map((a) => (
              <tr key={a.id} className="hover:bg-slate-50/80 transition-colors">
                <td className="px-5 py-3.5 font-medium text-slate-900">{a.employeeName}</td>
                <td className="px-4 py-3.5">
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                    a.action === 'Login' ? 'bg-emerald-50 text-emerald-700' :
                    a.action === 'Logout' ? 'bg-slate-100 text-slate-600' :
                    a.action === 'Task completed' ? 'bg-blue-50 text-blue-700' :
                    a.action === 'Attendance marked' ? 'bg-amber-50 text-amber-700' :
                    'bg-purple-50 text-purple-700'
                  }`}>
                    <span>{a.icon}</span> {a.action}
                  </span>
                </td>
                <td className="px-4 py-3.5 text-slate-500 text-xs">{a.details}</td>
                <td className="px-4 py-3.5 text-slate-400 text-xs">{a.timestamp}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── Products Section ─────────────────────────────────────────────────────────

function ProductsSection() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetch(`${API_BASE}/products`)
      .then((r) => r.json())
      .then((data) => {
        const list = Array.isArray(data) ? data : data?.products ?? data?.data ?? [];
        setProducts(list);
        setLoading(false);
      })
      .catch(() => { setError('Failed to load products from API.'); setLoading(false); });
  }, []);

  const filtered = products.filter((p) => (p.name || '').toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Products</h2>
          <p className="text-sm text-slate-500 mt-0.5">Live data from DiliCart API</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products…"
              className="pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 w-56" />
          </div>
          <button onClick={() => { setLoading(true); fetch(`${API_BASE}/products`).then(r => r.json()).then(d => { setProducts(Array.isArray(d) ? d : d?.products ?? d?.data ?? []); setLoading(false); }).catch(() => setLoading(false)); }}
            className="w-9 h-9 flex items-center justify-center bg-white border border-slate-200 rounded-xl text-slate-400 hover:text-emerald-600 hover:border-emerald-300 transition-colors">
            <RefreshCw size={15} />
          </button>
        </div>
      </div>
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 text-center">
            <div className="w-8 h-8 border-2 border-emerald-200 border-t-emerald-600 rounded-full animate-spin mx-auto mb-3" />
            <p className="text-slate-400 text-sm">Loading products from API…</p>
          </div>
        ) : error ? (
          <div className="py-16 text-center">
            <AlertTriangle size={32} className="text-amber-400 mx-auto mb-3" />
            <p className="text-slate-600 text-sm">{error}</p>
            <p className="text-slate-400 text-xs mt-1">API: {API_BASE}/products</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="px-5 py-3.5 text-left">Product</th>
                  <th className="px-4 py-3.5 text-left">Category</th>
                  <th className="px-4 py-3.5 text-left">Price</th>
                  <th className="px-4 py-3.5 text-left">Stock</th>
                  <th className="px-4 py-3.5 text-left">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.length === 0 ? (
                  <tr><td colSpan={5} className="py-12 text-center text-slate-400">No products found</td></tr>
                ) : filtered.map((p, i) => (
                  <tr key={p._id || i} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400 flex-shrink-0 overflow-hidden">
                          {p.image ? <img src={p.image} alt={p.name} className="w-full h-full object-cover" /> : <Package size={14} />}
                        </div>
                        <span className="font-medium text-slate-900">{p.name || 'Unnamed product'}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">{p.category || '—'}</td>
                    <td className="px-4 py-3.5 font-semibold text-slate-900">₱{(p.price || 0).toLocaleString()}</td>
                    <td className="px-4 py-3.5 text-slate-600 font-mono text-xs">{p.stock ?? p.quantity ?? '—'}</td>
                    <td className="px-4 py-3.5">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        (p.status || 'active') === 'active' || p.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                      }`}>{p.isActive ? 'Active' : p.status || 'Active'}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Orders Section ───────────────────────────────────────────────────────────

function OrdersSection() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetch(`${API_BASE}/orders`)
      .then((r) => r.json())
      .then((data) => {
        const list = Array.isArray(data) ? data : data?.orders ?? data?.data ?? [];
        setOrders(list);
        setLoading(false);
      })
      .catch(() => { setError('Failed to load orders from API.'); setLoading(false); });
  }, []);

  const filtered = orders.filter((o) =>
    (o.orderNumber || o._id || '').toString().toLowerCase().includes(search.toLowerCase()) ||
    (o.customerName || o.customer || '').toLowerCase().includes(search.toLowerCase())
  );

  const statusColor = (s: string) => {
    const sl = (s || '').toLowerCase();
    if (sl === 'delivered' || sl === 'completed') return 'bg-emerald-50 text-emerald-700';
    if (sl === 'pending') return 'bg-amber-50 text-amber-700';
    if (sl === 'cancelled' || sl === 'failed') return 'bg-red-50 text-red-500';
    return 'bg-blue-50 text-blue-700';
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Orders</h2>
          <p className="text-sm text-slate-500 mt-0.5">Live data from DiliCart API — {orders.length} total orders</p>
        </div>
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search orders…"
            className="pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 w-56" />
        </div>
      </div>
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 text-center">
            <div className="w-8 h-8 border-2 border-emerald-200 border-t-emerald-600 rounded-full animate-spin mx-auto mb-3" />
            <p className="text-slate-400 text-sm">Loading orders from API…</p>
          </div>
        ) : error ? (
          <div className="py-16 text-center">
            <AlertTriangle size={32} className="text-amber-400 mx-auto mb-3" />
            <p className="text-slate-600 text-sm">{error}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="px-5 py-3.5 text-left">Order ID</th>
                  <th className="px-4 py-3.5 text-left">Customer</th>
                  <th className="px-4 py-3.5 text-left">Items</th>
                  <th className="px-4 py-3.5 text-left">Amount</th>
                  <th className="px-4 py-3.5 text-left">Status</th>
                  <th className="px-4 py-3.5 text-left">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.length === 0 ? (
                  <tr><td colSpan={6} className="py-12 text-center text-slate-400">No orders found</td></tr>
                ) : filtered.map((o, i) => (
                  <tr key={o._id || i} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-5 py-3.5 font-mono text-xs font-medium text-slate-700">#{o.orderNumber || (o._id || '').slice(-8) || String(i + 1).padStart(4, '0')}</td>
                    <td className="px-4 py-3.5 font-medium text-slate-900">{o.customerName || o.customer || o.userId || 'Customer'}</td>
                    <td className="px-4 py-3.5 text-slate-500 text-xs">{Array.isArray(o.items) ? `${o.items.length} item${o.items.length !== 1 ? 's' : ''}` : '—'}</td>
                    <td className="px-4 py-3.5 font-semibold text-slate-900">₱{(o.total || o.totalAmount || o.amount || 0).toLocaleString()}</td>
                    <td className="px-4 py-3.5"><span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColor(o.status)}`}>{o.status || 'Processing'}</span></td>
                    <td className="px-4 py-3.5 text-slate-400 text-xs">{o.createdAt ? new Date(o.createdAt).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Transactions Section ─────────────────────────────────────────────────────

function TransactionsSection() {
  const [search, setSearch] = useState('');
  const filtered = mockTransactions.filter((t) =>
    t.customer.toLowerCase().includes(search.toLowerCase()) ||
    t.id.toLowerCase().includes(search.toLowerCase()) ||
    t.orderId.toLowerCase().includes(search.toLowerCase())
  );

  const statusColor = (s: string) => {
    if (s === 'completed') return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
    if (s === 'pending') return 'bg-amber-50 text-amber-700 border border-amber-200';
    if (s === 'refunded') return 'bg-blue-50 text-blue-700 border border-blue-200';
    return 'bg-red-50 text-red-500 border border-red-200';
  };

  const total = mockTransactions.filter(t => t.status === 'completed').reduce((s, t) => s + t.amount, 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Transactions</h2>
          <p className="text-sm text-slate-500 mt-0.5">{mockTransactions.length} transactions · ₱{total.toLocaleString()} cleared</p>
        </div>
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search transactions…"
            className="pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 w-56" />
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Completed', value: mockTransactions.filter(t => t.status === 'completed').length, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'Pending', value: mockTransactions.filter(t => t.status === 'pending').length, color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: 'Refunded', value: mockTransactions.filter(t => t.status === 'refunded').length, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Failed', value: mockTransactions.filter(t => t.status === 'failed').length, color: 'text-red-600', bg: 'bg-red-50' },
        ].map((s) => (
          <div key={s.label} className={`${s.bg} rounded-2xl p-4 border border-transparent`}>
            <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
            <div className="text-xs text-slate-500 mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                <th className="px-5 py-3.5 text-left">Transaction ID</th>
                <th className="px-4 py-3.5 text-left">Order ID</th>
                <th className="px-4 py-3.5 text-left">Customer</th>
                <th className="px-4 py-3.5 text-left">Amount</th>
                <th className="px-4 py-3.5 text-left">Method</th>
                <th className="px-4 py-3.5 text-left">Status</th>
                <th className="px-4 py-3.5 text-left">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="px-5 py-3.5 font-mono text-xs font-medium text-slate-700">{t.id}</td>
                  <td className="px-4 py-3.5 font-mono text-xs text-slate-500">{t.orderId}</td>
                  <td className="px-4 py-3.5 font-medium text-slate-900">{t.customer}</td>
                  <td className="px-4 py-3.5 font-bold text-slate-900">₱{t.amount.toLocaleString()}</td>
                  <td className="px-4 py-3.5 text-slate-600 text-xs">{t.method}</td>
                  <td className="px-4 py-3.5"><span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColor(t.status)}`}>{t.status}</span></td>
                  <td className="px-4 py-3.5 text-slate-400 text-xs">{t.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── Revenue Section ──────────────────────────────────────────────────────────

function RevenueSection() {
  const totalRevenue = revenueData.reduce((s, r) => s + r.revenue, 0);
  const totalOrders = revenueData.reduce((s, r) => s + r.orders, 0);
  const avgMonthly = Math.round(totalRevenue / 12);
  const bestMonth = revenueData.reduce((a, b) => a.revenue > b.revenue ? a : b);
  const COLORS = ['#059669', '#f59e0b', '#3b82f6', '#8b5cf6'];

  const methodData = [
    { name: 'GCash', value: 38 },
    { name: 'Credit Card', value: 27 },
    { name: 'COD', value: 22 },
    { name: 'Maya', value: 13 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Revenue Analytics</h2>
        <p className="text-sm text-slate-500 mt-0.5">Financial performance overview — FY 2023</p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Annual Revenue', value: `₱${(totalRevenue / 1000000).toFixed(2)}M`, sub: 'FY 2023', icon: DollarSign, color: 'bg-emerald-600' },
          { label: 'Total Orders', value: totalOrders.toLocaleString(), sub: 'All channels', icon: ShoppingCart, color: 'bg-blue-500' },
          { label: 'Monthly Avg', value: `₱${(avgMonthly / 1000).toFixed(0)}K`, sub: 'Per month', icon: BarChart2, color: 'bg-amber-500' },
          { label: 'Best Month', value: bestMonth.month, sub: `₱${(bestMonth.revenue / 1000).toFixed(0)}K`, icon: TrendingUp, color: 'bg-purple-500' },
        ].map((k) => <StatCard key={k.label} {...k} />)}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
          <h3 className="font-semibold text-slate-900 mb-1">Monthly Revenue</h3>
          <p className="text-xs text-slate-400 mb-4">Total revenue per month in Philippine Pesos</p>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={revenueData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="revGrad2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#059669" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#059669" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₱${(v / 1000).toFixed(0)}K`} />
              <Tooltip formatter={(v: number) => [`₱${v.toLocaleString()}`, 'Revenue']} contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
              <Area type="monotone" dataKey="revenue" stroke="#059669" strokeWidth={2.5} fill="url(#revGrad2)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
          <h3 className="font-semibold text-slate-900 mb-1">Payment Methods</h3>
          <p className="text-xs text-slate-400 mb-4">Distribution by payment type</p>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={methodData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={3} dataKey="value">
                {methodData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip formatter={(v: number) => [`${v}%`, 'Share']} contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2 mt-2">
            {methodData.map((m, i) => (
              <div key={m.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ background: COLORS[i] }} />
                  <span className="text-slate-600">{m.name}</span>
                </div>
                <span className="font-semibold text-slate-900">{m.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Orders bar chart */}
      <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
        <h3 className="font-semibold text-slate-900 mb-1">Monthly Order Volume</h3>
        <p className="text-xs text-slate-400 mb-4">Number of orders fulfilled per month</p>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={revenueData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
            <Bar dataKey="orders" fill="#f59e0b" radius={[4, 4, 0, 0]} name="Orders" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

// ─── Settings Section ─────────────────────────────────────────────────────────

function SettingsSection({ adminUser }: { adminUser: AuthUser }) {
  const [tab, setTab] = useState<'profile' | 'security' | 'system'>('profile');
  const [saved, setSaved] = useState(false);

  const save = () => { setSaved(true); setTimeout(() => setSaved(false), 2000); };

  return (
    <div className="space-y-5 max-w-3xl">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Settings</h2>
        <p className="text-sm text-slate-500 mt-0.5">Manage admin account and system configuration</p>
      </div>

      <div className="flex gap-1 bg-white border border-slate-200 rounded-xl p-1 w-fit">
        {(['profile', 'security', 'system'] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-colors ${tab === t ? 'bg-emerald-600 text-white' : 'text-slate-500 hover:text-slate-700'}`}>
            {t}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
        {tab === 'profile' && (
          <div className="space-y-5">
            <div className="flex items-center gap-4 pb-5 border-b border-slate-100">
              <div className="w-16 h-16 rounded-2xl bg-emerald-600 flex items-center justify-center text-white font-bold text-xl">
                {adminUser.avatarInitials || 'AD'}
              </div>
              <div>
                <div className="font-bold text-slate-900 text-lg">{adminUser.name}</div>
                <div className="text-sm text-slate-500">{adminUser.email}</div>
                <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs px-2.5 py-0.5 rounded-full mt-1">
                  <Shield size={10} /> Administrator
                </span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[{ label: 'Full Name', value: adminUser.name, key: 'name' }, { label: 'Email Address', value: adminUser.email, key: 'email' }].map((f) => (
                <div key={f.key}>
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">{f.label}</label>
                  <input defaultValue={f.value} className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                </div>
              ))}
            </div>
            <button onClick={save} className={`px-6 py-2.5 rounded-xl text-sm font-semibold transition-colors ${saved ? 'bg-emerald-100 text-emerald-700' : 'bg-emerald-600 hover:bg-emerald-700 text-white'}`}>
              {saved ? '✓ Saved' : 'Save Changes'}
            </button>
          </div>
        )}
        {tab === 'security' && (
          <div className="space-y-5">
            <h3 className="font-semibold text-slate-900">Change Password</h3>
            {['Current Password', 'New Password', 'Confirm New Password'].map((l) => (
              <div key={l}>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">{l}</label>
                <input type="password" placeholder="••••••••" className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
              </div>
            ))}
            <button onClick={save} className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-semibold transition-colors">
              Update Password
            </button>
          </div>
        )}
        {tab === 'system' && (
          <div className="space-y-5">
            <h3 className="font-semibold text-slate-900">System Configuration</h3>
            {[
              { label: 'API Base URL', value: API_BASE },
              { label: 'System Name', value: 'DiliCart Admin Suite' },
              { label: 'Time Zone', value: 'Asia/Manila (UTC+8)' },
            ].map((f) => (
              <div key={f.label}>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">{f.label}</label>
                <input defaultValue={f.value} className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono" />
              </div>
            ))}
            <button onClick={save} className={`px-6 py-2.5 rounded-xl text-sm font-semibold transition-colors ${saved ? 'bg-emerald-100 text-emerald-700' : 'bg-emerald-600 hover:bg-emerald-700 text-white'}`}>
              {saved ? '✓ Saved' : 'Save Settings'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Admin Portal Shell ───────────────────────────────────────────────────────

const NAV_ITEMS: { id: AdminSection; label: string; icon: React.ElementType; group?: string }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, group: 'Main' },
  { id: 'employees', label: 'Employees', icon: Users, group: 'Team' },
  { id: 'add-employee', label: 'Add Employee', icon: UserPlus, group: 'Team' },
  { id: 'employee-activity', label: 'Employee Activity', icon: Activity, group: 'Team' },
  { id: 'products', label: 'Products', icon: Package, group: 'Commerce' },
  { id: 'orders', label: 'Orders', icon: ShoppingCart, group: 'Commerce' },
  { id: 'transactions', label: 'Transactions', icon: CreditCard, group: 'Commerce' },
  { id: 'revenue', label: 'Revenue', icon: TrendingUp, group: 'Commerce' },
  { id: 'settings', label: 'Settings', icon: Settings, group: 'System' },
];

export default function AdminPortal({ user, onLogout }: AdminPortalProps) {
  const [activeSection, setActiveSection] = useState<AdminSection>('dashboard');
  const [employees, setEmployees] = useState<Employee[]>(mockEmployees);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  if (user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center p-8 bg-white rounded-2xl shadow-sm border border-red-100 max-w-sm">
          <div className="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Shield size={28} className="text-red-500" />
          </div>
          <h1 className="text-xl font-bold text-slate-900 mb-2">Access Denied</h1>
          <p className="text-sm text-slate-500 mb-4">You don&apos;t have permission to access the Admin Portal. Employees are restricted from this area.</p>
          <button onClick={onLogout} className="bg-slate-900 text-white px-6 py-2.5 rounded-xl text-sm font-semibold">Return to Login</button>
        </div>
      </div>
    );
  }

  const navigate = (s: AdminSection) => { setActiveSection(s); setMobileOpen(false); };

  const sectionTitle: Record<AdminSection, string> = {
    dashboard: 'Dashboard', employees: 'Employees', 'add-employee': 'Add Employee',
    'employee-activity': 'Employee Activity', products: 'Products', orders: 'Orders',
    transactions: 'Transactions', revenue: 'Revenue Analytics', settings: 'Settings',
  };

  const renderContent = () => {
    switch (activeSection) {
      case 'dashboard': return <DashboardSection employees={employees} onNavigate={navigate} />;
      case 'employees': return <EmployeesSection employees={employees} onUpdate={setEmployees} />;
      case 'add-employee': return <AddEmployeePage employees={employees} onUpdate={setEmployees} onDone={() => navigate('employees')} />;
      case 'employee-activity': return <EmployeeActivitySection />;
      case 'products': return <ProductsSection />;
      case 'orders': return <OrdersSection />;
      case 'transactions': return <TransactionsSection />;
      case 'revenue': return <RevenueSection />;
      case 'settings': return <SettingsSection adminUser={user} />;
    }
  };

  const groups = ['Main', 'Team', 'Commerce', 'System'];

  const Sidebar = ({ mobile = false }) => (
    <aside className={`${mobile ? 'w-64' : sidebarOpen ? 'w-64' : 'w-16'} bg-emerald-900 flex flex-col transition-all duration-300 flex-shrink-0`}>
      {/* Logo */}
      <div className="h-16 flex items-center gap-3 px-4 border-b border-emerald-800">
        <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center flex-shrink-0">
          <ShoppingBag size={15} className="text-white" />
        </div>
        {(mobile || sidebarOpen) && (
          <div className="min-w-0">
            <div className="text-white font-bold text-sm leading-none">DILICART.CORE</div>
            <div className="text-emerald-400 text-[10px] font-medium tracking-widest uppercase">Admin Control Center</div>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3 px-2">
        {groups.map((group) => {
          const items = NAV_ITEMS.filter((i) => i.group === group);
          return (
            <div key={group} className="mb-4">
              {(mobile || sidebarOpen) && <div className="text-emerald-600 text-[10px] font-bold uppercase tracking-widest px-3 mb-1">{group}</div>}
              {items.map((item) => {
                const active = activeSection === item.id;
                return (
                  <button key={item.id} onClick={() => navigate(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl mb-0.5 transition-all text-sm font-medium ${
                      active ? 'bg-white/20 text-white' : 'text-emerald-200/70 hover:bg-white/10 hover:text-white'
                    } ${(!mobile && !sidebarOpen) ? 'justify-center' : ''}`}>
                    <item.icon size={16} className="flex-shrink-0" />
                    {(mobile || sidebarOpen) && <span>{item.label}</span>}
                    {active && (mobile || sidebarOpen) && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-emerald-400" />}
                  </button>
                );
              })}
            </div>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="p-3 border-t border-emerald-800">
        {(mobile || sidebarOpen) && (
          <div className="flex items-center gap-3 px-3 py-2 mb-2">
            <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
              {user.avatarInitials || 'AD'}
            </div>
            <div className="min-w-0">
              <div className="text-white text-xs font-medium truncate">{user.name}</div>
              <div className="text-emerald-400 text-[10px]">Administrator</div>
            </div>
          </div>
        )}
        <button onClick={onLogout}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-emerald-200/70 hover:bg-white/10 hover:text-white transition-colors text-sm ${(!mobile && !sidebarOpen) ? 'justify-center' : ''}`}>
          <LogOut size={16} />
          {(mobile || sidebarOpen) && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );

  return (
    <div className="flex h-screen bg-slate-50 font-[Plus_Jakarta_Sans,sans-serif] overflow-hidden">
      {/* Desktop sidebar */}
      <div className="hidden lg:block">
        <Sidebar />
      </div>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <div className="relative z-50"><Sidebar mobile /></div>
        </div>
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-4 lg:px-6 flex-shrink-0">
          <div className="flex items-center gap-3">
            <button onClick={() => { setSidebarOpen(!sidebarOpen); setMobileOpen(!mobileOpen); }} className="lg:hidden w-8 h-8 flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100">
              <Menu size={18} />
            </button>
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="hidden lg:flex w-8 h-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100">
              <Menu size={18} />
            </button>
            <div>
              <h1 className="font-semibold text-slate-900 text-sm">{sectionTitle[activeSection]}</h1>
              <div className="text-xs text-slate-400">DiliCart Admin</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-emerald-50 border border-emerald-200 rounded-lg">
              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-xs text-emerald-700 font-medium">API Connected</span>
            </div>
            <button className="relative w-8 h-8 flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100">
              <Bell size={16} />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-red-500 rounded-full" />
            </button>
            <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center text-white text-xs font-bold">
              {user.avatarInitials || 'AD'}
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
