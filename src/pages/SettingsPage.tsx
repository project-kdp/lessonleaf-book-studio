import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookCopy,
  CircleHelp,
  Download,
  HardDrive,
  LifeBuoy,
  Mail,
  Palette,
  ShieldCheck,
  LogIn,
  LogOut,
  RefreshCw,
  Trash2,
  Upload,
  UserRound,
} from 'lucide-react';
import { useBooks } from '../context/BooksContext';
import { useAuth } from '../context/AuthContext';
import { getProfile, getReduceMotion, saveProfile, setReduceMotion } from '../lib/profile';
import { Button, Card, PageHeader } from '../components/ui';

export default function SettingsPage() {
  const { books, clearOwnBooks, importBooks, syncStatus, syncReport, retrySync } = useBooks();
  const { user, profile, signOut, updateProfileName, requestPasswordReset } = useAuth();
  const ownBooks = books.filter((b) => !b.isSample);
  const sampleBooks = books.filter((b) => b.isSample);

  // ── Profile preferences (saved on this device) ──
  const [name, setName] = useState(() => getProfile().name);
  const [email, setEmail] = useState(() => getProfile().email);
  const [profileMessage, setProfileMessage] = useState('');

  // When signed in, the account profile is the source of truth.
  useEffect(() => {
    if (user && profile) {
      setName(profile.displayName ?? '');
      setEmail(user.email ?? '');
    }
  }, [user, profile]);

  const [savingProfile, setSavingProfile] = useState(false);

  const saveProfilePrefs = async () => {
    if (user) {
      setSavingProfile(true);
      try {
        const res = await updateProfileName(name.trim());
        if (res.error) {
          setProfileMessage(res.error);
        } else {
          saveProfile({ name: name.trim(), email: user.email ?? '' });
          setProfileMessage('Your account name has been saved.');
        }
      } catch {
        setProfileMessage('Could not save your name right now — please try again.');
      } finally {
        setSavingProfile(false);
      }
    } else {
      saveProfile({ name: name.trim(), email: email.trim() });
      setProfileMessage('Your preferences have been saved on this device.');
    }
  };

  const sendPasswordReset = async () => {
    if (!user?.email) return;
    const res = await requestPasswordReset(user.email);
    setProfileMessage(
      res.error
        ? 'Could not send the reset link right now — please try again shortly.'
        : `A password reset link was sent to ${user.email}.`,
    );
  };

  // ── Appearance ──
  const [reduceMotion, setReduceMotionUi] = useState(() => getReduceMotion());
  const toggleMotion = (on: boolean) => {
    setReduceMotionUi(on);
    setReduceMotion(on);
  };

  // ── Backup & restore ──
  const fileRef = useRef<HTMLInputElement>(null);
  const [backupMessage, setBackupMessage] = useState('');

  const exportBackup = () => {
    const payload = {
      app: 'LessonLeaf Book Studio',
      exportedAt: new Date().toISOString(),
      books: ownBooks,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lessonleaf-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupMessage(`Backup file created with ${ownBooks.length} of your projects. Keep it somewhere safe.`);
  };

  const restoreBackup = async (file: File | undefined) => {
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as { books?: unknown; length?: number };
      const list = Array.isArray(parsed) ? parsed : parsed.books;
      if (!Array.isArray(list)) throw new Error('No project list found in that file.');
      const added = importBooks(list as never[]);
      setBackupMessage(
        added > 0
          ? `Restored ${added} project${added === 1 ? '' : 's'} to your library.`
          : 'No new projects were found in that backup — they may already be in your library.',
      );
    } catch {
      setBackupMessage('That file does not look like a LessonLeaf backup. Please choose a backup file created by LessonLeaf.');
    }
  };

  // ── Manage saved projects (explicit confirmation, own projects only) ──
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [understood, setUnderstood] = useState(false);

  const doDeleteOwn = () => {
    clearOwnBooks();
    setConfirmingDelete(false);
    setUnderstood(false);
  };

  return (
    <>
      <PageHeader title="Settings" subtitle="Your account, appearance, projects and support — all in one place." />

      <div className="stack settings-stack">
        {/* A · Account and Profile */}
        <Card>
          <h2 className="card-title">
            <UserRound size={20} /> Account &amp; Profile
          </h2>
          <div className="profile-row">
            <span className="profile-avatar" aria-hidden="true">
              {(name.trim()[0] ?? 'L').toUpperCase()}
            </span>
            <div className="form-grid" style={{ flex: 1 }}>
              <label className="field">
                <span>Your name</span>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Alex Morgan"
                  maxLength={60}
                  autoComplete="name"
                />
              </label>
              <label className="field">
                <span>Email address</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  maxLength={120}
                  autoComplete="email"
                />
              </label>
            </div>
          </div>
          {user ? (
            <p className="muted" style={{ fontSize: 13.5, lineHeight: 1.55, marginTop: 8 }}>
              Signed in as <strong>{user.email}</strong>. Your name and projects sync with your account, so
              they're available whenever you sign in.
            </p>
          ) : (
            <p className="muted" style={{ fontSize: 13.5, lineHeight: 1.55, marginTop: 8 }}>
              You're browsing without an account — your projects are saved only on this device. Create a
              free account any time and your projects here will come with you.{' '}
              <Link to="/register">Create account</Link>
            </p>
          )}
          <div style={{ marginTop: 14, display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
            <Button onClick={() => void saveProfilePrefs()} disabled={savingProfile}>
              {savingProfile ? 'Saving…' : user ? 'Save name' : 'Save preferences'}
            </Button>
            {user && (
              <>
                <button className="btn btn-ghost" onClick={() => void sendPasswordReset()}>
                  <Mail size={15} /> Email me a password reset link
                </button>
                <button className="btn btn-ghost" onClick={() => void signOut()}>
                  <LogOut size={15} /> Sign out
                </button>
              </>
            )}
            {!user && (
              <Link to="/login" className="btn btn-ghost">
                <LogIn size={15} /> Sign in
              </Link>
            )}
            {profileMessage && <span className="form-success" role="status">{profileMessage}</span>}
          </div>
          {user && syncReport && (syncReport.migrated > 0 || syncReport.pulled > 0 || syncReport.conflicts > 0) && (
            <p className="muted" style={{ fontSize: 13.5, marginTop: 12 }}>
              Last sync: {syncReport.migrated > 0 && `${syncReport.migrated} project${syncReport.migrated === 1 ? '' : 's'} added to your account`}
              {syncReport.migrated > 0 && syncReport.pulled > 0 ? ' · ' : ''}
              {syncReport.pulled > 0 && `${syncReport.pulled} project${syncReport.pulled === 1 ? '' : 's'} brought back`}
              {syncReport.conflicts > 0 && ` · ${syncReport.conflicts} conflict${syncReport.conflicts === 1 ? '' : 's'} — the most recent version was kept`}
              .
            </p>
          )}
          {user && syncStatus === 'error' && (
            <p className="muted" style={{ fontSize: 13.5, marginTop: 12 }}>
              Sync is having trouble right now. Your latest changes are safe on this device.{' '}
              <button className="sync-retry" onClick={() => void retrySync()}>
                <RefreshCw size={13} /> Retry now
              </button>
            </p>
          )}
        </Card>

        {/* B · Appearance */}
        <Card>
          <h2 className="card-title">
            <Palette size={20} /> Appearance
          </h2>
          <fieldset className="theme-fieldset">
            <legend>Theme</legend>
            <label className="theme-option">
              <input type="radio" name="theme" defaultChecked />
              <span>
                <strong>Light</strong>
                <small>Warm, bright studio theme</small>
              </span>
              <span className="badge badge-ready">Current theme</span>
            </label>
            <label className="theme-option theme-option-disabled">
              <input type="radio" name="theme" disabled />
              <span>
                <strong>Dark</strong>
                <small>Easy on the eyes in low light</small>
              </span>
              <span className="badge badge-phase">Coming soon</span>
            </label>
            <label className="theme-option theme-option-disabled">
              <input type="radio" name="theme" disabled />
              <span>
                <strong>Match my device</strong>
                <small>Follows your system appearance</small>
              </span>
              <span className="badge badge-phase">Coming soon</span>
            </label>
          </fieldset>
          <label className="checkbox-row" style={{ marginTop: 16 }}>
            <input
              type="checkbox"
              checked={reduceMotion}
              onChange={(e) => toggleMotion(e.target.checked)}
            />
            Reduce motion and animations
          </label>
        </Card>

        {/* C · My Books and Storage + Manage saved projects */}
        <Card>
          <h2 className="card-title">
            <HardDrive size={20} /> My Books &amp; Storage
          </h2>
          <p style={{ lineHeight: 1.65 }}>
            Your projects are saved on this device. When you're signed in, they also sync safely to your
            account so they're there whenever you sign in.
          </p>
          <div className="storage-stats">
            <div>
              <strong>{ownBooks.length}</strong>
              <span>{user ? 'Your projects' : 'Your projects on this device'}</span>
            </div>
            <div>
              <strong>{sampleBooks.length}</strong>
              <span>Example projects (separate from yours)</span>
            </div>
            <div>
              <strong>{ownBooks.reduce((n, b) => n + b.pageCount, 0)}</strong>
              <span>Target pages across your projects</span>
            </div>
          </div>

          <div className="manage-block">
            <h3>Manage saved projects</h3>
            <p className="muted" style={{ lineHeight: 1.6, fontSize: 14 }}>
              You can remove your own projects from this device. Example projects and cover templates are never
              deleted. Before removing anything, we recommend creating a backup below — removed projects cannot
              be recovered from this device.
            </p>
            {!confirmingDelete ? (
              <Button
                variant="danger"
                disabled={ownBooks.length === 0}
                onClick={() => setConfirmingDelete(true)}
                style={{ marginTop: 12 }}
              >
                <Trash2 size={16} /> Remove my projects from this device…
              </Button>
            ) : (
              <div className="danger-panel" role="alertdialog" aria-labelledby="manage-delete-title">
                <h4 id="manage-delete-title">Remove all of your projects?</h4>
                <p>
                  This will permanently delete <strong>all {ownBooks.length} of your own projects</strong> saved
                  on this device
                  {ownBooks.length > 0 && (
                    <>
                      {' '}({ownBooks.slice(0, 3).map((b) => `“${b.title}”`).join(', ')}
                      {ownBooks.length > 3 ? ` and ${ownBooks.length - 3} more` : ''})
                    </>
                  )}
                  . Example projects and cover templates will not be affected.
                </p>
                <p>
                  <ShieldCheck size={15} style={{ verticalAlign: -2 }} /> Tip: use “Create a backup” below first if
                  you may want these projects later.
                </p>
                <label className="checkbox-row" style={{ margin: '12px 0' }}>
                  <input type="checkbox" checked={understood} onChange={(e) => setUnderstood(e.target.checked)} />I
                  understand my projects will be permanently removed from this device
                </label>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <Button variant="danger" disabled={!understood} onClick={doDeleteOwn}>
                    Yes, remove my projects
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setConfirmingDelete(false);
                      setUnderstood(false);
                    }}
                  >
                    Keep my projects
                  </Button>
                </div>
              </div>
            )}
          </div>
        </Card>

        {/* D · Backup and Export */}
        <Card>
          <h2 className="card-title">
            <Download size={20} /> Backup &amp; Export
          </h2>
          <p className="muted" style={{ lineHeight: 1.6, fontSize: 14.5 }}>
            Keep a copy of your projects safe. A backup file contains your own projects (examples are not
            included) and can be restored on this device at any time. Print-ready PDF export is coming soon.
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 16 }}>
            <Button variant="secondary" onClick={exportBackup} disabled={ownBooks.length === 0}>
              <Download size={16} /> Create a backup of my projects
            </Button>
            <Button variant="secondary" onClick={() => fileRef.current?.click()}>
              <Upload size={16} /> Restore from a backup
            </Button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              hidden
              onChange={(e) => {
                void restoreBackup(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
          </div>
          {backupMessage && (
            <p className="form-success" role="status" style={{ marginTop: 12 }}>
              {backupMessage}
            </p>
          )}
          <p className="field-hint" style={{ marginTop: 10 }}>
            <span className="badge badge-phase">Coming soon</span>&nbsp; Print-ready PDF export of finished books.
          </p>
        </Card>

        {/* E · Help and Support */}
        <Card>
          <h2 className="card-title">
            <LifeBuoy size={20} /> Help &amp; Support
          </h2>
          <div className="faq-list">
            <details>
              <summary>Where are my projects saved?</summary>
              <p>
                Right now your projects are saved privately on this device, in this browser. When online accounts
                launch, your projects will also sync to your account so you can open them anywhere — we'll let
                you know in the studio.
              </p>
            </details>
            <details>
              <summary>What are the example projects?</summary>
              <p>
                Examples &amp; inspiration are starter projects created by LessonLeaf to show what you can make.
                They are kept completely separate from your own projects — find them under the “Examples” tab in
                My Books, or in the Examples section on your dashboard.
              </p>
            </details>
            <details>
              <summary>How do I back up or move my projects?</summary>
              <p>
                Use “Create a backup of my projects” above to download a backup file, and “Restore from a backup”
                to bring projects back on this device. Keep backup files somewhere safe, like your documents
                folder or a cloud drive of your choice.
              </p>
            </details>
            <details>
              <summary>Can I use LessonLeaf offline?</summary>
              <p>
                Yes — once the studio has loaded, you can keep working without a connection and your projects
                stay saved on this device. You can also install LessonLeaf as an app from your browser menu.
              </p>
            </details>
            <details>
              <summary>How do I delete my projects?</summary>
              <p>
                Open “Manage saved projects” in the My Books &amp; Storage section above. You'll be asked to
                confirm before anything is removed, and example projects are never deleted.
              </p>
            </details>
          </div>
          <div className="support-row">
            <span>
              <strong>Still need help?</strong>
              <small>We usually reply within one business day.</small>
            </span>
            <a className="btn btn-secondary" href="mailto:support@lessonleaf.studio?subject=LessonLeaf%20support">
              <Mail size={16} /> Contact support
            </a>
          </div>
          <p className="field-hint" style={{ marginTop: 10 }}>
            <CircleHelp size={13} style={{ verticalAlign: -2 }} /> Full help documentation is coming soon.
          </p>
        </Card>

        <Card className="hint-card">
          <h3 style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <BookCopy size={18} /> Your projects at a glance
          </h3>
          <p>
            You currently have <strong>{ownBooks.length} of your own projects</strong> on this device
            {sampleBooks.length > 0 && (
              <>
                , plus <strong>{sampleBooks.length} example projects</strong> kept separate in Examples &amp;
                inspiration
              </>
            )}
            . <a className="text-link" href="/books">Open My Books</a>
          </p>
        </Card>
      </div>
    </>
  );
}
