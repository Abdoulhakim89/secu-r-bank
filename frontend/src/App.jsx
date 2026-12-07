import {Routes, Route, Navigate} from 'react-router-dom'
import { useAuthStore } from './store/useAuthStore';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Team from './pages/Team';
import AdminLogin from './pages/AdminLogin';
import AdminPanel from './pages/AdminPanel';

export default function App() {

function RequireAdmin({ children }) {
  const isAdmin = useAuthStore((s) => s.isAdmin);
  return isAdmin ? children : <Navigate to="/admin" replace />;
}
 return(
  <Routes>
    <Route path='/' element={<Home/>} />
    <Route path='/login' element={<Login/>} />
    <Route path='/signup' element={<Signup/>} />
    <Route path='/dashboard' element={<Dashboard/>} />
    <Route path='/team' element={<Team/>} />
    <Route path='/admin' element={<AdminLogin/>} />
    <Route path='/admin/panel' element={<RequireAdmin><AdminPanel/></RequireAdmin>} />
  
  </Routes>
 )
}

