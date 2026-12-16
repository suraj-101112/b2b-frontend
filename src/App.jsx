import React, { useState } from 'react';
import { api } from './api';
import ReportsSegment from './components/ReportsSegment';
import ProductsSegment from './components/ProductsSegment';
import SuppliersSegment from './components/SuppliersSegment';
import RetailersSegment from './components/RetailersSegment';
import InventorySegment from './components/InventorySegment';
import OrdersSegment from './components/OrdersSegment';
import PaymentsSegment from './components/PaymentsSegment';

const SEGMENTS = [
  { id: 'reports', label: 'Reports & Overview' },
  { id: 'products', label: 'Products' },
  { id: 'suppliers', label: 'Suppliers' },
  { id: 'retailers', label: 'Retailers' },
  { id: 'inventory', label: 'Inventory' },
  { id: 'orders', label: 'Orders' },
  { id: 'payments', label: 'Payments' },
];

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('b2b_admin');
    return saved ? JSON.parse(saved) : null;
  });
  const [activeSegment, setActiveSegment] = useState('reports');
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await api.login(username, password);
      localStorage.setItem('b2b_admin', JSON.stringify(res));
      setUser(res);
    } catch (err) {
      setLoginError(err.message);
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('b2b_admin');
    setUser(null);
  };

  if (!user) {
    return (
      <div className="login-shell">
        <div className="login-card">
          <h1>B2B Inventory System</h1>
          <p>Sign in with your admin account to manage inventory, orders, and partners.</p>
          {loginError && <div className="alert alert-error">{loginError}</div>}
          <form className="login-form" onSubmit={handleLogin}>
            <div className="field">
              <label>Username</label>
              <input
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
              />
            </div>
            <div className="field">
              <label>Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={loggingIn}>
              {loggingIn ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
          <p style={{ marginTop: 14, marginBottom: 0, fontSize: 12 }}>
            Default seeded admin: <code>admin</code> / <code>admin123</code>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brand">
          <h1>B2B Inventory</h1>
          <span>Spring Boot + React</span>
        </div>

        <nav className="nav-list">
          {SEGMENTS.map((seg) => (
            <button
              key={seg.id}
              className={`nav-item ${activeSegment === seg.id ? 'active' : ''}`}
              onClick={() => setActiveSegment(seg.id)}
            >
              {seg.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-pill">
            Signed in as
            <strong>{user.fullName || user.username}</strong>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={handleLogout}>
            Sign Out
          </button>
        </div>
      </aside>

      <main className="main">
        {activeSegment === 'reports' && <ReportsSegment />}
        {activeSegment === 'products' && <ProductsSegment />}
        {activeSegment === 'suppliers' && <SuppliersSegment />}
        {activeSegment === 'retailers' && <RetailersSegment />}
        {activeSegment === 'inventory' && <InventorySegment />}
        {activeSegment === 'orders' && <OrdersSegment />}
        {activeSegment === 'payments' && <PaymentsSegment />}
      </main>
    </div>
  );
}
