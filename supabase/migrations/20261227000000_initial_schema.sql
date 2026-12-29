-- LessonLeaf Book Studio — initial schema (Phase 1)
-- Applied to the live Supabase project (cckotccawfejquchwdbj) on 2026-12-27
-- via the Supabase migration tool; this file keeps the migration in git.
-- Owner-only access is enforced with Row Level Security on every table.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  plan text not null default 'free' check (plan in ('free','pro','team')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  subtitle text check (subtitle is null or char_length(subtitle) <= 300),
  category text not null check (category in ('educational_workbook','childrens_activity','puzzle_book')),
  creation_mode text not null default 'guided' check (creation_mode in ('automatic','guided','manual')),
  status text not null default 'draft' check (status in ('draft','in_progress','ready','archived')),
  age_range text,
  page_count int not null default 20 check (page_count between 1 and 500),
  page_size text not null default 'A4' check (page_size in ('A4','A5','Letter','Square')),
  language text not null default 'en',
  difficulty text check (difficulty in ('easy','medium','hard','mixed')),
  description text,
  cover_config jsonb not null default '{}'::jsonb,
  settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.pages (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.books(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  page_number int not null check (page_number >= 1),
  page_type text not null default 'content',
  title text,
  content jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (book_id, page_number)
);

create index if not exists books_user_updated_idx on public.books(user_id, updated_at desc);
create index if not exists books_user_category_idx on public.books(user_id, category);
create index if not exists pages_book_number_idx on public.pages(book_id, page_number);

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$ begin new.updated_at = now(); return new; end; $$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles for each row execute function public.set_updated_at();
drop trigger if exists books_set_updated_at on public.books;
create trigger books_set_updated_at before update on public.books for each row execute function public.set_updated_at();
drop trigger if exists pages_set_updated_at on public.pages;
create trigger pages_set_updated_at before update on public.pages for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', split_part(coalesce(new.email,''),'@',1)))
  on conflict (id) do nothing;
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- Private storage bucket for book assets/exports (files stored under <user_id>/...)
insert into storage.buckets (id, name, public) values ('book-assets','book-assets', false) on conflict (id) do nothing;

alter table public.profiles enable row level security;
alter table public.books enable row level security;
alter table public.pages enable row level security;

revoke all on public.profiles, public.books, public.pages from anon, public;
grant select, insert, update, delete on public.profiles, public.books, public.pages to authenticated;

create policy "profiles: owner read" on public.profiles for select to authenticated using (auth.uid() = id);
create policy "profiles: owner update" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);
create policy "books: owner select" on public.books for select to authenticated using (auth.uid() = user_id);
create policy "books: owner insert" on public.books for insert to authenticated with check (auth.uid() = user_id);
create policy "books: owner update" on public.books for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "books: owner delete" on public.books for delete to authenticated using (auth.uid() = user_id);
create policy "pages: owner select" on public.pages for select to authenticated using (auth.uid() = user_id);
create policy "pages: owner insert" on public.pages for insert to authenticated with check (auth.uid() = user_id);
create policy "pages: owner update" on public.pages for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "pages: owner delete" on public.pages for delete to authenticated using (auth.uid() = user_id);

create policy "book-assets: owner select" on storage.objects for select to authenticated using (bucket_id = 'book-assets' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "book-assets: owner insert" on storage.objects for insert to authenticated with check (bucket_id = 'book-assets' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "book-assets: owner update" on storage.objects for update to authenticated using (bucket_id = 'book-assets' and (storage.foldername(name))[1] = auth.uid()::text) with check (bucket_id = 'book-assets' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "book-assets: owner delete" on storage.objects for delete to authenticated using (bucket_id = 'book-assets' and (storage.foldername(name))[1] = auth.uid()::text);
