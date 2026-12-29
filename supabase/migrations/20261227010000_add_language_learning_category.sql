-- Phase 1 visual revision: add Language Learning Books category.
-- Structured cover configuration for the future PDF export engine is stored
-- in the existing books.cover_config jsonb column:
-- { templateId, author, publisher, paletteId, showAgeBadge }
alter table public.books drop constraint if exists books_category_check;
alter table public.books add constraint books_category_check check (category in ('educational_workbook','childrens_activity','puzzle_book','language_learning'));
