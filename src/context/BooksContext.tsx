import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { localBookRepository } from '../features/books/repository';
import type { Book, BookDraftInput } from '../features/books/types';

interface BooksContextValue {
  books: Book[];
  createBook: (input: BookDraftInput) => Book;
  duplicateBook: (id: string) => void;
  deleteBook: (id: string) => void;
  clearLocalBooks: () => void;
  refresh: () => void;
}

const BooksContext = createContext<BooksContextValue | null>(null);

export function BooksProvider({ children }: { children: ReactNode }) {
  const [books, setBooks] = useState<Book[]>(() => localBookRepository.list());

  const refresh = useCallback(() => setBooks(localBookRepository.list()), []);

  const createBook = useCallback((input: BookDraftInput) => {
    const book = localBookRepository.create(input);
    refresh();
    return book;
  }, [refresh]);

  const duplicateBook = useCallback((id: string) => {
    localBookRepository.duplicate(id);
    refresh();
  }, [refresh]);

  const deleteBook = useCallback((id: string) => {
    localBookRepository.remove(id);
    refresh();
  }, [refresh]);

  const clearLocalBooks = useCallback(() => {
    localBookRepository.clearAll();
    refresh();
  }, [refresh]);

  const value = useMemo(
    () => ({ books, createBook, duplicateBook, deleteBook, clearLocalBooks, refresh }),
    [books, createBook, duplicateBook, deleteBook, clearLocalBooks, refresh],
  );

  return <BooksContext.Provider value={value}>{children}</BooksContext.Provider>;
}

export function useBooks(): BooksContextValue {
  const ctx = useContext(BooksContext);
  if (!ctx) throw new Error('useBooks must be used within BooksProvider');
  return ctx;
}
