import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  Copy,
  Download,
  FileText,
  KeyRound,
  ListChecks,
  PencilLine,
  Trash2,
} from 'lucide-react';
import { useBooks } from '../context/BooksContext';
import { categoryById } from '../features/books/categories';
import { templateById } from '../features/covers/templates';
import BookCover from '../components/BookCover';
import { Button, ButtonLink, Card, StatusBadge } from '../components/ui';

export default function BookDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { books, duplicateBook, deleteBook } = useBooks();
  const book = books.find((b) => b.id === id);

  if (!book) {
    return (
      <Card className="empty-state">
        <h2>Book not found</h2>
        <p className="muted">This book may have been deleted from this device.</p>
        <ButtonLink to="/books" variant="secondary">
          <ArrowLeft size={16} /> Back to My Books
        </ButtonLink>
      </Card>
    );
  }

  const meta = categoryById(book.category);
  const created = params.get('created') === '1';

  const nextSteps =
    book.creationMode === 'automatic'
      ? [
          'Review the book settings below and adjust topics or difficulty.',
          'Automatic creation is coming soon — when it launches, you can draft pages from your settings and review them first.',
          'Open the editor to customise your pages, then preview the complete book.',
        ]
      : [
          'Open the page editor to build your pages step by step.',
          'Add, arrange and edit pages, headings, text and writing lines.',
          'Preview the complete book — print-ready PDF export is coming soon.',
        ];

  return (
    <>
      <Link to="/books" className="back-link">
        <ArrowLeft size={16} /> My Books
      </Link>

      {created && (
        <div className="alert alert-success" role="status">
          🎉 “{book.title}” has been created as a {book.status === 'draft' ? 'draft' : 'work in progress'} and
          saved {book.isSample ? '' : 'in your library'}.
        </div>
      )}

      <div className="detail-grid">
        <div className="stack">
          <BookCover book={book} large />
          <Card>
            <h2 className="card-title">Details</h2>
            <dl className="review-list">
              <div>
                <dt>Category</dt>
                <dd>{meta.name}</dd>
              </div>
              <div>
                <dt>Creation mode</dt>
                <dd>{book.creationMode === 'automatic' ? 'Automatic' : 'Guided'}</dd>
              </div>
              <div>
                <dt>Age range</dt>
                <dd>{book.ageRange}</dd>
              </div>
              <div>
                <dt>Target pages</dt>
                <dd>
                  {book.pageCount} · {book.pageSize}
                </dd>
              </div>
              <div>
                <dt>Difficulty</dt>
                <dd>{book.difficulty}</dd>
              </div>
              <div>
                <dt>Cover design</dt>
                <dd>{templateById(book.cover?.templateId).name}</dd>
              </div>
              <div>
                <dt>Author</dt>
                <dd>{book.cover?.author?.trim() ? book.cover.author : '—'}</dd>
              </div>
              <div>
                <dt>Publisher</dt>
                <dd>{book.cover?.publisher?.trim() ? book.cover.publisher : 'LessonLeaf Studio'}</dd>
              </div>
              <div>
                <dt>Answer key</dt>
                <dd>{book.answerKey ? 'Included' : 'Not included'}</dd>
              </div>
              {book.topics && (
                <div>
                  <dt>Topics</dt>
                  <dd>{book.topics}</dd>
                </div>
              )}
              <div>
                <dt>Created</dt>
                <dd>
                  <CalendarDays size={14} /> {new Date(book.createdAt).toLocaleDateString()}
                </dd>
              </div>
            </dl>
          </Card>
        </div>

        <div className="stack">
          <Card>
            <div className="detail-head">
              <div>
                <span className="book-category" style={{ color: meta.accent }}>
                  {meta.name}
                </span>
                <h1>{book.title}</h1>
                {book.subtitle && <p className="muted">{book.subtitle}</p>}
              </div>
              <StatusBadge status={book.status} />
            </div>
            {book.isSample && <span className="sample-tag">Sample book — delete it anytime</span>}
            {book.description && <p className="detail-description">{book.description}</p>}

            <div className="thesis-actions">
              <ButtonLink to={`/books/${book.id}/edit`}>
                <PencilLine size={16} /> Open editor
              </ButtonLink>
              <Button variant="secondary" disabled title="PDF export arrives in a later phase">
                <Download size={16} /> Export
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  duplicateBook(book.id);
                  navigate('/books');
                }}
              >
                <Copy size={16} /> Duplicate
              </Button>
              <Button
                variant="ghost"
                className="btn-danger-ghost"
                onClick={() => {
                  deleteBook(book.id);
                  navigate('/books');
                }}
              >
                <Trash2 size={16} /> Delete
              </Button>
            </div>
            <p className="field-hint">Tip: use the editor to add, edit and rearrange pages, then preview the complete book. Print-ready PDF export is coming soon.</p>
          </Card>

          <Card>
            <h2 className="card-title">
              <ListChecks size={18} /> Next steps
            </h2>
            <ol className="next-steps">
              {nextSteps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
          </Card>

          <div className="grid-2">
            <Card className="mini-feature">
              <FileText size={22} />
              <h3>Page editor</h3>
              <p>Build and edit pages visually in the page editor.</p>
              <span className="badge badge-ready">Available now</span>
            </Card>
            <Card className="mini-feature">
              <KeyRound size={22} />
              <h3>Answer keys</h3>
              <p>
                {book.answerKey
                  ? 'An answer-key section will be generated with the pages.'
                  : 'No answer key selected for this book.'}
              </p>
              <span className="badge badge-phase">Coming soon</span>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
}
