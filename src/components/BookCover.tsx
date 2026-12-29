import type { Book } from '../features/books/types';
import BookCoverArt from './covers/BookCoverArt';

/**
 * Portrait book cover rendered from the book's structured cover config
 * (template + palette + author/publisher + age badge) as original SVG.
 * Same public API as the Phase 1 placeholder cover it replaces.
 */
export default function BookCover({ book, large = false }: { book: Book; large?: boolean }) {
  return (
    <div className={`book-cover ${large ? 'book-cover-lg' : ''}`} aria-hidden="true">
      <BookCoverArt book={book} decorative />
    </div>
  );
}
