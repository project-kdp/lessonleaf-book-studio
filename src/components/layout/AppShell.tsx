import { useState, type ReactNode } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  BookPlus,
  LayoutGrid,
  Leaf,
  Loader2,
  LogIn,
  LogOut,
  Menu,
  Palette,
  RefreshCw,
  Settings,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useBooks } from '../../context/BooksContext';

const NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutGrid, end: true },
  { to: '/books', label: 'My Books', icon: BookOpen, end: false },
  { to: '/books/new', label: 'Create New Book', icon: BookPlus, end: false },
  { to: '/cover-templates', label: 'Cover Templates', icon: Palette, end: false },
  { to: '/settings', label: 'Settings', icon: Settings, end: false },
];

export default function AppShell({ children }: { children?: ReactNode }) {
  const [open, setOpen] = useState(false);
  const { user, profile, signOut } = useAuth();
  const { syncStatus, retrySync, lastSyncedAt } = useBooks();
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
          {user ? (
            <div className="account-box">
              <span className="account-avatar" aria-hidden="true">
                {(profile?.displayName ?? user.email ?? 'U').trim().charAt(0).toUpperCase()}
              </span>
              <span className="account-meta">
                <strong>{profile?.displayName ?? 'My account'}</strong>
                <small>{user.email}</small>
              </span>
              <button className="icon-btn account-signout" onClick={() => void signOut()} aria-label="Sign out" title="Sign out">
                <LogOut size={17} />
              </button>
            </div>
          ) : (
            <NavLink to="/login" className="account-signin">
              <LogIn size={16} /> Sign in to sync your projects
            </NavLink>
          )}
          <div className="sidebar-status" style={{ marginTop: 10 }}>
            {!user && (
              <>
                <span className="dot dot-ok" />
                <span>Saved on this device</span>
              </>
            )}
            {user && syncStatus === 'syncing' && (
              <>
                <Loader2 size={14} className="spin" />
                <span>Syncing your projects…</span>
              </>
            )}
            {user && syncStatus === 'synced' && (
              <>
                <span className="dot dot-ok" />
                <span>
                  All changes saved
                  {lastSyncedAt ? ` · ${new Date(lastSyncedAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}` : ''}
                </span>
              </>
            )}
            {user && syncStatus === 'error' && (
              <button className="sync-retry" onClick={() => void retrySync()}>
                <RefreshCw size={14} /> Sync problem — tap to retry
              </button>
            )}
            {user && syncStatus === 'local' && (
              <>
                <span className="dot dot-ok" />
                <span>Saved on this device</span>
              </>
            )}
          </div>
          {!user && (
            <p className="sidebar-version">Create a free account any time — your projects here come with you.</p>
          )}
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
            {!user ? (
              <span className="topbar-pill" title="Your projects are saved on this device automatically">
                <span className="dot dot-ok" /> Saved on this device
              </span>
            ) : syncStatus === 'syncing' ? (
              <span className="topbar-pill">
                <Loader2 size={14} className="spin" /> Syncing…
              </span>
            ) : syncStatus === 'error' ? (
              <button className="topbar-pill sync-pill-btn" onClick={() => void retrySync()} title="Tap to retry syncing">
                <RefreshCw size={14} /> Sync problem — retry
              </button>
            ) : (
              <span className="topbar-pill" title="Your projects are synced to your account">
                <span className="dot dot-ok" /> All changes saved
              </span>
            )}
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
