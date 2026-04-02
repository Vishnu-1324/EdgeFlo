import { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Journal from './pages/Journal';
import RiskManagement from './pages/RiskManagement';
import PlanNotebook from './pages/PlanNotebook';
import News from './pages/News';
import Sanctuary from './pages/Sanctuary';

export default function App() {
  // accountKey forces all pages to re-render when account switches
  const [accountKey, setAccountKey] = useState('personal');

  return (
    <BrowserRouter>
      <div style={{ display: 'flex', minHeight: '100vh' }}>
        <Sidebar onAccountChange={(id) => setAccountKey(id)} />
        <main key={accountKey} style={{ marginLeft: 230, flex: 1, minHeight: '100vh', background: 'var(--bg)' }}>
          <Routes>
            <Route path="/"          element={<Dashboard />} />
            <Route path="/journal"   element={<Journal />} />
            <Route path="/risk"      element={<RiskManagement />} />
            <Route path="/plan"      element={<PlanNotebook />} />
            <Route path="/news"      element={<News />} />
            <Route path="/sanctuary" element={<Sanctuary />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
