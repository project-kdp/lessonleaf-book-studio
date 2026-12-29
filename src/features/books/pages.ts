import type { Book, BookCategory } from './types';

/**
 * Editable page model for the book editor.
 *
 * A page is structured content (blocks + layout) rather than free-form
 * HTML, so it can be rendered identically in the editor, the book preview,
 * and later the PDF exporter. Pages persist to `pages.content` jsonb in
 * Supabase (per signed-in user) and to local storage on this device.
 */

export type PageBlockType = 'heading' | 'text' | 'lines' | 'checklist';
export type PageLayout = 'classic' | 'two-column' | 'activity';

export interface PageBlock {
  id: string;
  type: PageBlockType;
  text: string;
  /** For checklist blocks. */
  items?: string[];
  /** For lines blocks: how many writing lines to show. */
  lines?: number;
}

export interface BookPage {
  id: string;
  pageType: 'cover' | 'content';
  title: string;
  layout: PageLayout;
  blocks: PageBlock[];
}

const uid = () => crypto.randomUUID();

const SECTION_TITLES: Record<BookCategory, string[]> = {
  educational_workbook: ['Warm-up', 'Let’s learn', 'Practice time', 'Challenge', 'Review'],
  childrens_activity: ['Colour & create', 'Trace & write', 'Match & play', 'Draw your idea', 'Finish & shine'],
  puzzle_book: ['Word hunt', 'Maze time', 'Number puzzle', 'Brain teaser', 'Super challenge'],
  language_learning: ['New words', 'Listen & repeat', 'Say it together', 'Write it', 'Review'],
};

const PROMPTS: Record<BookCategory, string[]> = {
  educational_workbook: [
    'Read the examples carefully, then try each question yourself. Show your working neatly.',
    'Complete each exercise in pencil. Take your time — neat, careful work helps you learn.',
  ],
  childrens_activity: [
    'Use your brightest colours. There are no wrong answers — have fun and be proud of your work!',
    'Trace over the dotted lines first, then try writing on your own.',
  ],
  puzzle_book: [
    'Find every hidden answer. Circle each one you find — good luck, detective!',
    'Work through the maze from START to FINISH. Follow the path with your pencil.',
  ],
  language_learning: [
    'Listen, repeat out loud, then say the words to a partner. Practising speaking helps them stick.',
    'Read each sentence, then write your own version in the lines below.',
  ],
};

/** Starter pages for a new book: a cover page plus target pages of scaffolded content. */
export function starterPages(book: Book, totalPages: number): BookPage[] {
  const pages: BookPage[] = [
    {
      id: uid(),
      pageType: 'cover',
      title: book.title || 'Untitled Book',
      layout: 'classic',
      blocks: [
        { id: uid(), type: 'heading', text: book.title || 'Untitled Book' },
        ...(book.subtitle ? [{ id: uid(), type: 'text' as const, text: book.subtitle }] : []),
      ],
    },
  ];
  const sections = SECTION_TITLES[book.category];
  const prompts = PROMPTS[book.category];
  const count = Math.max(1, totalPages - 1);
  for (let i = 0; i < count; i++) {
    const section = sections[i % sections.length]!;
    const topics = book.topics.split(',').map((t) => t.trim()).filter(Boolean);
    const topic = topics[i % Math.max(1, topics.length)];
    const layout: PageLayout =
      book.category === 'childrens_activity' ? 'activity' : i % 3 === 2 ? 'two-column' : 'classic';
    pages.push({
      id: uid(),
      pageType: 'content',
      title: `${section}${topic ? ` — ${topic}` : ''}`,
      layout,
      blocks: [
        { id: uid(), type: 'heading', text: `${section}${topic ? `: ${topic}` : ''}` },
        { id: uid(), type: 'text', text: prompts[i % prompts.length]! },
        book.category === 'puzzle_book'
          ? { id: uid(), type: 'checklist', text: 'Tick each puzzle as you finish it:', items: ['Puzzle 1', 'Puzzle 2', 'Puzzle 3'] }
          : { id: uid(), type: 'lines', text: 'Write your answers here:', lines: 5 },
      ],
    });
  }
  return pages;
}

/* ── Local persistence (this device) ─────────────────────── */

const pagesKey = (bookId: string) => `lessonleaf.pages.${bookId}`;

export function loadLocalPages(bookId: string): BookPage[] | null {
  try {
    const raw = localStorage.getItem(pagesKey(bookId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as BookPage[];
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function saveLocalPages(bookId: string, pages: BookPage[]): void {
  try {
    localStorage.setItem(pagesKey(bookId), JSON.stringify(pages));
  } catch {
    /* storage unavailable — editor keeps working in memory */
  }
}

/* ── Cloud persistence (signed-in users) ─────────────────── */

export interface PageRow {
  id: string;
  book_id: string;
  user_id: string;
  page_number: number;
  page_type: string;
  title: string | null;
  content: { pageType?: string; layout?: PageLayout; blocks?: PageBlock[] } | null;
}

/** Serialise editor pages to `pages` table rows (content jsonb holds the structured page). */
export function pagesToRows(pages: BookPage[], bookId: string, userId: string) {
  return pages.map((p, i) => ({
    id: p.id.length === 36 ? p.id : undefined,
    book_id: bookId,
    user_id: userId,
    page_number: i + 1,
    page_type: p.pageType,
    title: p.title,
    content: { pageType: p.pageType, layout: p.layout, blocks: p.blocks },
  }));
}

export function rowToPage(row: PageRow): BookPage {
  return {
    id: row.id,
    pageType: row.content?.pageType === 'cover' ? 'cover' : 'content',
    title: row.title ?? '',
    layout: (['classic', 'two-column', 'activity'].includes(row.content?.layout ?? '')
      ? row.content!.layout
      : 'classic') as PageLayout,
    blocks: row.content?.blocks ?? [],
  };
}
