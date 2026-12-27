import { categoryById } from '../features/books/categories';
import type { Book } from '../features/books/types';

/** Stylised book cover rendered from book metadata (no external images). */
export default function BookCover({ book, large = false }: { book: Book; large?: boolean }) {
  const meta = categoryById(book.category);
  const Icon = meta.icon;
  return (
    <div
      className={`book-cover ${large ? 'book-cover-lg' : ''}`}
      style={{ background: `linear-gradient(150deg, ${book.accent}, ${book.accent}cc 55%, #1b4332)` }}
      aria-hidden="true"
    >
      <div className="book-cover-spine" />
      <div className="book-cover-body">
        <span className="book-cover-icon">
          <Icon size={large ? 34 : 24} strokeWidth={1.8} />
        </span>
        <span className="book-cover-title">{book.title}</span>
        {book.subtitle && <span className="book-cover-subtitle">{book.subtitle}</span>}
        <span className="book-cover-meta">
          {book.ageRange} · {book.pageCount} pages · {book.pageSize}
        </span>
      </div>
    </div>
  );
}
