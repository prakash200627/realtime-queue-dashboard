import React, { useState } from 'react';
import { AuthProvider, useAuth } from '../context/AuthContext.jsx';
import { LoginPage } from './LoginPage.jsx';
import { UserPage } from './UserPage.jsx';
import { OperatorPage } from './OperatorPage.jsx';
import { AdminPage } from './AdminPage.fixed.jsx';
import { DisplayPage } from './DisplayPage.jsx';

function AppInner() {
  const { user, logout } = useAuth();
  const [view, setView] = useState('user'); // user | operator | admin | display

  if (!user) {
    return <LoginPage />;
  }

  return (
    <div className="app-shell">
      <header className="top-bar">
        <div>
          <strong>Real-Time Queue System</strong>
          <span className="muted"> — Logged in as {user.name} ({user.role})</span>
        </div>
        <div className="top-bar-actions">
          <button onClick={() => setView('user')}>User</button>
          <button onClick={() => setView('operator')}>Operator</button>
          <button onClick={() => setView('admin')}>Admin</button>
          <button onClick={() => setView('display')}>Display</button>
          <button onClick={logout}>Logout</button>
        </div>
      </header>
      <main className="main-content">
        {view === 'user' && <UserPage />}
        {view === 'operator' && <OperatorPage />}
        {view === 'admin' && <AdminPage />}
        {view === 'display' && <DisplayPage />}
      </main>
    </div>
  );
}

export function App() {
  return (
    <AuthProvider>
      <AppInner />
    </AuthProvider>
  );
}


