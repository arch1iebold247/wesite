import React, { useState } from 'react';
import { api, money } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
export default function Cart({ setPage }) {
  const { items, update } = useCart(); const { user } = useAuth(); const [error, setError] = useState('');
  const subtotal = items.reduce((s,i)=>s+i.priceCents*i.quantity,0);
  async function checkout() { if (!user) return setPage('login'); try { const r = await api('/checkout/create-session', { method:'POST', body: JSON.stringify({ items: items.map(i=>({ productId:i.id, quantity:i.quantity })) }) }); window.location.href = r.url; } catch(e){ setError(e.message); } }
  return <main className="container"><h2>Your cart</h2>{error && <p className="error">{error}</p>}{items.length === 0 ? <p>Your cart is empty.</p> : <div className="card"><table className="table"><tbody>{items.map(i=><tr key={i.id}><td>{i.name}</td><td>{money(i.priceCents)}</td><td><input className="input" type="number" min="0" value={i.quantity} onChange={e=>update(i.id, Number(e.target.value))}/></td><td>{money(i.priceCents*i.quantity)}</td></tr>)}</tbody></table><h3>Subtotal: {money(subtotal)}</h3><p>Shipping is calculated from admin-defined rules at checkout.</p><button className="button" onClick={checkout}>{user ? 'Checkout with Stripe' : 'Create account to checkout'}</button></div>}</main>;
}
