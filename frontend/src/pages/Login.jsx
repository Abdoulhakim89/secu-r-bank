import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import logo_2 from "../assets/logo_2.png"
import logo_1 from "../assets/title_logo.png"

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
    <div className="hidden md:flex md:w-4/9 bg-gradient-to-br from-brand-ink via-slate-900 to-black text-white flex-col justify-between p-10 relative overflow-hidden animate-slide-in-left">
      <div className="relative">
        <span className="text-xl"><span className='font-bold'>Secu-r</span> Bank.</span>
      </div>
      <div className="relative max-w-sm">
        <img src={logo_1} alt='logo 1' className='mb-5'/>
        <h1 className="text-3xl mb-4">Welcome to <span className='font-bold'>Secu-r</span> Bank.</h1>
        <p className="text-slate-300">
          Manage your accounts, send transfers, and keep track of your
          balance; all in one place.
        </p>
      </div>
      <div className="relative text-xs text-slate-500">
        © 2026 Secu-r Bank. All rights reserved.
      </div>
    </div>

      <div className="flex-1 flex items-center justify-center p-8 bg-gradient-to-br from-brand-mint/40 to-brand-sky/40">
        <div className="w-full max-w-sm bg-white rounded-2xl p-6 shadow-sm">
          <div className="mb-10">
            <img src={logo_2} alt="Second Logo" className='w-50'/>
          </div>

          <h2 className="text-2xl font-semibold text-brand-ink mb-1">Welcome back</h2>
          <p className="text-slate-500 text-sm mb-8">Please enter your details to sign in.</p>

          <form onSubmit={submit} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-brand-ink mb-1">
                Username or email
              </label>
              <input
                value={form.identifier}
                onChange={(e) => setForm({ ...form, identifier: e.target.value })}
                className="w-full rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-brand-ink focus:outline-none focus:ring-2 focus:ring-brand-green"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-sm font-semibold text-brand-ink">Password</label>
                <a href="#" className="text-sm text-brand-green-dark hover:underline">Forgot password?</a>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full rounded-md border border-slate-200 bg-slate-50 px-4 py-3 pr-11 text-brand-ink focus:outline-none focus:ring-2 focus:ring-brand-green"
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
              className="w-full bg-brand-ink text-white font-semibold rounded-md py-3 hover:bg-slate-800 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200"
            >
              Sign In
            </button>
          </form>

          {error && <p className="text-red-600 text-sm mt-4">{error}</p>}

          <p className="text-center text-xs text-slate-400 mt-8">
            Protected by <span className="font-semibold text-brand-gray">Secura Secure Auth</span>
          </p>

          <Link to="/" className="block text-center mt-4 text-sm text-slate-500 underline">
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}