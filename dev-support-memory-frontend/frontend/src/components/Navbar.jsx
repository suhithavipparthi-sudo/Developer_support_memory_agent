import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, Moon, Search, Sun } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { NAV_ITEMS } from './Sidebar';

export default function Navbar({ onMenu }) {
  const { theme, toggleTheme, settings } = useApp();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  const title = NAV_ITEMS.find((n) => n.to === pathname)?.label ?? 'Dashboard';
  const initials = settings.name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const search = (e) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/knowledge?q=${encodeURIComponent(q)}` : '/knowledge');
  };

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-line bg-canvas/90 px-4 backdrop-blur sm:px-6">
      <button type="button" onClick={onMenu} className="btn-quiet lg:hidden" aria-label="Open menu">
        <Menu size={18} />
      </button>
      <h1 className="truncate text-sm font-semibold sm:text-base">{title}</h1>

      <form onSubmit={search} role="search" className="ml-auto hidden w-full max-w-sm sm:block">
        <div className="relative">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="field py-1.5 pl-9"
            placeholder="Search the knowledge base"
            aria-label="Search the knowledge base"
          />
        </div>
      </form>

      <div className="ml-auto flex items-center gap-1.5 sm:ml-0">
        <Link to="/knowledge" className="btn-quiet sm:hidden" aria-label="Search the knowledge base">
          <Search size={17} />
        </Link>
        <button type="button" onClick={toggleTheme} className="btn-quiet" aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}>
          {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
        </button>
        <Link to="/settings" className="flex items-center gap-2 rounded-lg p-1 transition-colors hover:bg-raised" aria-label="Open profile settings">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-brand/15 text-xs font-semibold text-brand">{initials}</span>
          <span className="hidden text-sm md:block">{settings.name}</span>
        </Link>
      </div>
    </header>
  );
}
