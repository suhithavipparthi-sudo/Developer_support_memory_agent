import { useEffect, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import Troubleshoot from './pages/Troubleshoot';
import ErrorHistory from './pages/ErrorHistory';
import KnowledgeBase from './pages/KnowledgeBase';
import MemoryInsights from './pages/MemoryInsights';
import Settings from './pages/Settings';
import { EmptyState } from './components/ui';
import { Link } from 'react-router-dom';

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="flex h-full">
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col overflow-y-auto">
        <Navbar onMenu={() => setMenuOpen(true)} />
        <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-6 sm:px-6">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/troubleshoot" element={<Troubleshoot />} />
            <Route path="/history" element={<ErrorHistory />} />
            <Route path="/knowledge" element={<KnowledgeBase />} />
            <Route path="/insights" element={<MemoryInsights />} />
            <Route path="/settings" element={<Settings />} />
            <Route
              path="*"
              element={<EmptyState title="Page not found" text="This page does not exist." action={<Link to="/" className="btn-primary">Back to dashboard</Link>} />}
            />
          </Routes>
        </main>
      </div>
    </div>
  );
}
