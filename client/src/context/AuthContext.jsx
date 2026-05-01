import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api/client';
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => { api('/auth/me').then(r => setUser(r.user)).catch(() => {}).finally(() => setLoading(false)); }, []);
  async function login(email, password) { const r = await api('/auth/login', { method:'POST', body: JSON.stringify({ email, password }) }); localStorage.setItem('token', r.token); setUser(r.user); }
  async function register(payload) { const r = await api('/auth/register', { method:'POST', body: JSON.stringify(payload) }); localStorage.setItem('token', r.token); setUser(r.user); }
  function logout() { localStorage.removeItem('token'); setUser(null); }
  return <AuthContext.Provider value={{ user, loading, login, register, logout }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
