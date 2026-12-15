import {Routes, Route, Navigate} from 'react-router-dom'
import { useAuthStore } from './store/useAuthStore';
import { useEffect, useState } from 'react';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Team from './pages/Team';
import Transfer from './pages/Transfer';
import AdminPanel from './pages/AdminPanel';

function RequireAdmin({ children }) {
  const isAdmin = useAuthStore((s) => s.isAdmin);
  const setAdmin = useAuthStore((s) => s.setAdmin);
  const [checked, setChecked] = useState(isAdmin); // skip the check if store already says yes

  useEffect(() => {
    if (isAdmin) return;
    fetch('/api/admin/me')
      .then((r) => {
        if (r.ok) setAdmin(true);
      })
      .finally(() => setChecked(true));
  }, [isAdmin, setAdmin]);

  if (!checked) return null; // or a small loading spinner
  return useAuthStore.getState().isAdmin ? children : <Navigate to="/login" replace />;
}
export default function App() {
 return(
  <Routes>
    <Route path='/' element={<Home/>} />
    <Route path='/login' element={<Login/>} />
    <Route path='/signup' element={<Signup/>} />
    <Route path='/dashboard' element={<Dashboard/>} />
    <Route path='/team' element={<Team/>} />
    <Route path='/transfer' element={<Transfer/>} />
    <Route path='/admin/panel' element={<RequireAdmin><AdminPanel/></RequireAdmin>} />
  
  </Routes>
 )
}

