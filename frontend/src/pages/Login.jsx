import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';

export default function Login() {
  const navigate = useNavigate();
  const setUser = useAuthStore((s) => s.setUser);
  const setAdmin = useAuthStore((s) => s.setAdmin);
  const [form, setForm] = useState({ identifier: '', password: '' });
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
    if(data.role === 'admin') {
      setAdmin(true)
      navigate('/admin/panel')
     } else {
      setUser(data.accountId)
      navigate('/dashboard')
     }
  }

  return (
    <div className="max-w-sm mx-auto mt-12 px-4 font-sans">
      <h1 className="text-2xl font-bold mb-4">Login</h1>
      <form onSubmit={submit} className="flex flex-col gap-3">
        <input placeholder="username or email" value={form.identifier}
          onChange={(e) => setForm({ ...form, identifier: e.target.value })}
          className="border rounded px-3 py-2" />
        <input placeholder="password" type="password" value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          className="border rounded px-3 py-2" />
        <button type="submit" className="bg-gray-900 text-white rounded px-4 py-2 hover:bg-gray-700">Log in</button>
      </form>
      {error && <p className="text-red-600 mt-3">{error}</p>}
      <Link to="/" className="block mt-4 text-sm text-gray-500 underline">Back</Link>
    </div>
  );
}