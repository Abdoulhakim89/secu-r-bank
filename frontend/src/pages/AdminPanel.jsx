import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import logo_2 from "../assets/logo_2.png"

const SERVERS_STORAGE_KEY = 'secura-admin-servers';
const SIDEBAR_COLLAPSED_KEY = 'secura-admin-sidebar-collapsed';

function ServerIcon({ status }) {
  const color =
    status === 'online' ? 'text-brand-green-dark' : status === 'offline' ? 'text-red-600' : 'text-slate-400';
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`w-8 h-8 ${color}`}>
      <rect x="3" y="4" width="18" height="6" rx="1" stroke="currentColor" strokeWidth="1.5" />
      <rect x="3" y="14" width="18" height="6" rx="1" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="7" cy="7" r="1" fill="currentColor" />
      <circle cx="7" cy="17" r="1" fill="currentColor" />
    </svg>
  );
}

function StatIcon({ kind }) {
  if (kind === 'accounts') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5">
        <circle cx="12" cy="8" r="3.5" stroke="currentColor" strokeWidth="1.5" />
        <path d="M5 20c1.5-4 4-6 7-6s5.5 2 7 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === 'success') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5">
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" />
        <path d="M8 12.5l2.5 2.5L16 9.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" />
      <path d="M9 9l6 6M15 9l-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function TransactionDonut({ completed, failed }) {
  const total = (completed || 0) + (failed || 0);
  const pct = total > 0 ? completed / total : 0;
  const r = 36;
  const circumference = 2 * Math.PI * r;
  const dash = circumference * pct;

  return (
    <div className="flex items-center gap-5">
      <svg viewBox="0 0 96 96" className="w-24 h-24 -rotate-90 shrink-0">
        <circle cx="48" cy="48" r={r} fill="none" stroke="#fee2e2" strokeWidth="10" />
        <circle
          cx="48" cy="48" r={r} fill="none"
          stroke="currentColor" className="text-brand-green-dark"
          strokeWidth="10" strokeLinecap="round"
          strokeDasharray={`${dash} ${circumference - dash}`}
        />
      </svg>
      <div>
        <p className="text-2xl font-extrabold text-brand-ink">
          {total > 0 ? `${Math.round(pct * 100)}%` : '—'}
        </p>
        <p className="text-sm text-slate-500">success rate</p>
        <div className="flex gap-4 mt-2 text-xs">
          <span className="flex items-center gap-1 text-slate-600">
            <span className="w-2 h-2 rounded-full bg-brand-green-dark inline-block" /> {completed ?? 0} completed
          </span>
          <span className="flex items-center gap-1 text-slate-600">
            <span className="w-2 h-2 rounded-full bg-red-300 inline-block" /> {failed ?? 0} failed
          </span>
        </div>
      </div>
    </div>
  );
}

// Sidebar icons — simple, consistent stroke style
const NAV_ICONS = {
  overview: (
    <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 shrink-0">
      <rect x="3" y="3" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      <rect x="13" y="3" width="8" height="5" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      <rect x="13" y="10" width="8" height="11" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      <rect x="3" y="13" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  ),
  users: (
    <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 shrink-0">
      <circle cx="9" cy="8" r="3" stroke="currentColor" strokeWidth="1.5" />
      <path d="M3 20c1.2-3.2 3.2-5 6-5s4.8 1.8 6 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="17" cy="7" r="2.2" stroke="currentColor" strokeWidth="1.5" />
      <path d="M15.5 20c.6-2.4 1.8-3.8 3.5-4.3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),
  transactions: (
    <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 shrink-0">
      <path d="M4 7h13l-3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M20 17H7l3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  servers: (
    <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 shrink-0">
      <rect x="3" y="4" width="18" height="6" rx="1" stroke="currentColor" strokeWidth="1.5" />
      <rect x="3" y="14" width="18" height="6" rx="1" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="7" cy="7" r="1" fill="currentColor" />
      <circle cx="7" cy="17" r="1" fill="currentColor" />
    </svg>
  ),
};

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview' },
  { id: 'users', label: 'Users' },
  { id: 'transactions', label: 'Transactions' },
  { id: 'servers', label: 'Server health' },
];

export default function AdminPanel() {
  const navigate = useNavigate();
  const clear = useAuthStore((s) => s.clear);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try {
      return localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const [activeView, setActiveView] = useState('overview');
  const [stats, setStats] = useState(null);

  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [usersError, setUsersError] = useState('');
  const [userSearch, setUserSearch] = useState('');

  const [adminTx, setAdminTx] = useState([]);
  const [adminTxLoading, setAdminTxLoading] = useState(false);
  const [adminTxError, setAdminTxError] = useState('');

  const [servers, setServers] = useState(() => {
    try {
      const saved = localStorage.getItem(SERVERS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [contextMenu, setContextMenu] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTarget, setNewTarget] = useState('');
  const [selectedServerId, setSelectedServerId] = useState(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [editingServerId, setEditingServerId] = useState(null);
  const [editValue, setEditValue] = useState('');
  const nextId = useRef(servers.reduce((max, s) => Math.max(max, s.id), 0) + 1);

  useEffect(() => {
    fetch('/api/admin/stats').then((r) => r.json()).then(setStats).catch(() => {});
  }, []);

  useEffect(() => {
    const closeMenu = () => setContextMenu(null);
    window.addEventListener('click', closeMenu);
    return () => window.removeEventListener('click', closeMenu);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(SERVERS_STORAGE_KEY, JSON.stringify(servers));
    } catch {}
  }, [servers]);

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(sidebarCollapsed));
    } catch {}
  }, [sidebarCollapsed]);

  useEffect(() => {
    if (activeView !== 'users' || users.length > 0) return;
    setUsersLoading(true);
    setUsersError('');
    fetch('/api/users')
      .then((r) => {
        if (!r.ok) throw new Error('Could not load users');
        return r.json();
      })
      .then(setUsers)
      .catch((e) => setUsersError(e.message))
      .finally(() => setUsersLoading(false));
  }, [activeView, users.length]);

  useEffect(() => {
    if (activeView !== 'transactions' || adminTx.length > 0) return;
    setAdminTxLoading(true);
    setAdminTxError('');
    fetch('/api/admin/transactions')
      .then((r) => {
        if (!r.ok) throw new Error('Could not load transactions');
        return r.json();
      })
      .then((data) => setAdminTx(data.transactions || []))
      .catch((e) => setAdminTxError(e.message))
      .finally(() => setAdminTxLoading(false));
  }, [activeView, adminTx.length]);

  function addServer(e) {
    e.preventDefault();
    if (!newTarget.trim()) return;
    setServers((s) => [...s, { id: nextId.current++, target: newTarget.trim(), status: 'unknown', lastChecked: null, lastResponse: '' }]);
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
    setServers((s) => s.map((srv) => srv.id === editingServerId
      ? { ...srv, target: editValue.trim(), status: 'unknown', lastResponse: '', lastChecked: null }
      : srv));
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
    setServers((s) => s.map((srv) => srv.id === id
      ? { ...srv, status, lastChecked: new Date().toLocaleTimeString(), lastResponse: response }
      : srv));
  }

  async function logout() {
    await fetch('/api/logout', { method: 'POST' });
    clear();
    navigate('/login');
  }

  const selectedServer = servers.find((s) => s.id === selectedServerId);
  const onlineCount = servers.filter((s) => s.status === 'online').length;
  const offlineCount = servers.filter((s) => s.status === 'offline').length;
  const unknownCount = servers.filter((s) => s.status === 'unknown').length;

  const filteredUsers = users.filter((u) =>
    u.accountNumber?.toLowerCase().includes(userSearch.trim().toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-mint/30 to-brand-sky/30 font-sans flex">
      {/* Sidebar */}
      <aside className={`bg-white border-r border-brand-ink/10 flex flex-col shrink-0 transition-all duration-200 ${sidebarCollapsed ? 'w-16' : 'w-56'}`}>
        <div className={`h-16 flex items-center border-b border-brand-ink/10 ${sidebarCollapsed ? 'justify-center px-2' : 'px-5'}`}>
          {sidebarCollapsed ? (
            <span className="font-extrabold text-brand-ink">SB</span>
          ) : (
            <img src={logo_2} alt="" className="w-32" />
          )}
        </div>

        <nav className="flex-1 py-4">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveView(item.id)}
              title={sidebarCollapsed ? item.label : undefined}
              className={`w-full flex items-center gap-3 text-sm font-medium transition-colors ${
                sidebarCollapsed ? 'justify-center px-0 py-3' : 'px-5 py-2.5'
              } ${
                activeView === item.id
                  ? 'bg-brand-mint/30 text-brand-ink border-r-2 border-brand-green-dark'
                  : 'text-slate-500 hover:text-brand-ink hover:bg-slate-50'
              }`}
            >
              {NAV_ICONS[item.id]}
              {!sidebarCollapsed && <span>{item.label}</span>}
            </button>
          ))}
        </nav>

        <button
          onClick={() => setSidebarCollapsed((v) => !v)}
          className="m-4 flex items-center justify-center text-slate-400 hover:text-brand-ink border border-slate-200 rounded-md h-8"
        >
          <svg viewBox="0 0 24 24" fill="none" className={`w-4 h-4 transition-transform ${sidebarCollapsed ? 'rotate-180' : ''}`}>
            <path d="M15 5l-7 7 7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        <button
          onClick={logout}
          className={`mb-4 text-sm text-slate-500 hover:text-brand-ink ${sidebarCollapsed ? 'text-center' : 'text-left px-5'}`}
        >
          {sidebarCollapsed ? '⏻' : 'Log out'}
        </button>
      </aside>

      {/* Main column */}
      <div className="flex-1 min-w-0">
        <header className="bg-white border-b border-brand-ink/10 relative">
          <div className="px-8 h-16 flex items-center justify-end">
            <button onClick={(e) => { e.stopPropagation(); setShowNotifications((v) => !v); }} className="relative text-brand-gray hover:text-brand-ink">
              <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6">
                <path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M13.73 21a2 2 0 01-3.46 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          {showNotifications && (
            <div onClick={(e) => e.stopPropagation()} className="absolute right-6 top-14 w-72 bg-white border border-brand-ink/10 rounded-lg shadow-lg p-4 z-50">
              <p className="font-semibold text-brand-ink text-sm mb-2">Notifications</p>
              <p className="text-sm text-slate-500">No new notifications.</p>
            </div>
          )}
        </header>

        <main className="max-w-5xl mx-auto px-8 py-10 space-y-8">
          {activeView === 'overview' && (
            <>
              <section className="grid sm:grid-cols-3 gap-4">
                <div className="bg-white rounded-xl border border-brand-ink/10 p-5">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm text-slate-500">Accounts created</p>
                    <span className="text-brand-ink/40"><StatIcon kind="accounts" /></span>
                  </div>
                  <p className="text-3xl font-extrabold text-brand-ink">{stats?.totalAccounts ?? '—'}</p>
                </div>
                <div className="bg-white rounded-xl border border-brand-ink/10 p-5">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm text-slate-500">Transactions completed</p>
                    <span className="text-brand-green-dark/60"><StatIcon kind="success" /></span>
                  </div>
                  <p className="text-3xl font-extrabold text-brand-green-dark">{stats?.completedTransactions ?? '—'}</p>
                </div>
                <div className="bg-white rounded-xl border border-brand-ink/10 p-5">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm text-slate-500">Transactions failed</p>
                    <span className="text-red-400"><StatIcon kind="fail" /></span>
                  </div>
                  <p className="text-3xl font-extrabold text-red-600">{stats?.failedTransactions ?? '—'}</p>
                </div>
              </section>

              <section className="bg-white rounded-xl border border-brand-ink/10 p-6">
                <h2 className="font-semibold text-brand-ink mb-4">Transaction health</h2>
                <TransactionDonut completed={stats?.completedTransactions} failed={stats?.failedTransactions} />
              </section>
            </>
          )}

          {activeView === 'users' && (
            <section className="bg-white rounded-xl border border-brand-ink/10 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-brand-ink">Registered users</h2>
                <input
                  placeholder="Search by account number"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  className="border border-slate-200 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-green"
                />
              </div>
              {usersLoading && <p className="text-sm text-slate-500">Loading…</p>}
              {usersError && <p className="text-sm text-red-600">{usersError}</p>}
              {!usersLoading && !usersError && (
                <>
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-slate-500 border-b border-slate-100">
                        <th className="py-2 font-medium">Account number</th>
                        <th className="py-2 font-medium">Name</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUsers.slice(0, 50).map((u) => (
                        <tr key={u.id} className="border-b border-slate-50">
                          <td className="py-2 font-mono text-brand-ink">{u.accountNumber}</td>
                          <td className="py-2 text-slate-700">{u.fullName}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {filteredUsers.length === 0 && (
                    <p className="text-sm text-slate-500 mt-3">No matching accounts.</p>
                  )}
                  {filteredUsers.length > 50 && (
                    <p className="text-xs text-slate-400 mt-3">Showing first 50 of {filteredUsers.length} matches.</p>
                  )}
                </>
              )}
            </section>
          )}

          {activeView === 'transactions' && (
            <section className="bg-white rounded-xl border border-brand-ink/10 p-6">
              <h2 className="font-semibold text-brand-ink mb-4">Recent transactions (all accounts)</h2>
              {adminTxLoading && <p className="text-sm text-slate-500">Loading…</p>}
              {adminTxError && <p className="text-sm text-red-600">{adminTxError}</p>}
              {!adminTxLoading && !adminTxError && (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-slate-500 border-b border-slate-100">
                      <th className="py-2 font-medium">From</th>
                      <th className="py-2 font-medium">To</th>
                      <th className="py-2 font-medium">Amount</th>
                      <th className="py-2 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {adminTx.map((t) => (
                      <tr key={t.id} className="border-b border-slate-50">
                        <td className="py-2 font-mono text-slate-700">{t.fromAccountNumber}</td>
                        <td className="py-2 font-mono text-slate-700">{t.toAccountNumber}</td>
                        <td className="py-2 text-brand-ink font-medium">${t.amount}</td>
                        <td className="py-2">
                          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                            t.status === 'success' ? 'bg-brand-mint/40 text-brand-green-dark' : 'bg-red-50 text-red-600'
                          }`}>
                            {t.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
              {!adminTxLoading && !adminTxError && adminTx.length === 0 && (
                <p className="text-sm text-slate-500">No transactions yet.</p>
              )}
            </section>
          )}

          {activeView === 'servers' && (
            <section className="bg-white rounded-xl border border-brand-ink/10 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-brand-ink">Server health</h2>
                <button onClick={() => setShowAddForm((v) => !v)} className="text-sm bg-brand-ink text-white rounded-md px-3 py-2 hover:bg-slate-800">
                  + Add server
                </button>
              </div>

              {servers.length > 0 && (
                <div className="flex gap-3 mb-5 text-xs">
                  <span className="flex items-center gap-1.5 bg-brand-mint/30 text-brand-green-dark font-medium px-2.5 py-1 rounded-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-green-dark" /> {onlineCount} online
                  </span>
                  <span className="flex items-center gap-1.5 bg-red-50 text-red-600 font-medium px-2.5 py-1 rounded-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500" /> {offlineCount} offline
                  </span>
                  <span className="flex items-center gap-1.5 bg-slate-100 text-slate-500 font-medium px-2.5 py-1 rounded-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400" /> {unknownCount} unchecked
                  </span>
                </div>
              )}

              {showAddForm && (
                <form onSubmit={addServer} className="flex gap-2 mb-6">
                  <input autoFocus placeholder="Domain or IP address" value={newTarget} onChange={(e) => setNewTarget(e.target.value)}
                    className="flex-1 border border-slate-200 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-green" />
                  <button type="submit" className="bg-brand-ink text-white rounded-md px-4 py-2 hover:bg-slate-800">Add</button>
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
                          <input autoFocus value={editValue} onChange={(e) => setEditValue(e.target.value)} onBlur={saveEdit}
                            className="w-full text-xs border border-slate-300 rounded px-1 py-1 text-center" />
                        </form>
                      ) : (
                        <button
                          onClick={() => checkHealth(srv.id)}
                          onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); setContextMenu({ x: e.clientX, y: e.clientY, serverId: srv.id }); }}
                          className={`flex flex-col items-center gap-1 p-2 rounded-lg select-none w-full ${selectedServerId === srv.id ? 'bg-brand-mint/30' : 'hover:bg-slate-50'}`}
                        >
                          <ServerIcon status={srv.status} />
                          <span className="text-xs text-slate-700 font-mono truncate w-full text-center">{srv.target}</span>
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {selectedServer && (
                <div className="mt-6 border-t border-slate-100 pt-4">
                  <p className="text-sm font-medium text-brand-ink mb-1">
                    {selectedServer.target}
                    {selectedServer.lastChecked && <span className="text-xs text-slate-400 font-normal ml-2">last checked {selectedServer.lastChecked}</span>}
                  </p>
                  <pre className="bg-brand-ink text-brand-green text-xs p-3 rounded min-h-[48px] whitespace-pre-wrap">
                    {selectedServer.lastResponse || 'Checking…'}
                  </pre>
                </div>
              )}
            </section>
          )}
        </main>
      </div>

      {contextMenu && (
        <div onClick={(e) => e.stopPropagation()} style={{ top: contextMenu.y, left: contextMenu.x }} className="fixed bg-white border border-brand-ink/10 rounded-md shadow-lg py-1 w-40 z-50">
          <button onClick={() => checkHealth(contextMenu.serverId)} className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">Check health</button>
          <button onClick={() => startEdit(contextMenu.serverId)} className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">Edit</button>
          <button onClick={() => deleteServer(contextMenu.serverId)} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50">Delete server</button>
        </div>
      )}
    </div>
  );
}