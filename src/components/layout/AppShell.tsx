import { useState, type ReactNode } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  BookPlus,
  LayoutGrid,
  Leaf,
  Menu,
  Palette,
  Settings,
  X,
} from 'lucide-react';
import { env } from '../../lib/env';

const NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutGrid, end: true },
  { to: '/books', label: 'My Books', icon: BookOpen, end: false },
  { to: '/books/new', label: 'Create New Book', icon: BookPlus, end: false },
  { to: '/cover-templates', label: 'Cover Templates', icon: Palette, end: false },
  { to: '/settings', label: 'Settings', icon: Settings, end: false },
];

export default function AppShell({ children }: { children?: ReactNode }) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isActive = (to: string) => {
    if (to === '/') return pathname === '/';
    if (to === '/books') return pathname === '/books' || (pathname.startsWith('/books/') && pathname !== '/books/new');
    if (to === '/books/new') return pathname === '/books/new';
    return pathname === to;
  };
  return (
    <div className="app-shell">
      <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <span className="brand-mark">
            <Leaf size={23} strokeWidth={2.2} />
          </span>
          <span className="brand-text">
            <strong>LessonLeaf</strong>
            <small>Book Studio</small>
          </span>
          <button className="sidebar-close" onClick={() => setOpen(false)} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>

        <nav className="side-nav" onClick={() => setOpen(false)} aria-label="Primary">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={() => `nav-item ${isActive(to) ? 'nav-item-active' : ''}`}
            >
              <Icon size={19} strokeWidth={2} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-status">
            <span className="dot dot-warn" />
            <span>{env.supabaseConfigured ? 'Supabase connected' : 'Local workspace'}</span>
          </div>
          <p className="sidebar-version">
            {env.supabaseConfigured
              ? 'Backend linked · books saved locally (cloud sync arrives with accounts in Phase 2)'
              : 'Projects saved in this browser'}
          </p>
          <p className="sidebar-version">Phase 1 · Design revision v0.2.0</p>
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
          <div className="topbar-right">
            <span className="topbar-pill" title="Cloud synchronisation activates once accounts launch (Phase 2)">
              <span className="dot dot-warn" />
              {env.supabaseConfigured ? 'Supabase connected · local saving' : 'Local workspace'}
            </span>
            <button className="btn topbar-create" onClick={() => navigate('/books/new')}>
              <BookPlus size={16} /> New Book
            </button>
          </div>
        </header>
        <main className="page">{children ?? <Outlet />}</main>
      </div>
    </div>
  );
}
