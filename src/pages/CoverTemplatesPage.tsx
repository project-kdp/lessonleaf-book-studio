import { useMemo, useState } from 'react';
import { Check, Palette, Sparkles } from 'lucide-react';
import { COVER_TEMPLATES } from '../features/covers/templates';
import { CATEGORIES } from '../features/books/categories';
import type { Book, BookCategory } from '../features/books/types';
import BookCover from '../components/BookCover';
import { ButtonLink, Card, PageHeader } from '../components/ui';

function sampleBook(templateId: string): Book {
  const t = COVER_TEMPLATES.find((x) => x.id === templateId) ?? COVER_TEMPLATES[0]!;
  return {
    id: `gallery-${templateId}`,
    title: t.sampleTitle,
    subtitle: t.sampleSubtitle,
    category: t.categories[0]!,
    creationMode: 'guided',
    status: 'draft',
    ageRange: 'Ages 7–8',
    pageCount: 32,
    pageSize: 'A4',
    language: 'en',
    difficulty: 'easy',
    description: '',
    accent: t.palette.accent,
    cover: { templateId, author: 'Your Name', publisher: 'LessonLeaf Studio', showAgeBadge: true },
    answerKey: false,
    topics: '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export default function CoverTemplatesPage() {
  const [filter, setFilter] = useState<'all' | BookCategory>('all');
  const templates = useMemo(
    () => (filter === 'all' ? COVER_TEMPLATES : COVER_TEMPLATES.filter((t) => t.categories.includes(filter))),
    [filter],
  );
  const catName = (id: BookCategory) => CATEGORIES.find((c) => c.id === id)?.name ?? id;

  return (
    <>
      <PageHeader
        title="Cover Templates"
        subtitle="Twelve original illustrated designs. Pick one and the creation wizard opens with it ready — your title, author and audience are woven into the same structured design that will feed the future PDF exporter."
        actions={
          <ButtonLink to="/books/new">
            <Sparkles size={16} /> Create with a cover
          </ButtonLink>
        }
      />

      <div className="filter-group" style={{ marginBottom: 20 }} aria-label="Filter templates by category">
        <button className={`chip ${filter === 'all' ? 'chip-active' : ''}`} onClick={() => setFilter('all')}>
          All templates
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            className={`chip ${filter === c.id ? 'chip-active' : ''}`}
            onClick={() => setFilter(c.id as BookCategory)}
          >
            {c.name}
          </button>
        ))}
      </div>

      <section className="template-grid">
        {templates.map((t) => {
          const recommended = filter !== 'all' && t.categories.includes(filter);
          return (
            <Card key={t.id} className="template-card">
              <div className="template-card-cover">
                <BookCover book={sampleBook(t.id)} large />
              </div>
              <div className="template-card-body">
                <div className="book-card-top">
                  <h3>{t.name}</h3>
                  {recommended && (
                    <span className="badge badge-ready">
                      <Check size={12} /> Recommended
                    </span>
                  )}
                </div>
                <p>{t.description}</p>
                <p className="template-rec" style={{ color: t.palette.accent }}>
                  For {t.categories.map(catName).join(' · ')}
                </p>
                <div className="palette-dots" aria-label={`Palette ${t.palette.name}`}>
                  {[t.palette.bg, t.palette.bg2, t.palette.accent, t.palette.accent2, t.palette.accent3].map((c) => (
                    <span key={c} className="palette-dot" style={{ background: c }} title={c} />
                  ))}
                  <span className="muted" style={{ fontSize: 12, marginLeft: 6, alignSelf: 'center' }}>
                    {t.palette.name}
                  </span>
                </div>
                <div style={{ marginTop: 12 }}>
                  <ButtonLink to={`/books/new?template=${t.id}&category=${t.categories[0]}`} variant="secondary">
                    <Palette size={15} /> Use this template
                  </ButtonLink>
                </div>
              </div>
            </Card>
          );
        })}
      </section>
    </>
  );
}
