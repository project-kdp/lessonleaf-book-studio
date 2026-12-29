export type BookCategory =
  | 'educational_workbook'
  | 'childrens_activity'
  | 'puzzle_book'
  | 'language_learning';

export type CreationMode = 'automatic' | 'guided' | 'manual';

export type BookStatus = 'draft' | 'in_progress' | 'ready' | 'archived';

export type PageSize = 'A4' | 'A5' | 'Letter' | 'Square';
export type Difficulty = 'easy' | 'medium' | 'hard' | 'mixed';

/**
 * Structured cover configuration.
 *
 * This exact object is what the on-screen preview renders AND what will be
 * stored in `books.cover_config` (jsonb) in Supabase — so the eventual PDF
 * export engine can reuse the same template + palette + typography settings
 * to render the exported cover page consistently.
 */
export interface CoverConfig {
  /** Cover template id — see src/features/covers/templates.ts */
  templateId: string;
  /** Author name printed on the cover. */
  author: string;
  /** Publisher / imprint name printed on the cover. */
  publisher: string;
  /** Colour palette id (defaults to the template's palette). */
  paletteId?: string;
  /** Show the age-range badge on the cover. */
  showAgeBadge: boolean;
}

export interface Book {
  id: string;
  title: string;
  subtitle: string;
  category: BookCategory;
  creationMode: CreationMode;
  status: BookStatus;
  ageRange: string;
  pageCount: number;
  pageSize: PageSize;
  language: string;
  difficulty: Difficulty;
  description: string;
  /** Cover theme colour (hex) — kept for backwards compatibility. */
  accent: string;
  /** Structured cover design (template, author, publisher, …). */
  cover: CoverConfig;
  /** Include an answer-key section (puzzle / workbook books). */
  answerKey: boolean;
  /** Topic keywords used by the (future) generation engine. */
  topics: string;
  createdAt: string;
  updatedAt: string;
  /** True for the bundled sample books so the UI can label them. */
  isSample?: boolean;
}

export interface BookDraftInput {
  title: string;
  subtitle: string;
  category: BookCategory;
  creationMode: CreationMode;
  ageRange: string;
  pageCount: number;
  pageSize: PageSize;
  language: string;
  difficulty: Difficulty;
  description: string;
  accent: string;
  cover: CoverConfig;
  answerKey: boolean;
  topics: string;
}
