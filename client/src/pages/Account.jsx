import React from 'react';
import { useAuth } from '../context/AuthContext';
export default function Account(){ const { user } = useAuth(); return <main className="container"><div className="card"><h2>Account</h2><p>Email: {user.email}</p><p>Purchase count: {user.purchaseCount}</p><p>Reward code: {user.uniqueCode ? <span className="pill">{user.uniqueCode}</span> : 'Available after purchase threshold is reached.'}</p></div></main>; }
