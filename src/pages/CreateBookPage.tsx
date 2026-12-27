import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Eye,
  SlidersHorizontal,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { useBooks } from '../context/BooksContext';
import {
  AGE_RANGES,
  CATEGORIES,
  COVER_ACCENTS,
  DIFFICULTIES,
  PAGE_SIZES,
  categoryById,
} from '../features/books/categories';
import type { Book, CreationMode, Difficulty, PageSize } from '../features/books/types';
import BookCover from '../components/BookCover';
import { Button, Card, PageHeader } from '../components/ui';

const STEPS = [
  { id: 1, label: 'Creation mode', icon: Sparkles },
  { id: 2, label: 'Category', icon: BookOpen },
  { id: 3, label: 'Configure', icon: SlidersHorizontal },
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
  answerKey: boolean;
  topics: string;
}

export default function CreateBookPage() {
  const navigate = useNavigate();
  const { createBook } = useBooks();
  const [params] = useSearchParams();

  const initialMode: CreationMode = params.get('mode') === 'automatic' ? 'automatic' : 'guided';
  const initialCategory = (params.get('category') as Book['category']) || 'educational_workbook';

  const [step, setStep] = useState(1);
  const [draft, setDraft] = useState<Draft>({
    title: '',
    subtitle: '',
    category: CATEGORIES.some((c) => c.id === initialCategory) ? initialCategory : 'educational_workbook',
    creationMode: initialMode,
    ageRange: 'Ages 7–8',
    pageCount: 32,
    pageSize: 'A4',
    language: 'en',
    difficulty: 'easy',
    description: '',
    accent: categoryById(initialCategory).accent,
    answerKey: true,
    topics: '',
  });
  const [error, setError] = useState('');

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));

  const previewBook: Book = useMemo(
    () => ({
      ...draft,
      id: 'preview',
      status: 'draft',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }),
    [draft],
  );

  const next = () => {
    setError('');
    if (step === 3 && !draft.title.trim()) {
      setError('Give your book a title to continue.');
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
    const book = createBook({ ...draft, title: draft.title.trim() });
    navigate(`/books/${book.id}?created=1`);
  };

  return (
    <>
      <PageHeader
        title="Create New Book"
        subtitle="Choose how you want to build, pick a category, then configure your book."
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

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {step === 1 && (
        <section>
          <div className="choice-grid">
            <button
              className={`choice-card ${draft.creationMode === 'automatic' ? 'choice-selected' : ''}`}
              onClick={() => set('creationMode', 'automatic')}
              aria-pressed={draft.creationMode === 'automatic'}
            >
              <span className="mode-icon mode-auto">
                <Wand2 size={24} />
              </span>
              <h3>Automatic Creation</h3>
              <p>
                Tell the studio the subject, age and length — it drafts titles, structure and pages for you to
                review and refine.
              </p>
              <ul>
                <li>Fastest route to a first draft</li>
                <li>Smart defaults for every setting</li>
                <li>Edit anything afterwards</li>
              </ul>
              <span className="badge badge-phase">Generation engine arrives in Phase 2</span>
            </button>

            <button
              className={`choice-card ${draft.creationMode === 'guided' ? 'choice-selected' : ''}`}
              onClick={() => set('creationMode', 'guided')}
              aria-pressed={draft.creationMode === 'guided'}
            >
              <span className="mode-icon mode-guided">
                <CheckCircle2 size={24} />
              </span>
              <h3>Guided Creation</h3>
              <p>
                A calm step-by-step wizard. You stay in control of the category, topics, difficulty and layout at
                every stage.
              </p>
              <ul>
                <li>Full control, page by page</li>
                <li>Best for precise classroom material</li>
                <li>Guidance whenever you need it</li>
              </ul>
              <span className="badge badge-ready">Available now</span>
            </button>
          </div>
        </section>
      )}

      {step === 2 && (
        <section className="choice-grid choice-grid-3">
          {CATEGORIES.map((c) => {
            const Icon = c.icon;
            const selected = draft.category === c.id;
            return (
              <button
                key={c.id}
                className={`choice-card ${selected ? 'choice-selected' : ''}`}
                onClick={() => {
                  setDraft((d) => ({ ...d, category: c.id, accent: c.accent }));
                }}
                aria-pressed={selected}
              >
                <span className="category-card-icon" style={{ background: `${c.accent}1a`, color: c.accent }}>
                  <Icon size={26} />
                </span>
                <h3>{c.name}</h3>
                <p className="choice-tagline">{c.tagline}</p>
                <p>{c.description}</p>
                <div className="tag-row">
                  {c.examples.map((ex) => (
                    <span key={ex} className="tag">
                      {ex}
                    </span>
                  ))}
                </div>
              </button>
            );
          })}
        </section>
      )}

      {step === 3 && (
        <section className="grid-config">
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
                <small className="field-hint">Comma-separated — used by the creation engine in Phase 2.</small>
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
              <div className="field">
                <span>Cover colour</span>
                <div className="swatch-row">
                  {COVER_ACCENTS.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      className={`swatch ${draft.accent === hex ? 'swatch-selected' : ''}`}
                      style={{ background: hex }}
                      onClick={() => set('accent', hex)}
                      aria-label={`Cover colour ${hex}`}
                      aria-pressed={draft.accent === hex}
                    />
                  ))}
                </div>
              </div>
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
            </div>
          </Card>

          <div className="stack">
            <Card>
              <h2 className="card-title">Live cover preview</h2>
              <BookCover book={previewBook} large />
            </Card>
            <Card className="hint-card">
              <h3>
                {draft.creationMode === 'automatic' ? 'Automatic mode' : 'Guided mode'}
              </h3>
              <p>
                {draft.creationMode === 'automatic'
                  ? 'Your book will be created as a draft now. The automatic generation engine (Phase 2) will fill its pages from your topics and settings — you will approve major decisions before anything is generated at scale.'
                  : 'Your book will be created as a draft now, ready for you to build page by page in the editor (Phase 2+).'}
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
                <dt>Audience</dt>
                <dd>{draft.ageRange}</dd>
              </div>
              <div>
                <dt>Length & size</dt>
                <dd>
                  {draft.pageCount} pages · {draft.pageSize}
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
                ? 'Automatic Creation will create this book as a draft in Phase 1. The generation engine arrives in Phase 2 — no AI generation runs yet, and none will run without agreed limits.'
                : 'Guided Creation will create this book as a draft, ready to open and build page by page.'}
            </div>
          </Card>
          <Card>
            <h2 className="card-title">Cover preview</h2>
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
