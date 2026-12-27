import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Eye,
  Palette,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { useBooks } from '../context/BooksContext';
import {
  AGE_RANGES,
  CATEGORIES,
  DIFFICULTIES,
  PAGE_SIZES,
  categoryById,
} from '../features/books/categories';
import { COVER_TEMPLATES, defaultTemplateForCategory, templateById, templatesForCategory } from '../features/covers/templates';
import type { Book, CreationMode, Difficulty, PageSize } from '../features/books/types';
import BookCover from '../components/BookCover';
import CategoryArt from '../components/CategoryArt';
import { Button, Card, PageHeader } from '../components/ui';

const STEPS = [
  { id: 1, label: 'Creation mode', icon: Sparkles },
  { id: 2, label: 'Category', icon: BookOpen },
  { id: 3, label: 'Configure & cover', icon: Palette },
  { id: 4, label: 'Review', icon: Eye },
] as const;

interface Draft {
  title: string;
  subtitle: string;
  category: Book['category'];
  creationMode: CreationMode;
  ageRange: string;
  pageCount: number;
  pageSize: PageSize;
  language: string;
  difficulty: Difficulty;
  description: string;
  accent: string;
  coverTemplateId: string;
  coverAuthor: string;
  coverPublisher: string;
  showAgeBadge: boolean;
  answerKey: boolean;
  topics: string;
}

export default function CreateBookPage() {
  const navigate = useNavigate();
  const { createBook } = useBooks();
  const [params] = useSearchParams();

  const initialMode: CreationMode = params.get('mode') === 'automatic' ? 'automatic' : 'guided';
  const paramCategory = params.get('category') as Book['category'] | null;
  const initialCategory: Book['category'] = CATEGORIES.some((c) => c.id === paramCategory)
    ? (paramCategory as Book['category'])
    : 'educational_workbook';
  const paramTemplate = params.get('template');
  const initialTemplate = COVER_TEMPLATES.some((t) => t.id === paramTemplate)
    ? (paramTemplate as string)
    : defaultTemplateForCategory(initialCategory).id;

  const [step, setStep] = useState(1);
  const [showRecommendedOnly, setShowRecommendedOnly] = useState(false);
  const [draft, setDraft] = useState<Draft>({
    title: '',
    subtitle: '',
    category: initialCategory,
    creationMode: initialMode,
    ageRange: 'Ages 7–8',
    pageCount: 32,
    pageSize: 'A4',
    language: 'en',
    difficulty: 'easy',
    description: '',
    accent: '#0e9594',
    coverTemplateId: initialTemplate,
    coverAuthor: '',
    coverPublisher: 'LessonLeaf Studio',
    showAgeBadge: true,
    answerKey: true,
    topics: '',
  });
  const [error, setError] = useState('');

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));

  const previewBook: Book = useMemo(
    () => ({
      ...draft,
      accent: templateById(draft.coverTemplateId).palette.accent,
      cover: {
        templateId: draft.coverTemplateId,
        author: draft.coverAuthor,
        publisher: draft.coverPublisher,
        showAgeBadge: draft.showAgeBadge,
      },
      id: 'preview',
      status: 'draft',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }),
    [draft],
  );

  const galleryTemplates = useMemo(() => {
    const all = templatesForCategory(draft.category);
    if (!showRecommendedOnly) return all;
    const rec = all.filter((t) => t.categories.includes(draft.category));
    return rec.length ? rec : all;
  }, [draft.category, showRecommendedOnly]);

  const pickCategory = (id: Book['category']) => {
    setDraft((d) => ({
      ...d,
      category: id,
      accent: categoryById(id).accent,
      // Adopt the category'sdefault cover unless the user arrived with a chosen template
      coverTemplateId: paramTemplate ? d.coverTemplateId : defaultTemplateForCategory(id).id,
    }));
  };

  const next = () => {
    setError('');
    if (step === 3 && !draft.title.trim()) {
      setError('Give your book a title to continue — it appears on the cover instantly.');
      return;
    }
    setStep((s) => Math.min(4, s + 1));
  };
  const back = () => {
    setError('');
    setStep((s) => Math.max(1, s - 1));
  };

  const create = () => {
    if (!draft.title.trim()) {
      setStep(3);
      setError('Give your book a title to continue.');
      return;
    }
    const book = createBook({
      title: draft.title.trim(),
      subtitle: draft.subtitle,
      category: draft.category,
      creationMode: draft.creationMode,
      ageRange: draft.ageRange,
      pageCount: draft.pageCount,
      pageSize: draft.pageSize,
      language: draft.language,
      difficulty: draft.difficulty,
      description: draft.description,
      accent: templateById(draft.coverTemplateId).palette.accent,
      answerKey: draft.answerKey,
      topics: draft.topics,
      cover: {
        templateId: draft.coverTemplateId,
        author: draft.coverAuthor,
        publisher: draft.coverPublisher,
        showAgeBadge: draft.showAgeBadge,
      },
    });
    navigate(`/books/${book.id}?created=1`);
  };

  return (
    <>
      <PageHeader
        title="Create New Book"
        subtitle="Choose how to build, pick a category, design the cover, then review — your book appears live as you type."
      />

      <ol className="stepper">
        {STEPS.map(({ id, label, icon: Icon }) => (
          <li key={id} className={`step ${step >= id ? 'step-active' : ''} ${step > id ? 'step-done' : ''}`}>
            <button onClick={() => id < step && setStep(id)} aria-current={step === id ? 'step' : undefined}>
              <span className="step-badge">{step > id ? <Check size={16} /> : <Icon size={16} />}</span>
              <span>{label}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className="wizard-progress" role="progressbar" aria-valuenow={step * 25} aria-valuemin={0} aria-valuemax={100} aria-label={`Step ${step} of 4`}>
        <div className="wizard-progress-fill" style={{ width: `${step * 25}%` }} />
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {step === 1 && (
        <section>
          <div className="mode-cards">
            <button
              className={`mode-card mode-auto-card ${draft.creationMode === 'automatic' ? 'mode-selected' : ''}`}
              onClick={() => set('creationMode', 'automatic')}
              aria-pressed={draft.creationMode === 'automatic'}
            >
              {draft.creationMode === 'automatic' && (
                <span className="mode-check"><Check size={16} /></span>
              )}
              <span className="mode-icon mode-auto"><Wand2 size={26} /></span>
              <h3>Automatic Creation</h3>
              <p>
                Tell the studio the subject, age and length — it drafts titles, structure and pages for you to
                review and refine.
              </p>
              <ul>
                <li>Fastest route to a first draft</li>
                <li>Smart defaults for every setting</li>
                <li>Edit anything afterwards</li>
                <li>Automatic creation is coming soon — for now this creates your book ready to build</li>
              </ul>
              <span className="badge badge-phase">Automatic creation · Coming soon</span>
            </button>

            <button
              className={`mode-card mode-guided-card ${draft.creationMode === 'guided' ? 'mode-selected' : ''}`}
              onClick={() => set('creationMode', 'guided')}
              aria-pressed={draft.creationMode === 'guided'}
            >
              {draft.creationMode === 'guided' && (
                <span className="mode-check"><Check size={16} /></span>
              )}
              <span className="mode-icon mode-guided"><CheckCircle2 size={26} /></span>
              <h3>Guided Creation</h3>
              <p>
                A calm step-by-step wizard. You stay in control of the category, topics, cover and layout at every
                stage.
              </p>
              <ul>
                <li>Full control, page by page</li>
                <li>Best for precise classroom material</li>
                <li>Guidance whenever you need it</li>
              </ul>
              <span className="badge badge-ready">Guided book setup available now</span>
            </button>
          </div>
        </section>
      )}

      {step === 2 && (
        <section className="category-cards">
          {CATEGORIES.map((c) => {
            const selected = draft.category === c.id;
            return (
              <button
                key={c.id}
                className={`category-card cat-pick ${selected ? 'cat-pick-selected' : ''}`}
                onClick={() => pickCategory(c.id)}
                aria-pressed={selected}
              >
                <div className="category-card-art">
                  <CategoryArt category={c.id} />
                </div>
                <div className="category-card-body">
                  <h3>{c.name}</h3>
                  <p className="tagline" style={{ color: c.accent }}>{c.tagline}</p>
                  <p>{c.description}</p>
                  <div className="tag-row">
                    {c.examples.map((ex) => (
                      <span key={ex} className="tag">{ex}</span>
                    ))}
                  </div>
                  {selected && (
                    <span className="badge badge-ready" style={{ alignSelf: 'flex-start', marginTop: 6 }}>
                      <Check size={12} /> Selected
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </section>
      )}

      {step === 3 && (
        <section className="grid-config">
          <div className="stack">
            <Card>
              <h2 className="card-title">Book details</h2>
              <div className="form-grid">
                <label className="field field-full">
                  <span>Book title *</span>
                  <input
                    value={draft.title}
                    onChange={(e) => set('title', e.target.value)}
                    placeholder="e.g. Maths Adventures"
                    maxLength={200}
                  />
                </label>
                <label className="field field-full">
                  <span>Subtitle</span>
                  <input
                    value={draft.subtitle}
                    onChange={(e) => set('subtitle', e.target.value)}
                    placeholder="e.g. Numbers, shapes and times tables"
                    maxLength={300}
                  />
                </label>
                <label className="field">
                  <span>Age range</span>
                  <select value={draft.ageRange} onChange={(e) => set('ageRange', e.target.value)}>
                    {AGE_RANGES.map((a) => (
                      <option key={a}>{a}</option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  <span>Page size</span>
                  <select value={draft.pageSize} onChange={(e) => set('pageSize', e.target.value as PageSize)}>
                    {PAGE_SIZES.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  <span>Difficulty</span>
                  <select value={draft.difficulty} onChange={(e) => set('difficulty', e.target.value as Difficulty)}>
                    {DIFFICULTIES.map((d) => (
                      <option key={d} value={d}>
                        {d[0]!.toUpperCase() + d.slice(1)}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  <span>Language</span>
                  <select value={draft.language} onChange={(e) => set('language', e.target.value)}>
                    <option value="en">English</option>
                    <option value="fr">Français</option>
                    <option value="es">Español</option>
                  </select>
                </label>
                <label className="field field-full">
                  <span>Pages: {draft.pageCount}</span>
                  <input
                    type="range"
                    min={8}
                    max={200}
                    step={4}
                    value={draft.pageCount}
                    onChange={(e) => set('pageCount', Number(e.target.value))}
                  />
                  <span className="range-hint">8 – 200 pages</span>
                </label>
                <label className="field field-full">
                  <span>Topics & keywords</span>
                  <input
                    value={draft.topics}
                    onChange={(e) => set('topics', e.target.value)}
                    placeholder="e.g. addition, shapes, times tables"
                  />
                  <small className="field-hint">Comma-separated — these guide automatic creation when it launches.</small>
                </label>
                <label className="field field-full">
                  <span>Description</span>
                  <textarea
                    rows={3}
                    value={draft.description}
                    onChange={(e) => set('description', e.target.value)}
                    placeholder="What is this book about? Who is it for?"
                  />
                </label>
                <label className="field checkbox-field">
                  <span>Answer key</span>
                  <span className="checkbox-row">
                    <input
                      type="checkbox"
                      checked={draft.answerKey}
                      onChange={(e) => set('answerKey', e.target.checked)}
                    />
                    Include an answer-key section
                  </span>
                </label>
                <label className="field checkbox-field">
                  <span>Age badge on cover</span>
                  <span className="checkbox-row">
                    <input
                      type="checkbox"
                      checked={draft.showAgeBadge}
                      onChange={(e) => set('showAgeBadge', e.target.checked)}
                    />
                    Show audience badge
                  </span>
                </label>
              </div>
            </Card>

            <Card>
              <div className="cover-picker-head">
                <h2 className="card-title" style={{ marginBottom: 0 }}>
                  <Palette size={20} /> Choose your cover design
                </h2>
                <label className="mini-toggle">
                  <input
                    type="checkbox"
                    checked={showRecommendedOnly}
                    onChange={(e) => setShowRecommendedOnly(e.target.checked)}
                  />
                  Recommended for {categoryById(draft.category).name.replace(' Books', '')}
                </label>
              </div>
              <p className="muted" style={{ fontSize: 13.5, margin: '10px 0 16px', lineHeight: 1.55 }}>
                Every template is original artwork rendered live with your title. The chosen design is saved with
                your book so that, when print-ready PDF export launches, it prints the same cover.
              </p>
              <div className="template-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))' }}>
                {galleryTemplates.map((t) => {
                  const selected = draft.coverTemplateId === t.id;
                  const mini: Book = {
                    ...previewBook,
                    cover: { ...previewBook.cover, templateId: t.id },
                  };
                  return (
                    <button
                      key={t.id}
                      type="button"
                      className={`template-card card ${selected ? 'template-card-selected' : ''}`}
                      style={{ padding: 0, textAlign: 'left', font: 'inherit' }}
                      onClick={() => set('coverTemplateId', t.id)}
                      aria-pressed={selected}
                    >
                      <div className="template-card-cover" style={{ padding: '12px 12px 0' }}>
                        <BookCover book={mini} />
                      </div>
                      <div className="template-card-body">
                        <strong style={{ fontSize: 14, color: 'var(--navy)' }}>{t.name}</strong>
                        {t.categories.includes(draft.category) && (
                          <span className="template-rec" style={{ color: 'var(--teal-dark)' }}>Recommended</span>
                        )}
                        {selected && (
                          <span className="badge badge-ready" style={{ alignSelf: 'flex-start' }}>
                            <Check size={12} /> Selected
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </Card>
          </div>

          <div className="stack sticky-preview">
            <Card>
              <h2 className="card-title">Live cover preview</h2>
              <BookCover book={previewBook} large />
              <p className="field-hint" style={{ marginTop: 12, textAlign: 'center' }}>
                {templateById(draft.coverTemplateId).name} · {templateById(draft.coverTemplateId).palette.name} palette
              </p>
            </Card>
            <Card>
              <h2 className="card-title">Cover text</h2>
              <div className="form-grid">
                <label className="field">
                  <span>Author name</span>
                  <input
                    value={draft.coverAuthor}
                    onChange={(e) => set('coverAuthor', e.target.value)}
                    placeholder="e.g. Sarah Mitchell"
                    maxLength={60}
                  />
                </label>
                <label className="field">
                  <span>Publisher</span>
                  <input
                    value={draft.coverPublisher}
                    onChange={(e) => set('coverPublisher', e.target.value)}
                    placeholder="LessonLeaf Studio"
                    maxLength={60}
                  />
                </label>
              </div>
            </Card>
            <Card className="hint-card">
              <h3>{draft.creationMode === 'automatic' ? 'Automatic mode' : 'Guided mode'}</h3>
              <p>
                {draft.creationMode === 'automatic'
                  ? 'Your book will be created as a draft now, ready for you to build. Automatic page creation is coming soon — when it launches, it will use your topics and settings, and you will always review the results first.'
                  : 'Your book will be created as a draft now — open it in the page editor to build your pages one by one.'}
              </p>
            </Card>
          </div>
        </section>
      )}

      {step === 4 && (
        <section className="grid-config">
          <Card>
            <h2 className="card-title">Review your book</h2>
            <dl className="review-list">
              <div>
                <dt>Title</dt>
                <dd>{draft.title || '—'}</dd>
              </div>
              <div>
                <dt>Subtitle</dt>
                <dd>{draft.subtitle || '—'}</dd>
              </div>
              <div>
                <dt>Creation mode</dt>
                <dd>{draft.creationMode === 'automatic' ? 'Automatic' : 'Guided'}</dd>
              </div>
              <div>
                <dt>Category</dt>
                <dd>{categoryById(draft.category).name}</dd>
              </div>
              <div>
                <dt>Cover design</dt>
                <dd>{templateById(draft.coverTemplateId).name}</dd>
              </div>
              <div>
                <dt>Author / Publisher</dt>
                <dd>{draft.coverAuthor || '—'} · {draft.coverPublisher || '—'}</dd>
              </div>
              <div>
                <dt>Audience</dt>
                <dd>{draft.ageRange}</dd>
              </div>
              <div>
                <dt>Length & size</dt>
                <dd>
                  Target: {draft.pageCount} pages · {draft.pageSize}
                </dd>
              </div>
              <div>
                <dt>Difficulty</dt>
                <dd>{draft.difficulty}</dd>
              </div>
              <div>
                <dt>Topics</dt>
                <dd>{draft.topics || '—'}</dd>
              </div>
              <div>
                <dt>Answer key</dt>
                <dd>{draft.answerKey ? 'Included' : 'Not included'}</dd>
              </div>
            </dl>
            <div className="alert alert-info">
              {draft.creationMode === 'automatic'
                ? 'Automatic Creation creates this book as a draft now, ready for you to build. Automatic page creation is coming soon and will always be reviewed by you before use.'
                : 'Guided Creation will create this book as a draft, ready to open and build page by page.'}
            </div>
          </Card>
          <Card>
            <h2 className="card-title">Your cover</h2>
            <BookCover book={previewBook} large />
          </Card>
        </section>
      )}

      <div className="wizard-actions">
        <Button variant="secondary" onClick={back} disabled={step === 1}>
          <ArrowLeft size={16} /> Back
        </Button>
        {step < 4 ? (
          <Button onClick={next}>
            Continue <ArrowRight size={16} />
          </Button>
        ) : (
          <Button onClick={create}>
            <Check size={16} /> Create book
          </Button>
        )}
      </div>
    </>
  );
}
