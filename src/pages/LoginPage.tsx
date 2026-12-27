import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound, LogIn, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AuthLayout from '../components/AuthLayout';
import { Button } from '../components/ui';

export default function LoginPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    const { error } = await signIn(email.trim(), password);
    setBusy(false);
    if (error) setError(error);
    else navigate('/');
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to open your projects on any device — your books stay synced and safe."
    >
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
        <label className="field">
          <span>Password</span>
          <span className="field-with-icon">
            <KeyRound size={17} />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Your password"
              autoComplete="current-password"
            />
          </span>
        </label>
        <div className="auth-row">
          <Link to="/reset-password" className="text-link">
            Forgot your password?
          </Link>
        </div>
        <Button type="submit" disabled={busy} className="auth-submit">
          <LogIn size={17} /> {busy ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>
      <p className="auth-switch">
        New to LessonLeaf? <Link to="/register">Create an account</Link>
      </p>
      <p className="auth-switch muted" style={{ fontSize: 13 }}>
        Prefer to keep working on this device? <Link to="/">Continue as guest</Link> — you can create an account
        any time and your projects will come with you.
      </p>
    </AuthLayout>
  );
}
