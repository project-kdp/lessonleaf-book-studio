import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { KeyRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AuthLayout from '../components/AuthLayout';
import { Button } from '../components/ui';

export default function UpdatePasswordPage() {
  const { updatePassword, user } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (password !== confirm) {
      setError('Those passwords do not match. Please try again.');
      return;
    }
    setBusy(true);
    const { error } = await updatePassword(password);
    setBusy(false);
    if (error) setError(error);
    else navigate('/settings');
  };

  return (
    <AuthLayout
      title="Choose a new password"
      subtitle={user ? `For ${user.email}` : 'Follow the link in your reset email to get here, then choose your new password.'}
    >
      <form onSubmit={submit} className="auth-form">
        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}
        <label className="field">
          <span>New password</span>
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
        </label>
        <label className="field">
          <span>Repeat new password</span>
          <span className="field-with-icon">
            <KeyRound size={17} />
            <input
              type="password"
              required
              minLength={6}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Repeat it to be sure"
              autoComplete="new-password"
            />
          </span>
        </label>
        <Button type="submit" disabled={busy} className="auth-submit">
          <KeyRound size={17} /> {busy ? 'Updating…' : 'Update password'}
        </Button>
      </form>
    </AuthLayout>
  );
}
