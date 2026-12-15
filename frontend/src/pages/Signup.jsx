import { useState } from 'react';
import { Link } from 'react-router-dom';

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

  return (
    <div className="max-w-sm mx-auto mt-12 px-4 font-sans">
      <h1 className="text-2xl font-bold mb-4">Create account</h1>
      <form onSubmit={submit} className="flex flex-col gap-3">
        <input placeholder="username" value={form.username}
          onChange={(e) => setForm({ ...form, username: e.target.value })}
          className="border rounded px-3 py-2" />
          <input placeholder="full name" value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            className="border rounded px-3 py-2" />
          <input type="date" value={form.dateOfBirth}
            onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
            className="border rounded px-3 py-2" />
          <input placeholder="national ID (16 digits)" value={form.nationalId}
            onChange={(e) => setForm({ ...form, nationalId: e.target.value })}
            maxLength={16}
            className="border rounded px-3 py-2" />
        <input placeholder="password" type="password" value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          className="border rounded px-3 py-2" />
        <button type="submit" className="bg-gray-900 text-white rounded px-4 py-2 hover:bg-gray-700">Create</button>
      </form>
      {error && <p className="text-red-600 mt-3">{error}</p>}
      {result && <p className="mt-3 text-sm text-gray-700">Account created — id {result.accountID}, balance {result.balance}</p>}
      <div className="flex gap-4 mt-4 text-sm text-gray-500">
        <Link to="/login" className="underline">Go to login</Link>
        <Link to="/" className="underline">Back</Link>
      </div>
    </div>
  );
}