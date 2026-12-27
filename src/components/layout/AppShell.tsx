import { useState, type ReactNode } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  BookPlus,
  BookCopy,
  LayoutDashboard,
  Leaf,
  Menu,
  Settings,
  X,
} from 'lucide-react';
import { env } from '../../lib/env';

const NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/books', label: 'My Books', icon: BookCopy, end: false },
  { to: '/books/new', label: 'Create New Book', icon: BookPlus, end: false },
  { to: '/settings', label: 'Settings', icon: Settings, end: false },
];

export default function AppShell({ children }: { children?: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="app-shell">
      <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <span className="brand-mark">
            <Leaf size={22} strokeWidth={2.2} />
          </span>
          <span className="brand-text">
            <strong>LessonLeaf</strong>
            <small>Book Studio</small>
          </span>
          <button className="sidebar-close" onClick={() => setOpen(false)} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>

        <nav className="side-nav" onClick={() => setOpen(false)}>
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `nav-item ${isActive ? 'nav-item-active' : ''}`}
            >
              <Icon size={19} strokeWidth={2} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-status">
            <span className={`dot ${env.supabaseConfigured ? 'dot-ok' : 'dot-warn'}`} />
            <span>{env.supabaseConfigured ? 'Supabase connected' : 'Local demo mode'}</span>
          </div>
          <p className="sidebar-version">Phase 1 · v0.1.0</p>
        </div>
      </aside>

      {open && <button className="sidebar-backdrop" onClick={() => setOpen(false)} aria-label="Close menu" />}

      <div className="main-column">
        <header className="topbar">
          <button className="icon-btn topbar-menu" onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu size={22} />
          </button>
          <div className="topbar-title">
            <span className="brand-mark brand-mark-sm">
              <Leaf size={16} />
            </span>
            <strong>LessonLeaf Book Studio</strong>
          </div>
          <span className="topbar-pill">
            <span className={`dot ${env.supabaseConfigured ? 'dot-ok' : 'dot-warn'}`} />
            {env.supabaseConfigured ? 'Cloud sync ready' : 'Saving on this device'}
          </span>
        </header>
        <main className="page">{children ?? <Outlet />}</main>
      </div>
    </div>
  );
}
