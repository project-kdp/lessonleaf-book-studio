import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound, Mail, Sparkles, UserRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AuthLayout from '../components/AuthLayout';
import { Button } from '../components/ui';

export default function RegisterPage() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [confirmNeeded, setConfirmNeeded] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    const { error, needsConfirmation } = await signUp(email.trim(), password, name.trim());
    setBusy(false);
    if (error) setError(error);
    else if (needsConfirmation) setConfirmNeeded(true);
    else navigate('/');
  };

  if (confirmNeeded) {
    return (
      <AuthLayout title="One last step" subtitle="We've sent a confirmation link to your email.">
        <div className="alert alert-success" role="status">
          🎉 Your account is almost ready! Open the confirmation email from LessonLeaf to finish setting it up,
          then sign in. Your projects on this device will be brought into your account automatically the first
          time you sign in.
        </div>
        <ButtonLinkLike to="/login">Go to sign in</ButtonLinkLike>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Your books, synced securely to your account and available wherever you sign in."
    >
      <form onSubmit={submit} className="auth-form">
        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}
        <label className="field">
          <span>Your name</span>
          <span className="field-with-icon">
            <UserRound size={17} />
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Alex Morgan"
              autoComplete="name"
              maxLength={60}
            />
          </span>
        </label>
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
        <label className="field">
          <span>Password</span>
          <span className="field-with-icon">
            <KeyRound size={17} />
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              autoComplete="new-password"
            />
          </span>
          <small className="field-hint">Choose something you'll remember — you can make it stronger later.</small>
        </label>
        <Button type="submit" disabled={busy} className="auth-submit">
          <Sparkles size={17} /> {busy ? 'Creating your account…' : 'Create account'}
        </Button>
      </form>
      <p className="auth-switch">
        Already have an account? <Link to="/login">Sign in</Link>
      </p>
    </AuthLayout>
  );
}

function ButtonLinkLike({ to, children }: { to: string; children: string }) {
  return (
    <Link to={to} className="btn auth-submit">
      {children}
    </Link>
  );
}
