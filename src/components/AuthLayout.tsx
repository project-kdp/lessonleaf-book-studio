import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Leaf } from 'lucide-react';

/** Focused, welcoming layout for account pages (login, register, recovery). */
export default function AuthLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <div className="auth-page">
      <div className="auth-card">
        <Link to="/" className="auth-brand" aria-label="LessonLeaf home">
          <span className="brand-mark">
            <Leaf size={22} />
          </span>
          <span className="brand-text-dark">
            <strong>LessonLeaf</strong>
            <small>Book Studio</small>
          </span>
        </Link>
        <h1>{title}</h1>
        <p className="auth-sub">{subtitle}</p>
        {children}
        <Link to="/" className="auth-back">
          ← Back to the studio
        </Link>
      </div>
    </div>
  );
}
