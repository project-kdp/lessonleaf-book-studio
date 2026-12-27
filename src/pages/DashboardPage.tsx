import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookCopy,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  FileText,
  Layers,
  Palette,
  PencilLine,
  Settings as SettingsIcon,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { useBooks } from '../context/BooksContext';
import { CATEGORIES } from '../features/books/categories';
import CategoryArt from '../components/CategoryArt';
import { getProfile } from '../lib/profile';
import { useAuth } from '../context/AuthContext';
import BookCover from '../components/BookCover';
import { ButtonLink, Card, StatusBadge } from '../components/ui';

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

export default function DashboardPage() {
  const { books } = useBooks();
  // Statistics reflect the customer's own saved projects only; sample books
  // are starter examples and are always labelled as such.
  const ownBooks = books.filter((b) => !b.isSample);
  const sampleBooks = books.filter((b) => b.isSample);
  const inProgress = ownBooks.filter((b) => b.status === 'in_progress' || b.status === 'draft').length;
  const completed = ownBooks.filter((b) => b.status === 'ready').length;
  const totalPages = ownBooks.reduce((sum, b) => sum + b.pageCount, 0);
  const recent = [...ownBooks].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 3);
  const { profile } = useAuth();
  const profileName = (profile?.displayName ?? '').trim() || getProfile().name.trim();
  const byCategory = (id: string) => ownBooks.filter((b) => b.category === id).length;
  const samplesByCategory = (id: string) => sampleBooks.filter((b) => b.category === id).length;

  return (
    <>
      {/* A · Welcome */}
      <section className="hero">
        <div className="hero-inner">
          <div>
            <span className="hero-eyebrow">
              <Sparkles size={14} /> Your creative publishing studio
            </span>
            <h1>
              {greeting()}
              {profileName ? (
                <>
                  , <span className="hero-accent">{profileName.split(' ')[0]}!</span>
                </>
              ) : (
                <>
                  , <span className="hero-accent">creator!</span>
                </>
              )}
            </h1>
            <p className="hero-sub">
              Design beautiful workbooks, activity books and puzzle books — let the studio draft them
              automatically, or guide every page yourself.
            </p>
            <div className="hero-actions">
              <ButtonLink to="/books/new" className="btn-hero">
                <Sparkles size={18} /> Create New Book
              </ButtonLink>
              <ButtonLink to="/cover-templates" variant="ghost" className="btn-onhero">
                <Palette size={17} /> Browse cover templates
              </ButtonLink>
            </div>
          </div>
          <div className="hero-modes">
            <Link to="/books/new?mode=automatic" className="hero-mode">
              <strong>
                <Wand2 size={18} className="mode-link" /> Automatic Creation
              </strong>
              <p>Describe your idea — automatic creation is coming soon and will draft the whole book for you to refine.</p>
              <span className="mode-link">
                Start automatically <ArrowRight size={15} />
              </span>
            </Link>
            <Link to="/books/new?mode=guided" className="hero-mode">
              <strong>
                <CheckCircle2 size={18} className="mode-link" /> Guided Creation
              </strong>
              <p>A calm step-by-step wizard — you're in control of every setting and page.</p>
              <span className="mode-link">
                Start guided <ArrowRight size={15} />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* B · Overview statistics */}
      <section className="stats-grid" aria-label="Overview statistics">
        <Card className="stat-card">
          <span className="stat-icon stat-teal"><BookCopy size={24} /></span>
          <div>
            <strong>{ownBooks.length}</strong>
            <span className="stat-label">Your books</span>
            <small>{sampleBooks.length ? `plus ${sampleBooks.length} labelled samples` : 'in your library'}</small>
          </div>
        </Card>
        <Card className="stat-card">
          <span className="stat-icon stat-amber"><PencilLine size={24} /></span>
          <div>
            <strong>{inProgress}</strong>
            <span className="stat-label">In progress</span>
            <small>drafts & active projects</small>
          </div>
        </Card>
        <Card className="stat-card">
          <span className="stat-icon stat-green"><CheckCircle2 size={24} /></span>
          <div>
            <strong>{completed}</strong>
            <span className="stat-label">Completed</span>
            <small>ready to export</small>
          </div>
        </Card>
        <Card className="stat-card">
          <span className="stat-icon stat-purple"><FileText size={24} /></span>
          <div>
            <strong>{totalPages}</strong>
            <span className="stat-label">Target pages</span>
            <small>planned across your books</small>
          </div>
        </Card>
      </section>

      <div className="category-stats" style={{ marginTop: 16 }} aria-label="Books by category">
        {CATEGORIES.map((c) => {
          const Icon = c.icon;
          const count = byCategory(c.id);
          const pct = ownBooks.length ? Math.round((count / ownBooks.length) * 100) : 0;
          return (
            <Card key={c.id} className="cat-stat">
              <div className="cat-stat-top">
                <span style={{ color: c.accent }}><Icon size={19} /></span>
                {c.name.replace(' Books', '').replace("Children's Activity", "Children's Activity")}
                <span className="count">{count}</span>
              </div>
              <div className="cat-stat-bar" role="presentation">
                <div className="cat-stat-fill" style={{ width: `${Math.max(pct, count ? 4 : 0)}%`, background: c.accent }} />
              </div>
              <small>
                {ownBooks.length
                  ? `${pct}% of your books${samplesByCategory(c.id) ? ` · +${samplesByCategory(c.id)} sample${samplesByCategory(c.id) > 1 ? 's' : ''}` : ''}`
                  : samplesByCategory(c.id)
                    ? `${samplesByCategory(c.id)} sample${samplesByCategory(c.id) > 1 ? 's' : ''} — create your first book`
                    : 'No books yet'}
              </small>
            </Card>
          );
        })}
      </div>

      {/* C · Book creation categories */}
      <div className="section-head">
        <div>
          <h2>What will you create today?</h2>
          <p>Choose a category to start — every book gets a beautiful cover from our template gallery.</p>
        </div>
        <ButtonLink to="/books/new" variant="secondary">
          <BookOpen size={16} /> Open the creator
        </ButtonLink>
      </div>
      <section className="category-cards">
        {CATEGORIES.map((c) => {
          const Icon = c.icon;
          const count = byCategory(c.id);
          return (
            <Link key={c.id} to={`/books/new?category=${c.id}`} className="category-card">
              <div className="category-card-art">
                <CategoryArt category={c.id} />
              </div>
              <div className="category-card-body">
                <span className="book-category" style={{ color: c.accent }}>
                  <Icon size={13} style={{ verticalAlign: -2 }} /> {c.tagline}
                </span>
                <h3>{c.name}</h3>
                <p>{c.description}</p>
                <div className="tag-row">
                  {c.examples.slice(0, 3).map((ex) => (
                    <span key={ex} className="tag">{ex}</span>
                  ))}
                </div>
                <div className="category-card-foot">
                  <span className="category-count">
                    {count} {count === 1 ? 'book' : 'books'}
                    {samplesByCategory(c.id) > 0 && (
                      <span className="muted" style={{ fontWeight: 600 }}> · +{samplesByCategory(c.id)} sample{samplesByCategory(c.id) > 1 ? 's' : ''}</span>
                    )}
                  </span>
                  <span className="card-cta" style={{ color: c.accent }}>
                    Create <ArrowRight size={15} />
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </section>

      {/* D · Recently created books */}
      <div className="section-head">
        <div>
          <h2>Recently created books</h2>
          <p>Your most recently updated projects, all in one place.</p>
        </div>
        <Link to="/books" className="text-link">
          View my library <ArrowRight size={15} />
        </Link>
      </div>
      {recent.length === 0 ? (
        <Card className="empty-state">
          <div className="empty-icon"><BookOpen size={28} /></div>
          <h3>No books yet</h3>
          <p>Create your first workbook, activity book, puzzle book or language learning book.</p>
          <ButtonLink to="/books/new"><Sparkles size={16} /> Create a book</ButtonLink>
        </Card>
      ) : (
        <section className="recent-grid">
          {recent.map((book) => (
            <article key={book.id} className="book-card">
              <Link to={`/books/${book.id}`} className="book-card-cover" aria-label={`Open ${book.title}`}>
                <BookCover book={book} large />
              </Link>
              <div className="book-card-body">
                <div className="book-card-top">
                  <span className="book-category" style={{ color: CATEGORIES.find((c) => c.id === book.category)?.accent }}>
                    {CATEGORIES.find((c) => c.id === book.category)?.name}
                  </span>
                  <StatusBadge status={book.status} />
                </div>
                <Link to={`/books/${book.id}`} className="book-title-link"><h3>{book.title}</h3></Link>
                {book.subtitle && <p className="book-subtitle">{book.subtitle}</p>}
                {book.isSample && <span className="sample-tag">Sample book</span>}
                <p className="book-meta">
                  <span><FileText size={14} /> {book.pageCount}-page target · {book.pageSize} · {book.ageRange}</span>
                  <span><CalendarDays size={14} /> Modified {new Date(book.updatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                </p>
                <div className="book-card-actions">
                  <ButtonLink to={`/books/${book.id}`} variant="secondary">
                    <PencilLine size={15} /> Open / Edit
                  </ButtonLink>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}

      {/* Examples & inspiration — LessonLeaf starter projects, kept separate from yours */}
      {sampleBooks.length > 0 && (
        <>
          <div className="section-head">
            <div>
              <h2>Examples &amp; inspiration</h2>
              <p>Starter projects created by LessonLeaf to show what's possible. Open one to explore it — or create your own version.</p>
            </div>
            <Link to="/books?segment=examples" className="text-link">
              Browse all examples <ArrowRight size={15} />
            </Link>
          </div>
          <section className="books-list" aria-label="Example projects">
            {sampleBooks.map((book) => (
              <article key={book.id} className="book-row">
                <Link to={`/books/${book.id}`} aria-label={`Open example ${book.title}`}>
                  <BookCover book={book} />
                </Link>
                <div className="book-row-main">
                  <span className="sample-tag" style={{ alignSelf: 'flex-start' }}>Example project</span>
                  <Link to={`/books/${book.id}`} className="book-title-link">
                    <h3>{book.title}</h3>
                  </Link>
                  {book.subtitle && <p className="book-subtitle">{book.subtitle}</p>}
                  <p className="book-meta">
                    <span><FileText size={14} /> {book.pageCount}-page target · {book.pageSize} · {book.ageRange}</span>
                  </p>
                </div>
                <div className="book-row-actions">
                  <ButtonLink to={`/books/${book.id}`} variant="secondary">
                    <PencilLine size={15} /> Open example
                  </ButtonLink>
                </div>
              </article>
            ))}
          </section>
        </>
      )}

      {/* E · Quick access */}
      <div className="section-head">
        <div>
          <h2>Quick access</h2>
          <p>Jump straight to where you need to be.</p>
        </div>
      </div>
      <section className="quick-grid">
        <Link to="/books" className="quick-tile">
          <span className="quick-icon" style={{ background: 'linear-gradient(135deg,#0e9594,#2ea8e0)' }}><Layers size={22} /></span>
          <span>My Books<small>Your whole library</small></span>
        </Link>
        <Link to="/books/new" className="quick-tile">
          <span className="quick-icon" style={{ background: 'linear-gradient(135deg,#ff6b57,#ff8a3d)' }}><Sparkles size={22} /></span>
          <span>Create New Book<small>Start a fresh project</small></span>
        </Link>
        <Link to="/cover-templates" className="quick-tile">
          <span className="quick-icon" style={{ background: 'linear-gradient(135deg,#7c5cff,#b04dff)' }}><Palette size={22} /></span>
          <span>Cover Templates<small>12 illustrated designs</small></span>
        </Link>
        <Link to="/settings" className="quick-tile">
          <span className="quick-icon" style={{ background: 'linear-gradient(135deg,#16233a,#33507e)' }}><SettingsIcon size={22} /></span>
          <span>Settings<small>Connections & storage</small></span>
        </Link>
      </section>
    </>
  );
}
