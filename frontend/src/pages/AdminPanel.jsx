import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';

export default function AdminPanel() {
  const navigate = useNavigate();
  const clear = useAuthStore((s) => s.clear);

  const [stats, setStats] = useState(null);
  const [servers, setServers] = useState([]); 
  const [contextMenu, setContextMenu] = useState(null); 
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTarget, setNewTarget] = useState('');
  const nextId = useRef(1);

  useEffect(() => {
    fetch('/api/admin/stats')
      .then((r) => r.json())
      .then(setStats)
      .catch(() => {});
  }, []);

  useEffect(() => {
    const closeMenu = () => setContextMenu(null);
    window.addEventListener('click', closeMenu);
    return () => window.removeEventListener('click', closeMenu);
  }, []);

  function addServer(e) {
    e.preventDefault();
    if (!newTarget.trim()) return;
    setServers((s) => [
      ...s,
      { id: nextId.current++, target: newTarget.trim(), status: 'unknown', lastChecked: null },
    ]);
    setNewTarget('');
    setShowAddForm(false);
  }

  function deleteServer(id) {
    setServers((s) => s.filter((srv) => srv.id !== id));
    setContextMenu(null);
  }

  async function checkHealth(id) {
    setContextMenu(null);
    const server = servers.find((s) => s.id === id);
    if (!server) return;

    const res = await fetch('/api/admin/ping', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ target: server.target }),
    });
    const data = await res.json();
    const status = res.ok && data.output ? 'online' : 'offline';

    setServers((s) =>
      s.map((srv) =>
        srv.id === id ? { ...srv, status, lastChecked: new Date().toLocaleTimeString() } : srv
      )
    );
  }

  async function logout() {
    await fetch('/api/logout', { method: 'POST' });
    clear();
    navigate('/');
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <span className="font-bold text-slate-900">Secura Bank — Admin</span>
          <button onClick={logout} className="text-sm text-slate-500 hover:text-slate-800">
            Log out
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10 space-y-8">
        {/* Stats */}
        <section className="grid sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <p className="text-sm text-slate-500 mb-1">Accounts created</p>
            <p className="text-2xl font-bold text-slate-900">{stats?.totalAccounts ?? '—'}</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <p className="text-sm text-slate-500 mb-1">Transactions completed</p>
            <p className="text-2xl font-bold text-green-600">{stats?.completedTransactions ?? '—'}</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <p className="text-sm text-slate-500 mb-1">Transactions failed</p>
            <p className="text-2xl font-bold text-red-600">{stats?.failedTransactions ?? '—'}</p>
          </div>
        </section>

        {/* Notifications (frontend-only placeholder) */}
        <section className="bg-white rounded-xl border border-slate-200 p-6">
          <h2 className="font-semibold text-slate-900 mb-4">Notifications</h2>
          <p className="text-sm text-slate-500">No new notifications.</p>
        </section>

        {/* Server health */}
        <section className="bg-white rounded-xl border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-900">Server health</h2>
            <button
              onClick={() => setShowAddForm((v) => !v)}
              className="text-sm bg-slate-900 text-white rounded-md px-3 py-2 hover:bg-slate-700"
            >
              + Add server
            </button>
          </div>

          {showAddForm && (
            <form onSubmit={addServer} className="flex gap-2 mb-4">
              <input
                autoFocus
                placeholder="Domain or IP address"
                value={newTarget}
                onChange={(e) => setNewTarget(e.target.value)}
                className="flex-1 border border-slate-200 rounded-md px-3 py-2"
              />
              <button type="submit" className="bg-slate-900 text-white rounded-md px-4 py-2 hover:bg-slate-700">
                Add
              </button>
            </form>
          )}

          {servers.length === 0 ? (
            <p className="text-sm text-slate-500">No servers added yet.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {servers.map((srv) => (
                <li
                  key={srv.id}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    setContextMenu({ x: e.clientX, y: e.clientY, serverId: srv.id });
                  }}
                  className="py-3 flex items-center justify-between cursor-default select-none"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-900 font-mono">{srv.target}</p>
                    {srv.lastChecked && (
                      <p className="text-xs text-slate-400">Last checked {srv.lastChecked}</p>
                    )}
                  </div>
                  <span
                    className={`text-xs font-semibold px-2 py-1 rounded-full ${
                      srv.status === 'online'
                        ? 'bg-green-100 text-green-700'
                        : srv.status === 'offline'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {srv.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>

      {/* Context menu */}
      {contextMenu && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{ top: contextMenu.y, left: contextMenu.x }}
          className="fixed bg-white border border-slate-200 rounded-md shadow-lg py-1 w-40 z-50"
        >
          <button
            onClick={() => checkHealth(contextMenu.serverId)}
            className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
          >
            Check health
          </button>
          <button
            onClick={() => deleteServer(contextMenu.serverId)}
            className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50"
          >
            Delete server
          </button>
        </div>
      )}
    </div>
  );
}