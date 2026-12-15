import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

export default function Transfer() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ toAccountNumber: '', amount: '', note: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError('');
    setSuccess(false);
    setLoading(true);

    const res = await fetch('/api/transfer', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        toAccountNumber: form.toAccountNumber,
        amount: Number(form.amount),
        note: form.note,
      }),
    });
    const data = await res.json();
    setLoading(false);

    if (!res.ok) return setError(data.error || 'Transfer failed');

    setSuccess(true);
    setForm({ toAccountNumber: '', amount: '', note: '' });
  }

  const inputClass =
    'w-full rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-brand-ink focus:outline-none focus:ring-2 focus:ring-brand-green';

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-mint/30 to-brand-sky/30 font-sans">
      <header className="bg-white border-b border-brand-ink/10">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
          <span className="font-extrabold text-brand-ink">Secura Bank</span>
          <button onClick={() => navigate('/dashboard')} className="text-sm text-brand-gray hover:text-brand-ink">
            Back to dashboard
          </button>
        </div>
      </header>

      <main className="max-w-md mx-auto px-6 py-10">
        <div className="bg-white rounded-xl border border-brand-ink/10 p-6">
          <h1 className="text-2xl font-bold text-brand-ink mb-1">Send money</h1>
          <p className="text-slate-500 text-sm mb-6">Transfer to another Secura Bank account.</p>

          <form onSubmit={submit} className="flex flex-col gap-4">
            <div>
              <label className="block text-sm font-semibold text-brand-ink mb-1">
                Recipient account number
              </label>
              <input
                value={form.toAccountNumber}
                onChange={(e) => setForm({ ...form, toAccountNumber: e.target.value })}
                placeholder="45020001234"
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-brand-ink mb-1">Amount</label>
              <input
                type="number"
                min="1"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-brand-ink mb-1">Note (optional)</label>
              <input
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
                className={inputClass}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="bg-brand-ink text-white font-semibold rounded-md py-3 hover:bg-slate-800 disabled:opacity-50 mt-2"
            >
              {loading ? 'Sending…' : 'Send'}
            </button>
          </form>

          {error && <p className="text-red-600 text-sm mt-4">{error}</p>}
          {success && (
            <div className="mt-4 text-sm text-brand-green-dark font-medium">
              Transfer sent successfully.{' '}
              <Link to="/dashboard" className="underline">
                Back to dashboard
              </Link>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}