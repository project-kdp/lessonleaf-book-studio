import { useState } from 'react';
import { Cloud, Database, Download, MonitorSmartphone, ShieldCheck, Trash2 } from 'lucide-react';
import { useBooks } from '../context/BooksContext';
import { env } from '../lib/env';
import { Button, Card, PageHeader } from '../components/ui';

export default function SettingsPage() {
  const { books, clearLocalBooks } = useBooks();
  const [confirmClear, setConfirmClear] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<beforeInstallPromptEventLike | null>(null);

  // Capture the PWA install prompt when the browser offers it.
  if (typeof window !== 'undefined' && !installPrompt) {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as beforeInstallPromptEventLike);
    };
    window.addEventListener('beforeinstallprompt', handler, { once: true });
  }

  return (
    <>
      <PageHeader title="Settings" subtitle="Connections, storage and app preferences." />

      <div className="stack settings-stack">
        <Card>
          <h2 className="card-title">
            <Cloud size={19} /> Connections
          </h2>
          <ul className="status-list">
            <li>
              <Database size={18} />
              <span>
                Supabase database
                <small>
                  {env.supabaseConfigured
                    ? `${env.supabaseUrl} — schema & RLS policies in place`
                    : 'Not configured — running in local demo mode. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (see .env.example).'}
                </small>
              </span>
              <span className={`badge ${env.supabaseConfigured ? 'badge-ready' : 'badge-draft'}`}>
                {env.supabaseConfigured ? 'Connected' : 'Local mode'}
              </span>
            </li>
            <li>
              <ShieldCheck size={18} />
              <span>
                Security
                <small>Row Level Security: users can only access their own books and pages.</small>
              </span>
              <span className="badge badge-ready">RLS on</span>
            </li>
            <li>
              <MonitorSmartphone size={18} />
              <span>
                Platforms
                <small>Web + installable PWA now. Offline shell ready. Windows desktop later (not packaged yet).</small>
              </span>
              <span className="badge badge-ready">PWA ready</span>
            </li>
          </ul>
          {installPrompt && (
            <Button
              variant="secondary"
              className="install-btn"
              onClick={async () => {
                await installPrompt.prompt();
                setInstallPrompt(null);
              }}
            >
              <Download size={16} /> Install LessonLeaf on this device
            </Button>
          )}
        </Card>

        <Card>
          <h2 className="card-title">
            <Database size={19} /> Local storage (Phase 1)
          </h2>
          <p className="muted">
            In Phase 1 your books are stored in this browser (localStorage) — {books.length}{' '}
            {books.length === 1 ? 'book' : 'books'} on this device. Once user accounts are enabled (Phase 2), books
            will sync to Supabase under your account, protected by Row Level Security.
          </p>
          {confirmClear ? (
            <div className="danger-row">
              <span>Delete all {books.length} local books? This cannot be undone.</span>
              <Button
                variant="danger"
                onClick={() => {
                  clearLocalBooks();
                  setConfirmClear(false);
                }}
              >
                Yes, delete all
              </Button>
              <Button variant="ghost" onClick={() => setConfirmClear(false)}>
                Cancel
              </Button>
            </div>
          ) : (
            <Button variant="danger" disabled={books.length === 0} onClick={() => setConfirmClear(true)}>
              <Trash2 size={16} /> Clear local books
            </Button>
          )}
        </Card>

        <Card>
          <h2 className="card-title">About this build</h2>
          <dl className="review-list">
            <div>
              <dt>Version</dt>
              <dd>Phase 1 · v0.1.0</dd>
            </div>
            <div>
              <dt>Stack</dt>
              <dd>React + TypeScript + Vite · Supabase · PWA · Netlify-ready</dd>
            </div>
            <div>
              <dt>AI generation</dt>
              <dd>Not enabled yet — will ship with agreed usage limits in a later phase.</dd>
            </div>
          </dl>
        </Card>
      </div>
    </>
  );
}

interface beforeInstallPromptEventLike extends Event {
  prompt: () => Promise<void>;
}
