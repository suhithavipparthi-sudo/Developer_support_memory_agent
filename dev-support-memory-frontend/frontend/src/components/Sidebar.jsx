import { NavLink } from 'react-router-dom';
import { BookOpen, BrainCircuit, History, LayoutDashboard, Settings, Stethoscope, X } from 'lucide-react';

export const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/troubleshoot', label: 'Troubleshoot Error', icon: Stethoscope },
  { to: '/history', label: 'Error History', icon: History },
  { to: '/knowledge', label: 'Knowledge Base', icon: BookOpen },
  { to: '/insights', label: 'Memory Insights', icon: BrainCircuit },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ open, onClose }) {
  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-black/60 lg:hidden" onClick={onClose} aria-hidden="true" />}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-line bg-surface transition-transform lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-14 items-center justify-between border-b border-line px-4">
          <div className="flex items-center gap-2.5">
            <div className="grid h-8 w-8 place-items-center rounded-lg bg-brand text-white">
              <BrainCircuit size={18} />
            </div>
            <div className="leading-tight">
              <p className="text-sm font-semibold">Support Memory</p>
              <p className="text-xs text-muted">Developer agent</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="btn-quiet lg:hidden" aria-label="Close menu">
            <X size={16} />
          </button>
        </div>

        <nav className="flex-1 space-y-0.5 overflow-y-auto p-3" aria-label="Main">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                  isActive ? 'bg-brand/10 font-medium text-brand' : 'text-muted hover:bg-raised hover:text-ink'
                }`
              }
            >
              <Icon size={17} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-line p-4 text-xs text-muted">
          Memory by Hindsight. Frontend preview, backend not connected.
        </div>
      </aside>
    </>
  );
}
