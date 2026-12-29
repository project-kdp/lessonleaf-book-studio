# LessonLeaf — Cover Design System

A reusable, original-artwork cover system. Every book cover is rendered live from structured data — the same data that will feed the future PDF export engine, so preview and exported cover stay consistent.

## How it works

- **`src/features/covers/templates.ts`** — the catalogue: 12 templates, each pure data (`id`, palettes, motif, layout, recommended categories).
- **`src/components/covers/BookCoverArt.tsx`** — renders a template + book data as original local SVG (viewBox 300×400 portrait): gradient background, motif illustration, wrapped title/subtitle typography, age badge, author/publisher footer label, spine shading. No external images, no copyrighted characters or copied designs.
- **`Book.cover`** (`CoverConfig` in `src/features/books/types.ts`) — `{ templateId, author, publisher, paletteId?, showAgeBadge }`, stored locally now and mapped to the `books.cover_config` jsonb column in Supabase.
- **Backwards compatibility:** books saved before this system (no `cover` field) are normalised on read with a category-appropriate default template — existing projects keep working with no data loss.

## The 12 templates

| Template | Motif | Best for |
|---|---|---|
| Storybook Meadow | Hills, balloons, sun | Children's Activity |
| Rainbow Shapes | Confetti geometry, stars | Children's Activity, Educational |
| Scholar Classic | Navy/gold frame, open book, laurel | Educational, Language |
| Bright Classroom | Alphabet blocks, pencil | Educational, Children's Activity |
| Number Lab | Maths digit grid, teal | Educational |
| Little Explorers | Rocket, planet, stars | Children's Activity, Educational |
| Creative Studio | Paint splashes, brush | Children's Activity |
| Puzzle Master | Puzzle pieces on purple | Puzzle Books |
| Brain Quest | Maze labyrinth | Puzzle Books |
| Word Play | Crossword letter tiles | Puzzle, Language |
| English Skills | Speech bubbles (Hello/Hola/Bonjour…) | Language Learning |
| Global Explorer | Globe with dotted journey path | Language, Educational |

Each template carries its own palette (background, ink, accents), so choosing a cover changes the whole look. Covers support **title, subtitle, author, publisher, target-age badge, colour palette and illustration motif**.

## PDF compatibility (future)

The preview SVG and the planned PDF export share one source of truth: `CoverConfig` + template definitions. When export lands (Phase 4), the same template/palette/typography settings render the printed cover page — no redesign needed.

## Screenshots (docs/screenshots/)

- `01-dashboard.png` — redesigned dashboard (welcome hero, stats, categories, recent covers, quick access)
- `02-my-books.png` — visual library, grid view
- `03-cover-templates.png` — all 12 cover templates
- `04-wizard-mode.png` — creation wizard, Automatic vs Guided
- `05-wizard-configure-cover.png` — configure step with live cover preview + template picker
- `06-dashboard-mobile.png` · `07-my-books-mobile.png` · `08-cover-templates-mobile.png` — responsive mobile views (390px, no horizontal overflow)
- `09-wizard-mobile.png` · `10-wizard-configure-mobile.png` — creation wizard on mobile
- `11-settings-desktop.png` · `13-settings-mobile.png` — customer Settings (Account, Appearance, Storage, Backup, Help)
- `12-dashboard-greeting-desktop.png` — dashboard with a saved customer name
