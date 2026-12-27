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
                    ? `${env.supabaseUrl} — backend linked, but books are saved in this browser for now. Cloud sync activates with customer accounts in Phase 2.`
                    : 'Local workspace — add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (see .env.example) to link the backend. Books are saved in this browser.'}
                </small>
              </span>
              <span className={`badge ${env.supabaseConfigured ? 'badge-in_progress' : 'badge-draft'}`}>
                {env.supabaseConfigured ? 'Linked · local saving' : 'Local workspace'}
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
                <small>Web + installable PWA now. Offline app shell included. Windows desktop later (not packaged yet).</small>
              </span>
              <span className="badge badge-in_progress">Configured</span>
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
            In Phase 1 your books are stored in this browser (localStorage) — {books.filter((b) => !b.isSample).length}{' '}
            of your books{books.some((b) => b.isSample) ? ` plus ${books.filter((b) => b.isSample).length} sample books` : ''}{' '}
            on this device. Once user accounts are enabled (Phase 2), your books will sync to Supabase under your
            account, protected by Row Level Security. Sample books are starter examples only — they are not counted
            in your dashboard statistics.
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
              <dd>Phase 1 · visual revision v0.2.1</dd>
            </div>
            <div>
              <dt>Stack</dt>
              <dd>React + TypeScript + Vite · Supabase · PWA · Netlify-ready</dd>
            </div>
            <div>
              <dt>AI generation</dt>
              <dd>Not enabled yet — full AI content generation is planned for Phase 3, with agreed usage limits.</dd>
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
