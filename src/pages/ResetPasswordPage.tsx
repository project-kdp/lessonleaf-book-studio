import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Send } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AuthLayout from '../components/AuthLayout';
import { Button } from '../components/ui';

export default function ResetPasswordPage() {
  const { requestPasswordReset } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    const { error } = await requestPasswordReset(email.trim());
    setBusy(false);
    if (error) setError(error);
    else setSent(true);
  };

  return (
    <AuthLayout title="Reset your password" subtitle="Enter your account email and we'll send you a secure link to choose a new password.">
      {sent ? (
        <div className="alert alert-success" role="status">
          ✉️ If an account exists for <strong>{email}</strong>, a reset link is on its way. Open it to choose a new
          password — the link expires after a short time for your security.
        </div>
      ) : (
        <form onSubmit={submit} className="auth-form">
          {error && (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          )}
          <label className="field">
            <span>Email address</span>
            <span className="field-with-icon">
              <Mail size={17} />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
              />
            </span>
          </label>
          <Button type="submit" disabled={busy} className="auth-submit">
            <Send size={17} /> {busy ? 'Sending…' : 'Send reset link'}
          </Button>
        </form>
      )}
      <p className="auth-switch">
        Remembered it? <Link to="/login">Back to sign in</Link>
      </p>
    </AuthLayout>
  );
}
