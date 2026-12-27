import type { Book, BookDraftInput, CoverConfig } from './types';
import { seedBooks } from './seed';
import { defaultTemplateForCategory } from '../covers/templates';

/**
 * Book storage.
 *
 * Phase 1 ships a local repository (localStorage) so the full studio UI
 * works offline / without credentials. A Supabase repository implementing
 * this same interface is the Phase 2 drop-in once auth is enabled —
 * the database schema and RLS policies are already in place
 * (see supabase/migrations/ and docs/DATABASE.md). The structured
 * `cover` config maps to the `books.cover_config` jsonb column.
 */
export interface BookRepository {
  list(): Book[];
  create(input: BookDraftInput): Book;
  duplicate(id: string): Book | null;
  remove(id: string): void;
  clearAll(): void;
}

const STORAGE_KEY = 'lessonleaf.books.v1';

export function defaultCoverFor(category: Book['category']): CoverConfig {
  return {
    templateId: defaultTemplateForCategory(category).id,
    author: '',
    publisher: 'LessonLeaf Studio',
    showAgeBadge: true,
  };
}

/** Fill in cover config for books saved before the cover system existed,
 *  so existing projects keep working with no data loss. */
export function normalizeBook(raw: Book): Book {
  const cover: CoverConfig = {
    ...defaultCoverFor(raw.category),
    ...(raw.cover ?? {}),
  };
  if (!cover.templateId) cover.templateId = defaultTemplateForCategory(raw.category).id;
  return { ...raw, cover };
}

function readAll(): Book[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      const seeds = seedBooks();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seeds));
      return seeds;
    }
    const parsed = JSON.parse(raw) as Book[];
    return (Array.isArray(parsed) ? parsed : []).map(normalizeBook);
  } catch {
    return seedBooks();
  }
}

function writeAll(books: Book[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
  } catch {
    /* storage unavailable (private mode) — app continues in-memory */
  }
}

export const localBookRepository: BookRepository = {
  list: () => readAll(),

  create(input) {
    const now = new Date().toISOString();
    const book: Book = {
      ...input,
      cover: { ...defaultCoverFor(input.category), ...input.cover },
      id: crypto.randomUUID(),
      status: input.creationMode === 'automatic' ? 'in_progress' : 'draft',
      createdAt: now,
      updatedAt: now,
    };
    const books = readAll();
    writeAll([book, ...books]);
    return book;
  },

  duplicate(id) {
    const books = readAll();
    const src = books.find((b) => b.id === id);
    if (!src) return null;
    const now = new Date().toISOString();
    const copy: Book = {
      ...normalizeBook(src),
      id: crypto.randomUUID(),
      title: `${src.title} (copy)`,
      status: 'draft',
      isSample: false,
      createdAt: now,
      updatedAt: now,
    };
    writeAll([copy, ...books]);
    return copy;
  },

  remove(id) {
    writeAll(readAll().filter((b) => b.id !== id));
  },

  clearAll() {
    writeAll([]);
  },
};
