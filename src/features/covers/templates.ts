import type { BookCategory } from '../books/types';

/**
 * Cover template catalogue.
 *
 * Every template is pure data (palette + motif + layout) interpreted by
 * `BookCoverArt` as original local SVG artwork — no external images, no
 * copyrighted characters or copied designs. The same definition drives the
 * on-screen preview now and the PDF cover page later.
 */

export type CoverMotif =
  | 'hills'
  | 'shapes'
  | 'scholar'
  | 'blocks'
  | 'maze'
  | 'puzzle'
  | 'circuit'
  | 'speech'
  | 'globe'
  | 'rocket'
  | 'paint'
  | 'numbers'
  | 'tiles';

export type CoverLayout = 'classic' | 'bold' | 'playful' | 'split';

export interface CoverPalette {
  id: string;
  name: string;
  /** Main cover background. */
  bg: string;
  /** Secondary background (gradient end / split panel). */
  bg2: string;
  /** Title / body text colour on the cover. */
  ink: string;
  /** Soft text colour (subtitle, author). */
  soft: string;
  /** Primary illustration accent. */
  accent: string;
  /** Secondary illustration accent. */
  accent2: string;
  /** Tertiary illustration accent. */
  accent3: string;
}

export interface CoverTemplate {
  id: string;
  name: string;
  description: string;
  /** Categories this design suits best (shown as "Recommended for"). */
  categories: BookCategory[];
  motif: CoverMotif;
  layout: CoverLayout;
  palette: CoverPalette;
  /** Sample title used in the template gallery. */
  sampleTitle: string;
  sampleSubtitle: string;
}

export const COVER_TEMPLATES: CoverTemplate[] = [
  {
    id: 'storybook-meadow',
    name: 'Storybook Meadow',
    description: 'Sunny hills, balloons and clouds — a gentle illustrated cover for younger children.',
    categories: ['childrens_activity'],
    motif: 'hills',
    layout: 'playful',
    palette: { id: 'meadow', name: 'Meadow', bg: '#7ED6A5', bg2: '#2D9D78', ink: '#14402E', soft: '#2C6B50', accent: '#FF6B57', accent2: '#FFC53D', accent3: '#38BDF8' },
    sampleTitle: 'Colour, Trace & Play',
    sampleSubtitle: 'First words and creative pages',
  },
  {
    id: 'rainbow-shapes',
    name: 'Rainbow Shapes',
    description: 'Confetti geometry — circles, stars and triangles in a joyful modern composition.',
    categories: ['childrens_activity', 'educational_workbook'],
    motif: 'shapes',
    layout: 'playful',
    palette: { id: 'confetti', name: 'Confetti', bg: '#FFF3D6', bg2: '#FFE3B3', ink: '#3B2A12', soft: '#8A6A35', accent: '#FF6B57', accent2: '#7C5CFF', accent3: '#0E9594' },
    sampleTitle: 'Shapes & Colours',
    sampleSubtitle: 'My first activity book',
  },
  {
    id: 'scholar-classic',
    name: 'Scholar Classic',
    description: 'A refined navy-and-gold frame with an open-book emblem — timeless and academic.',
    categories: ['educational_workbook', 'language_learning'],
    motif: 'scholar',
    layout: 'classic',
    palette: { id: 'scholar', name: 'Scholar', bg: '#16233A', bg2: '#22355B', ink: '#F7EFDA', soft: '#C9B88A', accent: '#E9C46A', accent2: '#E9C46A', accent3: '#7FB3D5' },
    sampleTitle: 'English Grammar',
    sampleSubtitle: 'Complete practice workbook',
  },
  {
    id: 'bright-classroom',
    name: 'Bright Classroom',
    description: 'Alphabet blocks and a big pencil — energetic, friendly and classroom-ready.',
    categories: ['educational_workbook', 'childrens_activity'],
    motif: 'blocks',
    layout: 'bold',
    palette: { id: 'classroom', name: 'Classroom', bg: '#FF6B57', bg2: '#E8533F', ink: '#FFFFFF', soft: '#FFE3DC', accent: '#FFC53D', accent2: '#16233A', accent3: '#FFF3D6' },
    sampleTitle: 'Maths Adventures',
    sampleSubtitle: 'Numbers, shapes and times tables',
  },
  {
    id: 'number-lab',
    name: 'Number Lab',
    description: 'A deep-teal maths grid of digits and operators — crisp, technical and modern.',
    categories: ['educational_workbook'],
    motif: 'numbers',
    layout: 'bold',
    palette: { id: 'teallab', name: 'Teal Lab', bg: '#0B3B45', bg2: '#115E6B', ink: '#FFFFFF', soft: '#9AD1D8', accent: '#38BDF8', accent2: '#FFC53D', accent3: '#2EE6A8' },
    sampleTitle: 'Number Lab',
    sampleSubtitle: 'Master maths step by step',
  },
  {
    id: 'little-explorers',
    name: 'Little Explorers',
    description: 'A friendly rocket, planet and stars — built for curious young explorers.',
    categories: ['childrens_activity', 'educational_workbook'],
    motif: 'rocket',
    layout: 'bold',
    palette: { id: 'space', name: 'Space', bg: '#1D1B4B', bg2: '#34308F', ink: '#FFFFFF', soft: '#C7C9F5', accent: '#FF6B57', accent2: '#FFC53D', accent3: '#38BDF8' },
    sampleTitle: 'Blast Off!',
    sampleSubtitle: 'Space, science and discovery',
  },
  {
    id: 'creative-studio',
    name: 'Creative Studio',
    description: 'Paint splashes and colour blobs — an artsy cover for creative activity books.',
    categories: ['childrens_activity'],
    motif: 'paint',
    layout: 'playful',
    palette: { id: 'studio', name: 'Studio', bg: '#FFFFFF', bg2: '#FDF1E7', ink: '#2B2118', soft: '#7A6650', accent: '#FF6B57', accent2: '#7C5CFF', accent3: '#0E9594' },
    sampleTitle: 'Draw, Colour, Create',
    sampleSubtitle: 'Art activities for young artists',
  },
  {
    id: 'puzzle-master',
    name: 'Puzzle Master',
    description: 'Interlocking puzzle pieces on deep purple — a confident, professional puzzle cover.',
    categories: ['puzzle_book'],
    motif: 'puzzle',
    layout: 'split',
    palette: { id: 'master', name: 'Master', bg: '#2A1A5E', bg2: '#43309C', ink: '#FFFFFF', soft: '#CFC6F7', accent: '#FFC53D', accent2: '#FF6B57', accent3: '#38BDF8' },
    sampleTitle: 'Brain Teasers Vol. 1',
    sampleSubtitle: 'Word searches, mazes and logic',
  },
  {
    id: 'brain-quest',
    name: 'Brain Quest',
    description: 'A navy labyrinth with glowing waypoints leading to the exit — sleek and game-like.',
    categories: ['puzzle_book'],
    motif: 'maze',
    layout: 'split',
    palette: { id: 'quest', name: 'Quest', bg: '#122B3A', bg2: '#1B4258', ink: '#FFFFFF', soft: '#A9CFE0', accent: '#2EE6A8', accent2: '#FFC53D', accent3: '#FF6B57' },
    sampleTitle: 'Maze Masters',
    sampleSubtitle: '60 labyrinths to conquer',
  },
  {
    id: 'word-play',
    name: 'Word Play',
    description: 'Crossword letter tiles tumbling across the cover — made for word lovers.',
    categories: ['puzzle_book', 'language_learning'],
    motif: 'tiles',
    layout: 'classic',
    palette: { id: 'wordplay', name: 'Word Play', bg: '#FFF8EA', bg2: '#FCEED3', ink: '#173A2E', soft: '#5C7263', accent: '#0E9594', accent2: '#FF6B57', accent3: '#FFC53D' },
    sampleTitle: 'Word Wizard',
    sampleSubtitle: 'Crosswords & word challenges',
  },
  {
    id: 'english-skills',
    name: 'English Skills',
    description: 'Friendly speech bubbles saying hello in many languages — welcoming and clear.',
    categories: ['language_learning'],
    motif: 'speech',
    layout: 'playful',
    palette: { id: 'sky', name: 'Sky', bg: '#E3F4FD', bg2: '#BFE8FB', ink: '#10394D', soft: '#3D6E87', accent: '#2EA8E0', accent2: '#FF6B57', accent3: '#7C5CFF' },
    sampleTitle: 'English Every Day',
    sampleSubtitle: 'Speak, read and write with confidence',
  },
  {
    id: 'global-explorer',
    name: 'Global Explorer',
    description: 'A storybook globe with a dotted journey path — for language and world learning.',
    categories: ['language_learning', 'educational_workbook'],
    motif: 'globe',
    layout: 'classic',
    palette: { id: 'globe', name: 'Globe', bg: '#0E4D64', bg2: '#12708C', ink: '#FFFFFF', soft: '#BFE3EE', accent: '#FFC53D', accent2: '#FF8A65', accent3: '#2EE6A8' },
    sampleTitle: 'Hello, World!',
    sampleSubtitle: 'Your first language adventure',
  },
];

export function templateById(id: string | undefined): CoverTemplate {
  return COVER_TEMPLATES.find((t) => t.id === id) ?? COVER_TEMPLATES[0]!;
}

export function defaultTemplateForCategory(category: BookCategory): CoverTemplate {
  return COVER_TEMPLATES.find((t) => t.categories.includes(category)) ?? COVER_TEMPLATES[0]!;
}

export function templatesForCategory(category: BookCategory): CoverTemplate[] {
  const recommended = COVER_TEMPLATES.filter((t) => t.categories.includes(category));
  const rest = COVER_TEMPLATES.filter((t) => !t.categories.includes(category));
  return [...recommended, ...rest];
}
