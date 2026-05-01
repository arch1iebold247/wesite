import React from 'react';
import { ShoppingCart } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
export default function Nav({ page, setPage }) {
  const { user, logout } = useAuth();
  const { count } = useCart();
  return <nav className="nav"><div className="brand" onClick={() => setPage('shop')}>CommercePro</div><div>
    <button onClick={() => setPage('shop')}>Shop</button>
    {user?.role === 'ADMIN' && <button onClick={() => setPage('admin')}>Admin</button>}
    <button onClick={() => setPage('cart')}><ShoppingCart size={16}/> Cart ({count})</button>
    {user ? <><button onClick={() => setPage('account')}>{user.email}</button><button onClick={logout}>Logout</button></> : <button onClick={() => setPage('login')}>Login</button>}
  </div></nav>;
}
