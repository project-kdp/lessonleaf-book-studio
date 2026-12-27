import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookPlus, Copy, Search, Trash2 } from 'lucide-react';
import { useBooks } from '../context/BooksContext';
import { CATEGORIES, categoryById } from '../features/books/categories';
import type { BookCategory, BookStatus } from '../features/books/types';
import BookCover from '../components/BookCover';
import { Button, ButtonLink, Card, EmptyState, PageHeader, StatusBadge } from '../components/ui';

type CategoryFilter = 'all' | BookCategory;
type StatusFilter = 'all' | BookStatus;

export default function BooksPage() {
  const { books, duplicateBook, deleteBook } = useBooks();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return books
      .filter((b) => category === 'all' || b.category === category)
      .filter((b) => status === 'all' || b.status === status)
      .filter(
        (b) =>
          q === '' ||
          b.title.toLowerCase().includes(q) ||
          b.subtitle.toLowerCase().includes(q) ||
          b.topics.toLowerCase().includes(q),
      )
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }, [books, query, category, status]);

  return (
    <>
      <PageHeader
        title="My Books"
        subtitle={`${books.length} ${books.length === 1 ? 'book' : 'books'} in your library`}
        actions={
          <ButtonLink to="/books/new">
            <BookPlus size={17} /> Create New Book
          </ButtonLink>
        }
      />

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
        <div className="filter-group" role="tablist" aria-label="Filter by category">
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
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<BookPlus size={28} />}
          title="No books found"
          message={
            books.length === 0
              ? 'Your library is empty. Create your first workbook, activity book or puzzle book.'
              : 'Try a different search or filter.'
          }
          action={books.length === 0 ? <ButtonLink to="/books/new">Create a book</ButtonLink> : undefined}
        />
      ) : (
        <section className="books-grid">
          {filtered.map((book) => (
            <Card key={book.id} className="book-card">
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
                  {book.ageRange} · {book.pageCount} pages · {book.pageSize} ·{' '}
                  {book.creationMode === 'automatic' ? 'Automatic' : 'Guided'}
                </p>
                {book.isSample && <span className="sample-tag">Sample book</span>}
                <div className="book-card-actions">
                  <Button variant="ghost" onClick={() => duplicateBook(book.id)} title="Duplicate book">
                    <Copy size={15} /> Duplicate
                  </Button>
                  {confirmDeleteId === book.id ? (
                    <>
                      <Button
                        variant="danger"
                        onClick={() => {
                          deleteBook(book.id);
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
                    <Button variant="ghost" className="btn-danger-ghost" onClick={() => setConfirmDeleteId(book.id)}>
                      <Trash2 size={15} /> Delete
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </section>
      )}
    </>
  );
}
