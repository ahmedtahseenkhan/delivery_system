import { useState } from 'react';
import StatusFlow from './pages/StatusFlow';
import StatusAdmin from './pages/StatusAdmin';
import RulesPage from './pages/RulesPage';
import ScannerPage from './pages/ScannerPage';
import OrdersPage from './pages/OrdersPage';

const tabs = [
  { key: 'flow', label: 'Status Flow', component: <StatusFlow /> },
  { key: 'status', label: 'Status Admin', component: <StatusAdmin /> },
  { key: 'rules', label: 'Rules', component: <RulesPage /> },
  { key: 'orders', label: 'Orders', component: <OrdersPage /> },
  { key: 'scanner', label: 'Scanner', component: <ScannerPage /> },
];

const App = () => {
  const [activeTab, setActiveTab] = useState('flow');
  const active = tabs.find((tab) => tab.key === activeTab) ?? tabs[0];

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
      </header>
      <main className="app-content">{active.component}</main>
    </div>
  );
};

export default App;

