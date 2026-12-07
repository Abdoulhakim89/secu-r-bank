import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';

export default function Dashboard() {
  const navigate = useNavigate();
  const clear = useAuthStore((s) => s.clear);
  const [balance, setBalance] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/user/balance')
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw new Error(data.error);
        setBalance(data.balance);
      })
      .catch((e) => setError(e.message));
  }, []);

  async function logout() {
    await fetch('/api/logout', { method: 'POST' });
    clear();
    navigate('/');
  }

  return (
    <div className="max-w-sm mx-auto mt-12 px-4 font-sans">
      <h1 className="text-2xl font-bold mb-4">Dashboard</h1>
      {error && <p className="text-red-600">{error}</p>}
      {balance !== null && <h2 className="text-xl font-semibold mb-4">Balance: ${balance}</h2>}
      <button onClick={logout} className="border rounded px-4 py-2 hover:bg-gray-100">Log out</button>
    </div>
  );
}