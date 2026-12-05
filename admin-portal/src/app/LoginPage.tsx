import { useState } from 'react';
import { Eye, EyeOff, ShoppingCart, Lock, Mail, AlertCircle } from 'lucide-react';
import type { AuthUser } from './types';
import { DEMO_CREDENTIALS } from './data';
import { login as apiLogin, setToken } from './api';

interface LoginPageProps {
  onLogin: (user: AuthUser) => void;
}

export default function LoginPage({ onLogin }: LoginPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password.trim()) {
      setError('Please enter your email and password.');
      return;
    }
    setLoading(true);
    try {
      const user = await apiLogin(email, password);
      setLoading(false);
      onLogin(user);
    } catch (err: unknown) {
      setLoading(false);
      setError(err instanceof Error ? err.message : 'Login failed. Please try again.');
    }
    return;
  };

  const fillDemo = (cred: (typeof DEMO_CREDENTIALS)[number]) => {
    setEmail(cred.email);
    setPassword(cred.password);
    setError('');
  };

  return (
    <div className="min-h-screen flex font-[Plus_Jakarta_Sans,sans-serif]">
      {/* Left branding panel */}
      <div className="hidden lg:flex lg:w-[55%] bg-emerald-900 flex-col justify-between p-12 relative overflow-hidden">
        {/* Background decorative circles */}
        <div className="absolute top-[-120px] right-[-80px] w-96 h-96 bg-emerald-700 rounded-full opacity-30" />
        <div className="absolute bottom-[-100px] left-[-60px] w-80 h-80 bg-emerald-700 rounded-full opacity-20" />
        <div className="absolute bottom-48 right-16 w-48 h-48 bg-amber-400 rounded-full opacity-10" />

        {/* Logo */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center">
            <ShoppingCart size={20} className="text-white" />
          </div>
          <div>
            <div className="text-white font-bold text-xl tracking-tight leading-none">DILICART</div>
            <div className="text-emerald-300 text-xs font-medium tracking-widest uppercase">Admin Suite</div>
          </div>
        </div>

        {/* Center content */}
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 bg-emerald-800/60 border border-emerald-700 rounded-full px-4 py-1.5 mb-6">
            <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
            <span className="text-emerald-300 text-xs font-medium tracking-wide">Role-Based Access Control Enabled</span>
          </div>
          <h1 className="text-white text-4xl font-bold leading-tight mb-4">
            Unified Portal for<br />
            <span className="text-emerald-300">Admin & Team</span>
          </h1>
          <p className="text-emerald-200/80 text-base leading-relaxed max-w-md">
            Manage your employees, track orders, monitor revenue, and keep your team aligned — all from one secure, role-protected dashboard.
          </p>

          {/* Feature list */}
          <div className="mt-8 space-y-3">
            {['Admin Control Center with full employee management', 'Employee Portal with personal task & attendance tracking', 'Role-based security — employees never access admin data'].map((f) => (
              <div key={f} className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-emerald-500/30 border border-emerald-500 flex items-center justify-center mt-0.5 flex-shrink-0">
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                    <path d="M2 5l2 2 4-4" stroke="#34d399" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <span className="text-emerald-100/80 text-sm">{f}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom stats */}
        <div className="relative z-10 grid grid-cols-3 gap-4">
          {[{ label: 'Employees', value: '8' }, { label: 'Active Orders', value: '124' }, { label: 'Monthly Rev.', value: '₱589K' }].map((s) => (
            <div key={s.label} className="bg-emerald-800/50 border border-emerald-700/50 rounded-xl p-4">
              <div className="text-white font-bold text-xl">{s.value}</div>
              <div className="text-emerald-300/70 text-xs mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Right login panel */}
      <div className="flex-1 flex flex-col justify-center items-center p-8 bg-slate-50">
        {/* Mobile logo */}
        <div className="lg:hidden flex items-center gap-3 mb-8">
          <div className="w-9 h-9 bg-emerald-600 rounded-xl flex items-center justify-center">
            <ShoppingCart size={18} className="text-white" />
          </div>
          <div className="text-slate-900 font-bold text-lg">DILICART</div>
        </div>

        <div className="w-full max-w-md">
          <div className="mb-8">
            <h2 className="text-slate-900 text-2xl font-bold">Sign in to your account</h2>
            <p className="text-slate-500 text-sm mt-1">Enter your credentials to access your portal</p>
          </div>

          {/* Demo account pills */}
          <div className="mb-6">
            <p className="text-xs text-slate-400 font-medium uppercase tracking-wider mb-2">Quick demo access</p>
            <div className="flex flex-wrap gap-2">
              {DEMO_CREDENTIALS.map((c) => (
                <button
                  key={c.email}
                  onClick={() => fillDemo(c)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                    c.role === 'admin'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
                      : 'bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {c.role === 'admin' ? '⚡ ' : '👤 '}
                  {c.name.split(' ')[0]} ({c.role})
                </button>
              ))}
            </div>
          </div>

          {/* Login form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Email Address</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@dilicart.com"
                  className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-9 pr-10 py-2.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg px-3 py-2.5">
                <AlertCircle size={15} className="text-red-500 flex-shrink-0" />
                <span className="text-red-600 text-sm">{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white font-semibold py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2 text-sm mt-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Authenticating…
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          {/* Credentials hint */}
          <div className="mt-6 p-4 bg-white border border-slate-100 rounded-xl">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Demo Credentials</p>
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded font-medium">Admin</span>
                <span className="font-mono">admin@dilicart.com</span>
                <span className="text-slate-300">|</span>
                <span className="font-mono">Admin@123</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-medium">Employee</span>
                <span className="font-mono">maria@dilicart.com</span>
                <span className="text-slate-300">|</span>
                <span className="font-mono">Maria@123</span>
              </div>
            </div>
          </div>

          <p className="text-center text-xs text-slate-400 mt-6">
            DiliCart Admin Suite · Role-Based Access Control
          </p>
        </div>
      </div>
    </div>
  );
}
