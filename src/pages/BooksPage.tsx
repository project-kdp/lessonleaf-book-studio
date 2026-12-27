import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowDownWideNarrow,
  BookPlus,
  CalendarDays,
  Copy,
  FileText,
  LayoutGrid,
  List,
  PencilLine,
  Search,
  Trash2,
} from 'lucide-react';
import { useBooks } from '../context/BooksContext';
import { CATEGORIES, categoryById } from '../features/books/categories';
import type { BookCategory, BookStatus } from '../features/books/types';
import BookCover from '../components/BookCover';
import { Button, ButtonLink, Card, EmptyState, PageHeader, StatusBadge } from '../components/ui';

type CategoryFilter = 'all' | BookCategory;
type StatusFilter = 'all' | BookStatus;
type SortKey = 'modified-desc' | 'modified-asc' | 'created-desc' | 'created-asc' | 'title-asc' | 'pages-desc';
type ViewMode = 'grid' | 'list';
type LibrarySegment = 'mine' | 'examples';

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'modified-desc', label: 'Recently modified' },
  { value: 'modified-asc', label: 'Oldest modified' },
  { value: 'created-desc', label: 'Newest first' },
  { value: 'created-asc', label: 'Oldest first' },
  { value: 'title-asc', label: 'Title A–Z' },
  { value: 'pages-desc', label: 'Most pages' },
];

const fmt = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

export default function BooksPage() {
  const { books, duplicateBook, deleteBook } = useBooks();
  const [params] = useSearchParams();
  // Your projects and LessonLeaf examples are kept in separate areas.
  const [segment, setSegment] = useState<LibrarySegment>(() =>
    params.get('segment') === 'examples' ? 'examples' : 'mine',
  );
  const ownCount = books.filter((b) => !b.isSample).length;
  const sampleCount = books.filter((b) => b.isSample).length;
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [sort, setSort] = useState<SortKey>('modified-desc');
  const [view, setView] = useState<ViewMode>(() => {
    try {
      return localStorage.getItem('lessonleaf.booksView') === 'list' ? 'list' : 'grid';
    } catch {
      return 'grid';
    }
  });
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const setViewMode = (v: ViewMode) => {
    setView(v);
    try {
      localStorage.setItem('lessonleaf.booksView', v);
    } catch {
      /* ignore */
    }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const segmentBooks = books.filter((b) => (segment === 'examples' ? b.isSample : !b.isSample));
    const list = segmentBooks
      .filter((b) => category === 'all' || b.category === category)
      .filter((b) => status === 'all' || b.status === status)
      .filter(
        (b) =>
          q === '' ||
          b.title.toLowerCase().includes(q) ||
          b.subtitle.toLowerCase().includes(q) ||
          b.topics.toLowerCase().includes(q),
      );
    const by: Record<SortKey, (a: (typeof list)[number], b: (typeof list)[number]) => number> = {
      'modified-desc': (a, b) => b.updatedAt.localeCompare(a.updatedAt),
      'modified-asc': (a, b) => a.updatedAt.localeCompare(b.updatedAt),
      'created-desc': (a, b) => b.createdAt.localeCompare(a.createdAt),
      'created-asc': (a, b) => a.createdAt.localeCompare(b.createdAt),
      'title-asc': (a, b) => a.title.localeCompare(b.title),
      'pages-desc': (a, b) => b.pageCount - a.pageCount,
    };
    return [...list].sort(by[sort]);
  }, [books, segment, query, category, status, sort]);

  const deleteControls = (id: string) =>
    confirmDeleteId === id ? (
      <>
        <Button
          variant="danger"
          onClick={() => {
            deleteBook(id);
            setConfirmDeleteId(null);
          }}
        >
          Confirm delete
        </Button>
        <Button variant="ghost" onClick={() => setConfirmDeleteId(null)}>
          Cancel
        </Button>
      </>
    ) : (
      <Button variant="ghost" className="btn-danger-ghost" onClick={() => setConfirmDeleteId(id)}>
        <Trash2 size={15} /> Delete
      </Button>
    );

  return (
    <>
      <PageHeader
        title="My Books"
        subtitle={
          segment === 'examples'
            ? `${filtered.length} example projects created by LessonLeaf for inspiration — separate from your own work`
            : `${filtered.length} of your projects · target page counts until the page editor launches`
        }
        actions={
          <ButtonLink to="/books/new">
            <BookPlus size={17} /> Create New Book
          </ButtonLink>
        }
      />

      <div className="segment-tabs" role="tablist" aria-label="Library area">
        <button
          role="tab"
          aria-selected={segment === 'mine'}
          className={`segment-tab ${segment === 'mine' ? 'segment-tab-active' : ''}`}
          onClick={() => setSegment('mine')}
        >
          My projects <span className="segment-count">{ownCount}</span>
        </button>
        <button
          role="tab"
          aria-selected={segment === 'examples'}
          className={`segment-tab ${segment === 'examples' ? 'segment-tab-active' : ''}`}
          onClick={() => setSegment('examples')}
        >
          Examples &amp; inspiration <span className="segment-count">{sampleCount}</span>
        </button>
      </div>

      <Card className="filters-card">
        <label className="search-box">
          <Search size={18} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title, subject or topic…"
            aria-label="Search books"
          />
        </label>
        <div className="filter-group" aria-label="Filter by category">
          <button className={`chip ${category === 'all' ? 'chip-active' : ''}`} onClick={() => setCategory('all')}>
            All categories
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              className={`chip ${category === c.id ? 'chip-active' : ''}`}
              onClick={() => setCategory(c.id)}
            >
              {c.name}
            </button>
          ))}
        </div>
        <select
          className="select"
          value={status}
          onChange={(e) => setStatus(e.target.value as StatusFilter)}
          aria-label="Filter by status"
        >
          <option value="all">All statuses</option>
          <option value="draft">Draft</option>
          <option value="in_progress">In progress</option>
          <option value="ready">Ready</option>
          <option value="archived">Archived</option>
        </select>
        <label className="mini-toggle">
          <ArrowDownWideNarrow size={16} />
          <select
            className="select"
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            aria-label="Sort books"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
        <div className="view-toggle" role="group" aria-label="View mode">
          <button className={view === 'grid' ? 'active' : ''} onClick={() => setViewMode('grid')} aria-pressed={view === 'grid'}>
            <LayoutGrid size={15} /> Grid
          </button>
          <button className={view === 'list' ? 'active' : ''} onClick={() => setViewMode('list')} aria-pressed={view === 'list'}>
            <List size={15} /> List
          </button>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<BookPlus size={30} />}
          title="No books found"
          message={
            segment === 'examples'
              ? 'No examples match this search. Try a different filter — examples are starter projects from LessonLeaf, kept separate from your own work.'
              : ownCount === 0
                ? 'You have no projects yet. Create your first workbook, activity book, puzzle book or language learning book — examples to inspire you are in the Examples tab.'
                : 'Try a different search or filter.'
          }
          action={segment === 'mine' && ownCount === 0 ? <ButtonLink to="/books/new">Create a book</ButtonLink> : undefined}
        />
      ) : view === 'grid' ? (
        <section className="books-grid">
          {filtered.map((book) => (
            <article key={book.id} className="book-card">
              <Link to={`/books/${book.id}`} className="book-card-cover" aria-label={`Open ${book.title}`}>
                <BookCover book={book} large />
              </Link>
              <div className="book-card-body">
                <div className="book-card-top">
                  <span className="book-category" style={{ color: categoryById(book.category).accent }}>
                    {categoryById(book.category).name}
                  </span>
                  <StatusBadge status={book.status} />
                </div>
                <Link to={`/books/${book.id}`} className="book-title-link">
                  <h3>{book.title}</h3>
                </Link>
                {book.subtitle && <p className="book-subtitle">{book.subtitle}</p>}
                <p className="book-meta">
                  <span><FileText size={14} /> {book.pageCount}-page target · {book.pageSize} · {book.ageRange}</span>
                  <span><CalendarDays size={14} /> Modified {fmt(book.updatedAt)}</span>
                </p>
                {book.isSample && <span className="sample-tag">Sample book</span>}
                <div className="book-card-actions">
                  <ButtonLink to={`/books/${book.id}`} variant="secondary">
                    <PencilLine size={15} /> Open / Edit
                  </ButtonLink>
                  <Button variant="ghost" onClick={() => duplicateBook(book.id)} title="Duplicate book">
                    <Copy size={15} /> Duplicate
                  </Button>
                  {deleteControls(book.id)}
                </div>
              </div>
            </article>
          ))}
        </section>
      ) : (
        <section className="books-list">
          {filtered.map((book) => (
            <article key={book.id} className="book-row">
              <Link to={`/books/${book.id}`} aria-label={`Open ${book.title}`}>
                <BookCover book={book} />
              </Link>
              <div className="book-row-main">
                <div className="book-card-top" style={{ justifyContent: 'flex-start', gap: 10 }}>
                  <span className="book-category" style={{ color: categoryById(book.category).accent }}>
                    {categoryById(book.category).name}
                  </span>
                  <StatusBadge status={book.status} />
                  {book.isSample && <span className="sample-tag">Sample</span>}
                </div>
                <Link to={`/books/${book.id}`} className="book-title-link">
                  <h3>{book.title}</h3>
                </Link>
                {book.subtitle && <p className="book-subtitle">{book.subtitle}</p>}
                <p className="book-meta">
                  <span>
                    <FileText size={14} /> {book.pageCount}-page target · {book.pageSize} · {book.ageRange} ·{' '}
                    {book.creationMode === 'automatic' ? 'Automatic' : 'Guided'}
                  </span>
                  <span>
                    <CalendarDays size={14} /> Created {fmt(book.createdAt)} · Modified {fmt(book.updatedAt)}
                  </span>
                </p>
              </div>
              <div className="book-row-actions">
                <ButtonLink to={`/books/${book.id}`} variant="secondary">
                  <PencilLine size={15} /> Open / Edit
                </ButtonLink>
                <Button variant="ghost" onClick={() => duplicateBook(book.id)}>
                  <Copy size={15} /> Duplicate
                </Button>
                {deleteControls(book.id)}
              </div>
            </article>
          ))}
        </section>
      )}
    </>
  );
}
