import { useEffect, useState } from 'react';
import {
  Activity,
  Database,
  Gauge,
  KeyRound,
  Lock,
  Rocket,
  Server,
  ShieldCheck,
  Sparkles,
  UserRound,
} from 'lucide-react';
import { getSupabase } from '../lib/supabase';
import { env } from '../lib/env';
import { useBooks } from '../context/BooksContext';
import { Card, PageHeader } from '../components/ui';

/**
 * Administrator diagnostics.
 *
 * Deliberately NOT linked from customer navigation. Access requires:
 *  1. a valid Supabase session, AND
 *  2. the signed-in email listed in VITE_ADMIN_EMAILS (comma-separated).
 * Until both hold, only a locked notice is shown — no diagnostic data,
 * URLs, or integration details are exposed. This page must never be
 * used to store or display secret keys.
 *
 * IMPORTANT: VITE_ADMIN_EMAILS is a frontend visibility restriction only,
 * NOT a security boundary — client-side config is readable by anyone.
 * All future privileged operations must enforce authorisation on the
 * server (Supabase RLS / Edge Functions), never in the browser.
 */

type AdminState = 'checking' | 'locked' | 'unlocked';

const APP_VERSION = '0.2.1';

export default function AdminPage() {
  const { books } = useBooks();
  const [state, setState] = useState<AdminState>('checking');
  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  const [reason, setReason] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const supabase = getSupabase();
      if (!supabase) {
        if (!cancelled) {
          setReason('Backend connection is not configured in this environment, so administrator sign-in is unavailable.');
          setState('locked');
        }
        return;
      }
      const allowlist = (import.meta.env.VITE_ADMIN_EMAILS ?? '')
        .split(',')
        .map((e) => e.trim().toLowerCase())
        .filter(Boolean);
      const { data } = await supabase.auth.getSession();
      const email = data.session?.user?.email ?? null;
      if (cancelled) return;
      setSessionEmail(email);
      if (email && allowlist.includes(email.toLowerCase())) {
        setState('unlocked');
      } else if (!email) {
        setReason('You are not signed in. Administrator access opens after customer accounts launch, for authorised accounts only.');
        setState('locked');
      } else {
        setReason('The signed-in account is not authorised for administrator access.');
        setState('locked');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (state !== 'unlocked') {
    return (
      <>
        <PageHeader title="Administrator access" subtitle="Restricted diagnostics area." />
        <Card className="empty-state">
          <div className="empty-icon">
            <Lock size={28} />
          </div>
          <h3>{state === 'checking' ? 'Checking access…' : 'Access restricted'}</h3>
          <p>{reason || 'Checking administrator authorisation…'}</p>
          {state === 'locked' && (
            <p className="field-hint">
              <KeyRound size={13} style={{ verticalAlign: -2 }} /> Access requires an authorised administrator
              account. This page is intentionally not linked from the customer interface.
            </p>
          )}
          {sessionEmail && state === 'locked' && (
            <p className="field-hint">Signed in as {sessionEmail}</p>
          )}
        </Card>
      </>
    );
  }

  const own = books.filter((b) => !b.isSample).length;
  const samples = books.filter((b) => b.isSample).length;

  return (
    <>
      <PageHeader
        title="Administrator diagnostics"
        subtitle={`Authorised administrator session · ${sessionEmail}`}
        actions={<span className="badge badge-ready"><ShieldCheck size={13} /> Verified access</span>}
      />
      <div className="admin-grid">
        <Card>
          <h3 className="card-title"><Server size={19} /> Backend connection</h3>
          <dl className="review-list">
            <div><dt>Status</dt><dd>{env.supabaseConfigured ? 'Connected' : 'Not configured'}</dd></div>
            <div><dt>Project URL</dt><dd>{env.supabaseUrl || '—'}</dd></div>
            <div><dt>Database</dt><dd>Postgres · Row Level Security on all tables</dd></div>
          </dl>
        </Card>
        <Card>
          <h3 className="card-title"><UserRound size={19} /> Authentication</h3>
          <dl className="review-list">
            <div><dt>Session</dt><dd>{sessionEmail ?? 'None'}</dd></div>
            <div><dt>Authorisation</dt><dd>Allow-listed administrator</dd></div>
          </dl>
        </Card>
        <Card>
          <h3 className="card-title"><Sparkles size={19} /> Generation usage</h3>
          <dl className="review-list">
            <div><dt>AI generation</dt><dd>Not enabled</dd></div>
            <div><dt>Quota tracking</dt><dd>Starts with generation (Phase 3)</dd></div>
          </dl>
        </Card>
        <Card>
          <h3 className="card-title"><Rocket size={19} /> Deployment</h3>
          <dl className="review-list">
            <div><dt>App version</dt><dd>{APP_VERSION}</dd></div>
            <div><dt>Hosting config</dt><dd>Netlify (netlify.toml)</dd></div>
            <div><dt>Offline shell</dt><dd>PWA service worker</dd></div>
          </dl>
        </Card>
        <Card>
          <h3 className="card-title"><Database size={19} /> This device</h3>
          <dl className="review-list">
            <div><dt>Own projects</dt><dd>{own}</dd></div>
            <div><dt>Example projects</dt><dd>{samples}</dd></div>
          </dl>
        </Card>
        <Card>
          <h3 className="card-title"><Activity size={19} /> API integrations</h3>
          <dl className="review-list">
            <div><dt>Supabase</dt><dd>{env.supabaseConfigured ? 'Configured (publishable key)' : 'Not configured'}</dd></div>
            <div><dt>AI providers</dt><dd>None connected</dd></div>
            <div>
              <dt>Last check</dt>
              <dd><Gauge size={14} /> {new Date().toLocaleString()}</dd>
            </div>
          </dl>
        </Card>
      </div>
      <p className="field-hint" style={{ marginTop: 16 }}>
        Secret keys are never shown here. Service credentials belong only in server-side configuration.
      </p>
    </>
  );
}
