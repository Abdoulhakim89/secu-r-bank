import { useState } from 'react';
import { Link } from 'react-router-dom';
import logo_2 from "../assets/logo_2.png"


export default function Signup() {
  const [form, setForm] = useState({ username: '', fullName: '', dateOfBirth: '', nationalId: '', password: '' });
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    setError('');
    const res = await fetch('/api/accounts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) return setError(data.error || 'Signup failed');
    setResult(data);
  }

  const inputClass = "w-full rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-brand-ink focus:outline-none focus:ring-2 focus:ring-brand-green";

  return (
    <div className="min-h-screen flex items-center justify-center font-sans bg-gradient-to-br from-brand-mint/40 to-brand-sky/40 p-8">
      <div className="w-full max-w-sm bg-white rounded-2xl p-8 shadow-sm">
        <img src={logo_2} alt="logo 2" className='w-50 my-5' />
        <h1 className="text-2xl font-bold text-brand-ink mb-1">Create account</h1>
        <p className="text-slate-500 text-sm mb-6">Open a new TS Bank account.</p>

        <form onSubmit={submit} className="flex flex-col gap-3">
          <input placeholder="username" value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })}
            className={inputClass} />
          <input placeholder="full name" value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            className={inputClass} />
          <input type="date" value={form.dateOfBirth}
            onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
            className={inputClass} />
          <input placeholder="national ID (16 digits)" value={form.nationalId}
            onChange={(e) => setForm({ ...form, nationalId: e.target.value })}
            maxLength={16}
            className={inputClass} />
          <input placeholder="password" type="password" value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className={inputClass} />
          <button type="submit" className="bg-brand-ink text-white font-semibold rounded-md py-3 hover:bg-slate-800 mt-2">
            Create
          </button>
        </form>

        {error && <p className="text-red-600 text-sm mt-4">{error}</p>}
        {result && (
          <p className="mt-4 text-sm text-brand-green-dark font-medium">
            Account created — number {result.accountNumber}, balance {result.balance}
          </p>
        )}

        <div className="flex gap-4 mt-6 text-sm text-slate-500">
          <Link to="/login" className="underline">Go to login</Link>
          <Link to="/" className="underline">Back</Link>
        </div>
      </div>
    </div>
  );
}