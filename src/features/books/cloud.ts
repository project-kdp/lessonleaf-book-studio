import type { SupabaseClient } from '@supabase/supabase-js';
import type { Book, BookCategory, BookStatus, CreationMode, Difficulty, PageSize } from './types';
import { defaultCoverFor, normalizeBook } from './repository';

/**
 * Cloud mapping between the app's Book model and the `books` table.
 * `cover` maps to the `cover_config` jsonb column; topics/answerKey/accent
 * ride inside `settings` jsonb so the cover configuration stays exactly
 * the structure the future PDF exporter will consume.
 */

export interface BookRow {
  id: string;
  user_id: string;
  title: string;
  subtitle: string | null;
  category: BookCategory;
  creation_mode: CreationMode;
  status: BookStatus;
  age_range: string | null;
  page_count: number;
  page_size: PageSize;
  language: string;
  difficulty: Difficulty | null;
  description: string | null;
  cover_config: Book['cover'] | null;
  settings: { topics?: string; answerKey?: boolean; accent?: string } | null;
  created_at: string;
  updated_at: string;
}

export function bookToRow(book: Book, userId: string): Omit<BookRow, 'created_at'> & { created_at?: string } {
  return {
    id: book.id,
    user_id: userId,
    title: book.title,
    subtitle: book.subtitle || null,
    category: book.category,
    creation_mode: book.creationMode,
    status: book.status,
    age_range: book.ageRange || null,
    page_count: book.pageCount,
    page_size: book.pageSize,
    language: book.language,
    difficulty: book.difficulty,
    description: book.description || null,
    cover_config: book.cover,
    settings: { topics: book.topics, answerKey: book.answerKey, accent: book.accent },
    updated_at: book.updatedAt,
  };
}

export function rowToBook(row: BookRow): Book {
  const settings = row.settings ?? {};
  const book: Book = {
    id: row.id,
    title: row.title,
    subtitle: row.subtitle ?? '',
    category: row.category,
    creationMode: row.creation_mode,
    status: row.status,
    ageRange: row.age_range ?? 'All ages',
    pageCount: row.page_count,
    pageSize: row.page_size,
    language: row.language,
    difficulty: row.difficulty ?? 'easy',
    description: row.description ?? '',
    accent: settings.accent ?? defaultCoverFor(row.category).templateId,
    cover: row.cover_config ?? defaultCoverFor(row.category),
    answerKey: settings.answerKey ?? false,
    topics: settings.topics ?? '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    isSample: false,
  };
  return normalizeBook(book);
}

export async function fetchCloudBooks(supabase: SupabaseClient, userId: string): Promise<Book[]> {
  const { data, error } = await supabase
    .from('books')
    .select('*')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false });
  if (error) throw new Error(error.message);
  return ((data ?? []) as BookRow[]).map(rowToBook);
}

export async function upsertCloudBook(supabase: SupabaseClient, book: Book, userId: string): Promise<void> {
  const { error } = await supabase.from('books').upsert(bookToRow(book, userId), { onConflict: 'id' });
  if (error) throw new Error(error.message);
}

export async function deleteCloudBook(supabase: SupabaseClient, id: string): Promise<void> {
  const { error } = await supabase.from('books').delete().eq('id', id);
  if (error) throw new Error(error.message);
}
