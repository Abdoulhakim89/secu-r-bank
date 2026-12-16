import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import logo_2 from "../assets/logo_2.png"

function initialsFrom(fullName) {
  if (!fullName) return '?';
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function Dashboard() {
  const navigate = useNavigate();
  const clear = useAuthStore((s) => s.clear);

  const [account, setAccount] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [showBalance, setShowBalance] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      fetch('/api/user/balance').then((r) => r.json()),
      fetch('/api/transactions').then((r) => r.json()),
    ])
      .then(([balanceData, txData]) => {
        setAccount(balanceData);
        setTransactions(txData.transactions || []);
      })
      .catch(() => setError('Could not load dashboard'));
  }, []);

  async function logout() {
    await fetch('/api/logout', { method: 'POST' });
    clear();
    navigate('/login');
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-mint/30 to-brand-sky/30 font-sans">
      <header className="bg-white border-b border-brand-ink/10">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
          <img src={logo_2} alt="logo-2" className='w-55' />
          <button onClick={logout} className="text-sm text-brand-gray hover:text-brand-ink">
            Log out
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-10 space-y-8">
        {error && <p className="text-red-600">{error}</p>}

        <section className="bg-white rounded-xl border border-brand-ink/10 p-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-14 h-14 rounded-full bg-brand-ink text-white flex items-center justify-center font-semibold text-lg">
              {initialsFrom(account?.fullName)}
            </div>
            <div>
              <p className="font-semibold text-brand-ink">{account?.fullName || '...'}</p>
              <p className="text-sm text-slate-500">{account?.accountNumber || ''}</p>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500 mb-1">Available balance</p>
              <p className="text-3xl font-semibold text-brand-ink tracking-tight">
                {showBalance ? `$${account?.balance ?? '—'}` : '••••••'}
              </p>
            </div>
            <button
              onClick={() => setShowBalance((v) => !v)}
              className="text-sm border border-slate-200 rounded-md px-3 py-2 hover:bg-slate-50"
            >
              {showBalance ? 'Hide' : 'Show'} balance
            </button>
          </div>
        </section>

        <section className="grid sm:grid-cols-3 gap-4">
          <button
            onClick={() => navigate('/transfer')}
            className="bg-white rounded-xl border border-brand-ink/10 p-5 text-left hover:border-brand-green transition"
          >
            <p className="font-semibold text-brand-ink mb-1">Send money</p>
            <p className="text-sm text-slate-500">Transfer to another account</p>
          </button>
          <div className="bg-white rounded-xl border border-brand-ink/10 p-5">
            <p className="font-semibold text-brand-ink mb-1">Your account number</p>
            <p className="text-sm text-slate-500 font-mono">{account?.accountNumber || '—'}</p>
          </div>
          <div className="bg-white rounded-xl border border-brand-ink/10 p-5">
            <p className="font-semibold text-brand-ink mb-1">Statements</p>
            <p className="text-sm text-slate-500">Coming soon</p>
          </div>
        </section>

        <section className="bg-white rounded-xl border border-brand-ink/10 p-6">
          <h2 className="font-semibold text-brand-ink mb-4">Recent transfers</h2>
          {transactions.length === 0 && (
            <p className="text-sm text-slate-500">No transactions yet.</p>
          )}
          <ul className="divide-y divide-slate-100">
            {transactions.map((t) => (
              <li key={t.id} className="py-3 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-brand-ink">
                    {t.direction === 'sent'
                      ? `To ${t.to_account_number}`
                      : `From ${t.from_account_number}`}
                    {t.status === 'fail' && (
                      <span className="ml-2 text-xs text-red-600 font-semibold">Failed</span>
                    )}
                  </p>
                  {t.note && <p className="text-xs text-slate-500">{t.note}</p>}
                </div>
                <p className={`text-sm font-semibold ${
                  t.status === 'fail' ? 'text-slate-400' : t.direction === 'sent' ? 'text-red-600' : 'text-brand-green-dark'
                }`}>
                  {t.direction === 'sent' ? '-' : '+'}${t.amount}
                </p>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}