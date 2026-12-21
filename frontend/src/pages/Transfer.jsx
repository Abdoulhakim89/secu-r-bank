import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export default function Transfer() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ toAccountNumber: '', amount: '', note: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [redirecting, setRedirecting] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError('');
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

    if (!res.ok) {
      setLoading(false);
      return setError(data.error || 'Transfer failed');
    }

    setRedirecting(true);
    await sleep(1000);
    navigate('/dashboard');
  }

  const inputClass =
    'w-full rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-brand-ink focus:outline-none focus:ring-2 focus:ring-brand-green';

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-mint/30 to-brand-sky/30 font-sans">
      <header className="bg-white border-b border-brand-ink/10">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
          <span className="font-extrabold text-brand-ink">Secu-r Bank</span>
          <button onClick={() => navigate('/dashboard')} className="text-sm text-brand-gray hover:text-brand-ink">
            Back to dashboard
          </button>
        </div>
      </header>

      <main className="max-w-md mx-auto px-6 py-10">
        <div className="bg-white rounded-xl border border-brand-ink/10 p-6">
          <h1 className="text-2xl font-bold text-brand-ink mb-1">Send money</h1>
          <p className="text-slate-500 text-sm mb-6">Transfer to another Secu-r Bank account.</p>

          {redirecting ? (
            <div className="flex flex-col items-center gap-3 py-8">
              <div className="w-8 h-8 border-2 border-brand-green-dark border-t-transparent rounded-full animate-spin" />
              <p className="text-sm text-brand-green-dark font-medium">Transfer successful — redirecting…</p>
            </div>
          ) : (
            <>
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

                <div className="flex gap-3 mt-2">
                  <button
                    type="button"
                    onClick={() => setShowCancelConfirm(true)}
                    disabled={loading}
                    className="flex-1 border border-slate-200 text-brand-ink font-semibold rounded-md py-3 hover:bg-slate-50 disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 bg-brand-ink text-white font-semibold rounded-md py-3 hover:bg-slate-800 disabled:opacity-50"
                  >
                    {loading ? 'Sending…' : 'Send'}
                  </button>
                </div>
              </form>

              {error && <p className="text-red-600 text-sm mt-4">{error}</p>}
            </>
          )}
        </div>
      </main>

      {showCancelConfirm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-sm">
            <h2 className="font-semibold text-brand-ink mb-2">Cancel this transfer?</h2>
            <p className="text-sm text-slate-500 mb-6">
              Your entered details will be lost and you'll be returned to your dashboard.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowCancelConfirm(false)}
                className="flex-1 border border-slate-200 text-brand-ink font-medium rounded-md py-2.5 hover:bg-slate-50"
              >
                Keep editing
              </button>
              <button
                onClick={() => navigate('/dashboard')}
                className="flex-1 bg-red-600 text-white font-medium rounded-md py-2.5 hover:bg-red-700"
              >
                Yes, cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}