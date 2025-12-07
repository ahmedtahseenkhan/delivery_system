import { useState } from 'react';
import { useAuth } from './contexts/AuthContext';
import StatusFlow from './pages/StatusFlow';
import StatusAdmin from './pages/StatusAdmin';
import RulesPage from './pages/RulesPage';
import ScannerPage from './pages/ScannerPage';
import OrdersPage from './pages/OrdersPage';
import LoginPage from './pages/LoginPage';
import RolesPage from './pages/RolesPage';
import UserManagement from './pages/UserManagement';

const tabs = [
  { key: 'flow', label: 'Status Flow', component: <StatusFlow /> },
  { key: 'status', label: 'Status Admin', component: <StatusAdmin /> },
  { key: 'rules', label: 'Rules', component: <RulesPage /> },
  { key: 'orders', label: 'Orders', component: <OrdersPage /> },
  { key: 'scanner', label: 'Scanner', component: <ScannerPage /> },
  { key: 'roles', label: 'Roles', component: <RolesPage /> },
  { key: 'users', label: 'Users', component: <UserManagement /> },
];

const App = () => {
  const { isAuthenticated, user, logout, isLoading } = useAuth();
  const [activeTab, setActiveTab] = useState('flow');
  const active = tabs.find((tab) => tab.key === activeTab) ?? tabs[0];

  if (isLoading) {
    return (
      <div className="app-shell">
        <div style={{ padding: '40px', textAlign: 'center' }}>Loading...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <h2 style={{ margin: 0 }}>Delivery Ops Control</h2>
          <p style={{ margin: 0, opacity: 0.7, fontSize: '0.9rem' }}>Dynamic Status Management Suite</p>
        </div>
        <nav className="nav-tabs">
          {tabs.map((tab) => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key)} className={activeTab === tab.key ? 'active' : ''}>
              {tab.label}
            </button>
          ))}
        </nav>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '14px', fontWeight: 500 }}>
              {user?.firstName} {user?.lastName}
            </div>
            <div style={{ fontSize: '12px', opacity: 0.7 }}>{user?.email}</div>
          </div>
          <button
            onClick={logout}
            style={{
              padding: '8px 16px',
              background: '#ef4444',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '14px',
            }}
          >
            Logout
          </button>
        </div>
      </header>
      <main className="app-content">{active.component}</main>
    </div>
  );
};

export default App;

