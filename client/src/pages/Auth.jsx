import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
export default function Auth({ setPage }) {
  const [mode, setMode] = useState('login'); const [form, setForm] = useState({ email:'', password:'', name:'' }); const [error, setError] = useState('');
  const auth = useAuth();
  async function submit(e) { e.preventDefault(); setError(''); try { mode === 'login' ? await auth.login(form.email, form.password) : await auth.register(form); setPage('shop'); } catch (e) { setError(e.message); } }
  return <main className="container"><div className="card" style={{maxWidth:460,margin:'30px auto'}}><h2>{mode === 'login' ? 'Log in' : 'Create account'}</h2>{error && <p className="error">{error}</p>}<form onSubmit={submit}>{mode === 'register' && <input className="input" placeholder="Name" onChange={e=>setForm({...form,name:e.target.value})}/>}<input className="input" placeholder="Email" type="email" onChange={e=>setForm({...form,email:e.target.value})}/><input className="input" placeholder="Password (min 8 chars)" type="password" onChange={e=>setForm({...form,password:e.target.value})}/><button className="button">Continue</button></form><button className="button secondary" onClick={()=>setMode(mode==='login'?'register':'login')}>{mode === 'login' ? 'Need an account?' : 'Already registered?'}</button></div></main>;
}
