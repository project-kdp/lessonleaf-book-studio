export type BookCategory = 'educational_workbook' | 'childrens_activity' | 'puzzle_book';

export type CreationMode = 'automatic' | 'guided' | 'manual';

export type BookStatus = 'draft' | 'in_progress' | 'ready' | 'archived';

export type PageSize = 'A4' | 'A5' | 'Letter' | 'Square';
export type Difficulty = 'easy' | 'medium' | 'hard' | 'mixed';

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
  /** Cover theme colour (hex) chosen by the user. */
  accent: string;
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
  answerKey: boolean;
  topics: string;
}
