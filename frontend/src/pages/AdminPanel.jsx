import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';

export default function AdminPanel() {
  const navigate = useNavigate();
  const clear = useAuthStore((s) => s.clear);
  const [target, setTarget] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  async function check() {
    setLoading(true);
    setResult('');
    const res = await fetch('/api/admin/ping', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ target }),
    });
    const data = await res.json();
    setResult(res.ok ? data.output : data.error || 'request failed');
    setLoading(false);
  }

  async function logout() {
    await fetch('/api/logout', { method: 'POST' });
    clear();
    navigate('/');
  }

  return (
    <div className="max-w-md mx-auto mt-12 px-4 font-sans">
      <h1 className="text-2xl font-bold mb-4">Admin — Server Status Check</h1>
      <div className="flex gap-2 mb-4">
        <input
          placeholder="IP address or hostname"
          value={target}
          onChange={(e) => setTarget(e.target.value)}
          className="border rounded px-3 py-2 flex-1"
        />
        <button onClick={check} disabled={loading || !target}
          className="bg-gray-900 text-white rounded px-4 py-2 hover:bg-gray-700 disabled:opacity-50">
          {loading ? 'Checking…' : 'Check status'}
        </button>
      </div>
      <pre className="bg-black text-green-400 p-3 rounded min-h-[60px] whitespace-pre-wrap text-sm">
        {result}
      </pre>
      <button onClick={logout} className="mt-4 border rounded px-4 py-2 hover:bg-gray-100">Log out</button>
    </div>
  );
}