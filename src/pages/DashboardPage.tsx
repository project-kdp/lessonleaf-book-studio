import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookCopy,
  BookOpen,
  CheckCircle2,
  Cloud,
  Database,
  Download,
  Puzzle,
  Shapes,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { useBooks } from '../context/BooksContext';
import { CATEGORIES } from '../features/books/categories';
import { env } from '../lib/env';
import BookCover from '../components/BookCover';
import { ButtonLink, Card, PageHeader, StatusBadge } from '../components/ui';

function StatCard({
  icon,
  label,
  value,
  hint,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  hint: string;
}) {
  return (
    <Card className="stat-card">
      <span className="stat-icon">{icon}</span>
      <div>
        <strong>{value}</strong>
        <span className="stat-label">{label}</span>
        <small>{hint}</small>
      </div>
    </Card>
  );
}

export default function DashboardPage() {
  const { books } = useBooks();
  const recent = [...books]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 3);
  const byCategory = (id: string) => books.filter((b) => b.category === id).length;

  return (
    <>
      <PageHeader
        title="Welcome to your studio"
        subtitle="Create educational workbooks, children's activity books and puzzle books — automatically or step by step."
        actions={
          <ButtonLink to="/books/new">
            <Sparkles size={17} /> Create New Book
          </ButtonLink>
        }
      />

      <section className="stats-grid">
        <StatCard icon={<BookCopy size={22} />} label="Total books" value={books.length} hint="In your library" />
        <StatCard
          icon={<BookOpen size={22} />}
          label="Educational workbooks"
          value={byCategory('educational_workbook')}
          hint="Lessons & practice"
        />
        <StatCard
          icon={<Shapes size={22} />}
          label="Activity books"
          value={byCategory('childrens_activity')}
          hint="Playful learning"
        />
        <StatCard icon={<Puzzle size={22} />} label="Puzzle books" value={byCategory('puzzle_book')} hint="Word & logic" />
      </section>

      <section className="grid-2">
        <Card>
          <div className="card-head">
            <h2>Start a new book</h2>
          </div>
          <div className="mode-cards">
            <Link to="/books/new?mode=automatic" className="mode-card">
              <span className="mode-icon mode-auto">
                <Wand2 size={22} />
              </span>
              <strong>Automatic Creation</strong>
              <p>Describe what you want and let the studio draft the whole book for you.</p>
              <span className="mode-link">
                Start automatically <ArrowRight size={15} />
              </span>
            </Link>
            <Link to="/books/new?mode=guided" className="mode-card">
              <span className="mode-icon mode-guided">
                <CheckCircle2 size={22} />
              </span>
              <strong>Guided Creation</strong>
              <p>Step-by-step wizard: choose a category, configure every detail yourself.</p>
              <span className="mode-link">
                Start guided <ArrowRight size={15} />
              </span>
            </Link>
          </div>

          <h3 className="section-label">Book categories</h3>
          <ul className="category-list">
            {CATEGORIES.map((c) => {
              const Icon = c.icon;
              return (
                <li key={c.id}>
                  <Link to={`/books/new?category=${c.id}`} className="category-row">
                    <span className="category-row-icon" style={{ background: `${c.accent}1a`, color: c.accent }}>
                      <Icon size={19} />
                    </span>
                    <span>
                      <strong>{c.name}</strong>
                      <small>{c.tagline}</small>
                    </span>
                    <span className="category-count">{byCategory(c.id)}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </Card>

        <div className="stack">
          <Card>
            <div className="card-head">
              <h2>Recently updated</h2>
              <Link to="/books" className="text-link">
                View all <ArrowRight size={14} />
              </Link>
            </div>
            {recent.length === 0 ? (
              <p className="muted">No books yet — create your first one to get started.</p>
            ) : (
              <ul className="recent-list">
                {recent.map((book) => (
                  <li key={book.id}>
                    <Link to={`/books/${book.id}`} className="recent-row">
                      <BookCover book={book} />
                      <span className="recent-meta">
                        <strong>{book.title}</strong>
                        <small>
                          {book.pageCount} pages · {book.pageSize} ·{' '}
                          {new Date(book.updatedAt).toLocaleDateString()}
                        </small>
                      </span>
                      <StatusBadge status={book.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card>
            <div className="card-head">
              <h2>Studio status</h2>
            </div>
            <ul className="status-list">
              <li>
                <Database size={17} />
                <span>
                  Database
                  <small>{env.supabaseConfigured ? 'Supabase connected' : 'Local mode — add Supabase env vars to sync'}</small>
                </span>
                <span className={`badge ${env.supabaseConfigured ? 'badge-ready' : 'badge-draft'}`}>
                  {env.supabaseConfigured ? 'Connected' : 'Local'}
                </span>
              </li>
              <li>
                <Cloud size={17} />
                <span>
                  Hosting
                  <small>Netlify-ready build (netlify.toml included)</small>
                </span>
                <span className="badge badge-ready">Ready</span>
              </li>
              <li>
                <Download size={17} />
                <span>
                  Installable app (PWA)
                  <small>Manifest + offline shell configured</small>
                </span>
                <span className="badge badge-ready">Ready</span>
              </li>
            </ul>
          </Card>
        </div>
      </section>
    </>
  );
}
