import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';

export default function Login() {
  const navigate = useNavigate();
  const setUser = useAuthStore((s) => s.setUser);
  const setAdmin = useAuthStore((s) => s.setAdmin);
  const [form, setForm] = useState({ identifier: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    setError('');
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) return setError(data.error || 'Login failed');

    if (data.role === 'admin') {
      setAdmin(true);
      navigate('/admin/panel');
    } else {
      setUser(data.accountId);
      navigate('/dashboard');
    }
  }

  return (
    <div className="min-h-screen flex font-sans">
      {/* Left panel */}
      <div className="hidden md:flex md:w-1/2 bg-slate-900 text-white flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-slate-800 via-slate-900 to-black opacity-80" />
        <div className="relative">
          <span className="text-xl font-bold">Secura Bank.</span>
        </div>
        <div className="relative max-w-sm">
          <h1 className="text-3xl font-bold mb-4">Welcome to Secura Bank.</h1>
          <p className="text-slate-300">
            Manage your accounts, send transfers, and keep track of your
            balance — all in one place.
          </p>
        </div>
        <div className="relative text-xs text-slate-500">
          © 2026 Secura Bank. All rights reserved.
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-sm">
          <div className="mb-10">
            <span className="text-lg font-bold text-slate-900">Secura Bank</span>
          </div>

          <h2 className="text-2xl font-bold text-slate-900 mb-1">Welcome back</h2>
          <p className="text-slate-500 text-sm mb-8">Please enter your details to sign in.</p>

          <form onSubmit={submit} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-1">
                Username or email
              </label>
              <input
                value={form.identifier}
                onChange={(e) => setForm({ ...form, identifier: e.target.value })}
                className="w-full rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-sm font-semibold text-slate-800">Password</label>
                <a href="#" className="text-sm text-blue-600 hover:underline">Forgot password?</a>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full rounded-md border border-slate-200 bg-slate-50 px-4 py-3 pr-11 text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-slate-900 text-white font-semibold rounded-md py-3 hover:bg-slate-700 transition"
            >
              Sign In
            </button>
          </form>

          {error && <p className="text-red-600 text-sm mt-4">{error}</p>}

          <p className="text-center text-xs text-slate-400 mt-8">
            Protected by <span className="font-semibold text-slate-600">Secura Secure Auth</span>
          </p>

          <Link to="/" className="block text-center mt-4 text-sm text-slate-500 underline">
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}