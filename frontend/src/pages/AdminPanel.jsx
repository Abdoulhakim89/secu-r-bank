import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';

function ServerIcon({ status }) {
  const color =
    status === 'online' ? 'text-green-600' : status === 'offline' ? 'text-red-600' : 'text-slate-400';
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`w-8 h-8 ${color}`}>
      <rect x="3" y="4" width="18" height="6" rx="1" stroke="currentColor" strokeWidth="1.5" />
      <rect x="3" y="14" width="18" height="6" rx="1" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="7" cy="7" r="1" fill="currentColor" />
      <circle cx="7" cy="17" r="1" fill="currentColor" />
    </svg>
  );
}

export default function AdminPanel() {
  const navigate = useNavigate();
  const clear = useAuthStore((s) => s.clear);

  const [stats, setStats] = useState(null);
  const [servers, setServers] = useState([]); // { id, target, status, lastChecked, lastResponse }
  const [contextMenu, setContextMenu] = useState(null); // { x, y, serverId }
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTarget, setNewTarget] = useState('');
  const [selectedServerId, setSelectedServerId] = useState(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [editingServerId, setEditingServerId] = useState(null);
  const [editValue, setEditValue] = useState('');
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
      { id: nextId.current++, target: newTarget.trim(), status: 'unknown', lastChecked: null, lastResponse: '' },
    ]);
    setNewTarget('');
    setShowAddForm(false);
  }

  function deleteServer(id) {
    setServers((s) => s.filter((srv) => srv.id !== id));
    if (selectedServerId === id) setSelectedServerId(null);
    setContextMenu(null);
  }

  function startEdit(id) {
    const server = servers.find((s) => s.id === id);
    if (!server) return;
    setEditingServerId(id);
    setEditValue(server.target);
    setContextMenu(null);
  }

  function saveEdit(e) {
    e.preventDefault();
    setServers((s) =>
      s.map((srv) =>
        srv.id === editingServerId
          ? { ...srv, target: editValue.trim(), status: 'unknown', lastResponse: '', lastChecked: null }
          : srv
      )
    );
    setEditingServerId(null);
  }

  async function checkHealth(id) {
    setSelectedServerId(id);
    const server = servers.find((s) => s.id === id);
    if (!server) return;

    const res = await fetch('/api/admin/ping', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ target: server.target }),
    });
    const data = await res.json();
    const status = res.ok && data.output ? 'online' : 'offline';
    const response = data.output || data.error || 'No response';

    setServers((s) =>
      s.map((srv) =>
        srv.id === id
          ? { ...srv, status, lastChecked: new Date().toLocaleTimeString(), lastResponse: response }
          : srv
      )
    );
  }

  async function logout() {
    await fetch('/api/logout', { method: 'POST' });
    clear();
    navigate('/');
  }

  const selectedServer = servers.find((s) => s.id === selectedServerId);

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <header className="bg-white border-b border-slate-200 relative">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <span className="font-bold text-slate-900">Secura Bank — Admin</span>
          <div className="flex items-center gap-4">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowNotifications((v) => !v);
              }}
              className="relative text-slate-500 hover:text-slate-800"
            >
              <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6">
                <path
                  d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path d="M13.73 21a2 2 0 01-3.46 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>
            <button onClick={logout} className="text-sm text-slate-500 hover:text-slate-800">
              Log out
            </button>
          </div>
        </div>

        {showNotifications && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute right-6 top-14 w-72 bg-white border border-slate-200 rounded-lg shadow-lg p-4 z-50"
          >
            <p className="font-semibold text-slate-900 text-sm mb-2">Notifications</p>
            <p className="text-sm text-slate-500">No new notifications.</p>
          </div>
        )}
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10 space-y-8">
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
            <form onSubmit={addServer} className="flex gap-2 mb-6">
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
            <div className="flex flex-wrap gap-6">
              {servers.map((srv) => (
                <div key={srv.id} className="flex flex-col items-center gap-1 w-24">
                  {editingServerId === srv.id ? (
                    <form onSubmit={saveEdit} className="w-full">
                      <input
                        autoFocus
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        onBlur={saveEdit}
                        className="w-full text-xs border border-slate-300 rounded px-1 py-1 text-center"
                      />
                    </form>
                  ) : (
                    <button
                      onClick={() => checkHealth(srv.id)}
                      onContextMenu={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setContextMenu({ x: e.clientX, y: e.clientY, serverId: srv.id });
                      }}
                      className={`flex flex-col items-center gap-1 p-2 rounded-lg select-none w-full ${
                        selectedServerId === srv.id ? 'bg-slate-100' : 'hover:bg-slate-50'
                      }`}
                    >
                      <ServerIcon status={srv.status} />
                      <span className="text-xs text-slate-700 font-mono truncate w-full text-center">
                        {srv.target}
                      </span>
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {selectedServer && (
            <div className="mt-6 border-t border-slate-100 pt-4">
              <p className="text-sm font-medium text-slate-900 mb-1">
                {selectedServer.target}
                {selectedServer.lastChecked && (
                  <span className="text-xs text-slate-400 font-normal ml-2">
                    last checked {selectedServer.lastChecked}
                  </span>
                )}
              </p>
              <pre className="bg-black text-green-400 text-xs p-3 rounded min-h-[48px] whitespace-pre-wrap">
                {selectedServer.lastResponse || 'Checking…'}
              </pre>
            </div>
          )}
        </section>
      </main>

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
            onClick={() => startEdit(contextMenu.serverId)}
            className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
          >
            Edit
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