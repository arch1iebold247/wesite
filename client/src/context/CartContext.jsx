import React, { createContext, useContext, useMemo, useState } from 'react';
const CartContext = createContext(null);
export function CartProvider({ children }) {
  const [items, setItems] = useState(() => JSON.parse(localStorage.getItem('cart') || '[]'));
  function save(next) { setItems(next); localStorage.setItem('cart', JSON.stringify(next)); }
  function add(product) { save(items.some(i => i.id === product.id) ? items.map(i => i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i) : [...items, { ...product, quantity: 1 }]); }
  function update(id, quantity) { save(quantity <= 0 ? items.filter(i => i.id !== id) : items.map(i => i.id === id ? { ...i, quantity } : i)); }
  function clear() { save([]); }
  const count = useMemo(() => items.reduce((s, i) => s + i.quantity, 0), [items]);
  return <CartContext.Provider value={{ items, add, update, clear, count }}>{children}</CartContext.Provider>;
}
export const useCart = () => useContext(CartContext);
