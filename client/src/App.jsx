import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider, useCart } from './context/CartContext';
import Nav from './components/Nav';
import Shop from './pages/Shop';
import Auth from './pages/Auth';
import Cart from './pages/Cart';
import Account from './pages/Account';
import AdminDashboard from './admin/AdminDashboard';

function Success({ setPage }) { const { clear } = useCart(); React.useEffect(()=>{ clear(); }, []); return <main className="container"><div className="card"><h2>Payment received</h2><p>Your order is being processed. Stock, purchase count, and reward eligibility update once the Stripe webhook confirms payment.</p><button className="button" onClick={()=>setPage('account')}>View account</button></div></main>; }
function AppShell(){ const initial = new URLSearchParams(location.search).has('session_id') ? 'success' : 'shop'; const [page,setPage] = useState(initial); const { user } = useAuth(); return <><Nav page={page} setPage={setPage}/>{page==='shop'&&<Shop/>}{page==='login'&&<Auth setPage={setPage}/>} {page==='cart'&&<Cart setPage={setPage}/>} {page==='account'&& user && <Account/>}{page==='admin'&& user?.role==='ADMIN' && <AdminDashboard/>}{page==='success'&&<Success setPage={setPage}/>}</>; }
createRoot(document.getElementById('root')).render(<AuthProvider><CartProvider><AppShell/></CartProvider></AuthProvider>);
