import React, { useEffect, useState } from 'react';
import { api, money } from '../api/client';
import { useCart } from '../context/CartContext';
export default function Shop() {
  const [products, setProducts] = useState([]); const [error, setError] = useState(''); const { add } = useCart();
  useEffect(() => { api('/products').then(r => setProducts(r.products)).catch(e => setError(e.message)); }, []);
  return <><section className="hero"><h1>Professional ecommerce starter with secure checkout and admin operations.</h1><p>Browse products, create an account, and purchase through Stripe Checkout.</p></section><main className="container">{error && <p className="error">{error}</p>}<div className="grid">{products.map(p => <div className="card" key={p.id}><img className="product-img" src={p.imageUrl || ''}/><h3>{p.name}</h3><p>{p.description}</p><div className="row"><strong>{money(p.priceCents)}</strong><span>{p.stock} in stock</span></div><button className="button" disabled={!p.stock} onClick={() => add(p)}>Add to cart</button></div>)}</div></main></>;
}
