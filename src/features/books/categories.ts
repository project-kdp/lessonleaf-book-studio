import { BookOpen, Languages, Puzzle, Shapes, type LucideIcon } from 'lucide-react';
import type { BookCategory } from './types';

export interface CategoryMeta {
  id: BookCategory;
  name: string;
  tagline: string;
  description: string;
  examples: string[];
  icon: LucideIcon;
  accent: string;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'educational_workbook',
    name: 'Educational Workbook',
    tagline: 'Skills, lessons & practice',
    description:
      'Structured learning pages for school subjects — maths, English, science and more — with exercises that build confidence step by step.',
    examples: ['Maths practice', 'Handwriting', 'Reading comprehension', 'Science units'],
    icon: BookOpen,
    accent: '#0e9594',
  },
  {
    id: 'childrens_activity',
    name: "Children's Activity Book",
    tagline: 'Playful learning for young minds',
    description:
      'Colouring, tracing, matching and creative tasks designed for younger children, with bright themes and gentle guidance.',
    examples: ['Colouring pages', 'Tracing & letters', 'Matching games', 'Dot-to-dot'],
    icon: Shapes,
    accent: '#ff6b57',
  },
  {
    id: 'puzzle_book',
    name: 'Puzzle Book',
    tagline: 'Word, logic & number challenges',
    description:
      'Word searches, crosswords, mazes, Sudoku and logic puzzles graded by difficulty — with an optional answer key at the back.',
    examples: ['Word search', 'Crossword', 'Mazes', 'Sudoku & logic'],
    icon: Puzzle,
    accent: '#7c5cff',
  },
  {
    id: 'language_learning',
    name: 'Language Learning Books',
    tagline: 'English & world languages',
    description:
      'Speaking, reading and writing practice for English learners and world-language students — vocabulary, grammar and everyday conversation built step by step.',
    examples: ['English skills', 'Vocabulary builders', 'Conversation practice', 'Grammar workbooks'],
    icon: Languages,
    accent: '#2ea8e0',
  },
];

export const categoryById = (id: BookCategory): CategoryMeta =>
  CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0]!;

export const PAGE_SIZES = ['A4', 'A5', 'Letter', 'Square'] as const;
export const AGE_RANGES = ['Ages 3–4', 'Ages 5–6', 'Ages 7–8', 'Ages 9–11', 'Ages 12+', 'All ages'] as const;
export const DIFFICULTIES = ['easy', 'medium', 'hard', 'mixed'] as const;
export const COVER_ACCENTS = ['#2d6a4f', '#e07a2f', '#5b5bd6', '#c7436f', '#1f7a8c', '#8a6d1d'] as const;
