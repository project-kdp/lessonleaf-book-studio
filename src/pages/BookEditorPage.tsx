import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Copy,
  Eye,
  ListPlus,
  Plus,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import { useBooks } from '../context/BooksContext';
import { useAuth } from '../context/AuthContext';
import { getSupabase } from '../lib/supabase';
import {
  loadLocalPages,
  rowToPage,
  saveLocalPages,
  starterPages,
  pagesToRows,
  type BookPage,
  type PageBlock,
  type PageBlockType,
  type PageLayout,
} from '../features/books/pages';
import { categoryById } from '../features/books/categories';
import BookCover from '../components/BookCover';
import { Button, ButtonLink, Card } from '../components/ui';

type SaveState = 'saved' | 'dirty' | 'saving' | 'error';

const uid = () => crypto.randomUUID();

function emptyBlock(type: PageBlockType): PageBlock {
  switch (type) {
    case 'heading':
      return { id: uid(), type, text: 'New heading' };
    case 'text':
      return { id: uid(), type, text: 'Write your text here…' };
    case 'lines':
      return { id: uid(), type, text: 'Write your answers here:', lines: 4 };
    case 'checklist':
      return { id: uid(), type, text: 'Tick each one as you finish:', items: ['First task', 'Second task'] };
  }
}

export default function BookEditorPage() {
  const { id } = useParams();
  const { books, updateBook } = useBooks();
  const { user } = useAuth();
  const book = books.find((b) => b.id === id);

  const [pages, setPages] = useState<BookPage[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [current, setCurrent] = useState(0);
  const [saveState, setSaveState] = useState<SaveState>('saved');
  const [saveMsg, setSaveMsg] = useState('');
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewIndex, setPreviewIndex] = useState(0);

  // Book metadata being edited alongside pages
  const [metaTitle, setMetaTitle] = useState('');
  const [metaSubtitle, setMetaSubtitle] = useState('');
  const [metaAuthor, setMetaAuthor] = useState('');
  const [metaPublisher, setMetaPublisher] = useState('LessonLeaf Studio');
  const metaDirty = useRef(false);

  useEffect(() => {
    if (!book || metaDirty.current) return;
    setMetaTitle(book.title);
    setMetaSubtitle(book.subtitle);
    setMetaAuthor(book.cover.author ?? '');
    setMetaPublisher(book.cover.publisher ?? 'LessonLeaf Studio');
  }, [book]);

  // Load pages: cloud (signed in) → this device → starter pages.
  useEffect(() => {
    if (!book || loaded) return;
    let cancelled = false;
    (async () => {
      const supabase = getSupabase();
      let initial: BookPage[] | null = null;
      if (supabase && user) {
        const { data, error } = await supabase
          .from('pages')
          .select('*')
          .eq('book_id', book.id)
          .order('page_number', { ascending: true });
        if (!error && data && data.length > 0) {
          initial = data.map((r) => rowToPage(r as never));
        }
      }
      if (!initial) initial = loadLocalPages(book.id);
      if (!initial || initial.length === 0) {
        initial = starterPages(book, Math.max(book.pageCount, 1));
      }
      if (cancelled) return;
      setPages(initial);
      setCurrent(0);
      setLoaded(true);
      setSaveState('saved');
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [book?.id, loaded]);

  const previewBook = useMemo(() => {
    if (!book) return null;
    return {
      ...book,
      title: metaTitle || book.title,
      subtitle: metaSubtitle,
      cover: { ...book.cover, author: metaAuthor, publisher: metaPublisher },
    };
  }, [book, metaTitle, metaSubtitle, metaAuthor, metaPublisher]);

  const page = pages[current];
  const markDirty = () => {
    metaDirty.current = true;
    setSaveState('dirty');
    setSaveMsg('');
  };

  const mutatePages = (fn: (draft: BookPage[]) => BookPage[]) => {
    markDirty();
    setPages((prev) => fn(prev.map((p) => ({ ...p, blocks: [...p.blocks] }))));
  };

  const updateCurrentPage = (patch: Partial<BookPage>) =>
    mutatePages((draft) => draft.map((p, i) => (i === current ? { ...p, ...patch } : p)));

  const updateBlock = (blockId: string, patch: Partial<PageBlock>) =>
    mutatePages((draft) =>
      draft.map((p, i) =>
        i === current ? { ...p, blocks: p.blocks.map((b) => (b.id === blockId ? { ...b, ...patch } : b)) } : p,
      ),
    );

  const addBlock = (type: PageBlockType) =>
    updateCurrentPage({ blocks: [...(page?.blocks ?? []), emptyBlock(type)] });

  const deleteBlock = (blockId: string) =>
    updateCurrentPage({ blocks: (page?.blocks ?? []).filter((b) => b.id !== blockId) });

  const moveBlock = (blockId: string, dir: -1 | 1) => {
    const blocks = [...(page?.blocks ?? [])];
    const i = blocks.findIndex((b) => b.id === blockId);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= blocks.length) return;
    [blocks[i], blocks[j]] = [blocks[j]!, blocks[i]!];
    updateCurrentPage({ blocks });
  };

  const addPage = (afterIndex: number) => {
    const fresh: BookPage = {
      id: uid(),
      pageType: 'content',
      title: 'New page',
      layout: page?.layout ?? 'classic',
      blocks: [emptyBlock('heading'), emptyBlock('text')],
    };
    mutatePages((draft) => [...draft.slice(0, afterIndex + 1), fresh, ...draft.slice(afterIndex + 1)]);
    setCurrent(afterIndex + 1);
  };

  const duplicatePage = (index: number) => {
    const src = pages[index];
    if (!src) return;
    const copy: BookPage = {
      ...src,
      id: uid(),
      title: `${src.title} (copy)`,
      blocks: src.blocks.map((b) => ({ ...b, id: uid() })),
    };
    mutatePages((draft) => [...draft.slice(0, index + 1), copy, ...draft.slice(index + 1)]);
    setCurrent(index + 1);
  };

  const deletePage = (index: number) => {
    if (pages.length <= 1) return;
    mutatePages((draft) => draft.filter((_, i) => i !== index));
    setCurrent((c) => Math.max(0, Math.min(c, pages.length - 2)));
  };

  const movePage = (index: number, dir: -1 | 1) => {
    const j = index + dir;
    if (j < 0 || j >= pages.length) return;
    mutatePages((draft) => {
      const next = [...draft];
      [next[index], next[j]] = [next[j]!, next[index]!];
      return next;
    });
    setCurrent(j);
  };

  const save = async () => {
    if (!book || !previewBook) return;
    setSaveState('saving');
    setSaveMsg('');
    saveLocalPages(book.id, pages);
    // Book metadata + actual page count
    updateBook(book.id, {
      title: metaTitle.trim() || book.title,
      subtitle: metaSubtitle,
      pageCount: pages.length,
      cover: { ...book.cover, author: metaAuthor, publisher: metaPublisher },
    });
    const supabase = getSupabase();
    if (supabase && user) {
      try {
        const { error: delErr } = await supabase.from('pages').delete().eq('book_id', book.id);
        if (delErr) throw new Error(delErr.message);
        const rows = pagesToRows(pages, book.id, user.id);
        const { error: insErr } = await supabase.from('pages').insert(rows);
        if (insErr) throw new Error(insErr.message);
      } catch (e) {
        setSaveState('error');
        setSaveMsg(
          e instanceof Error
            ? `Saved on this device, but cloud saving had a problem: ${e.message} Press Save to try again.`
            : 'Saved on this device, but cloud saving had a problem. Press Save to try again.',
        );
        return;
      }
    }
    metaDirty.current = false;
    setSaveState('saved');
    setSaveMsg(`Saved ${new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`);
  };

  if (!book) {
    return (
      <Card className="empty-state">
        <h2>Book not found</h2>
        <p className="muted">This book may have been removed from this device.</p>
        <ButtonLink to="/books" variant="secondary">
          <ArrowLeft size={16} /> Back to My Books
        </ButtonLink>
      </Card>
    );
  }

  if (!loaded || !page) {
    return <p className="muted">Opening your book…</p>;
  }

  return (
    <>
      <div className="editor-topbar">
        <Link to={`/books/${book.id}`} className="back-link" style={{ marginBottom: 0 }}>
          <ArrowLeft size={16} /> {book.title}
        </Link>
        <span className="editor-savestate" role="status">
          {saveState === 'saving' && 'Saving…'}
          {saveState === 'dirty' && 'Unsaved changes'}
          {saveState === 'saved' && (
            <>
              <Check size={15} /> {saveMsg || 'Saved'}
            </>
          )}
          {saveState === 'error' && (
            <>
              <CircleAlert size={15} /> Needs attention
            </>
          )}
        </span>
        <div className="editor-top-actions">
          <Button
            variant="secondary"
            onClick={() => {
              setPreviewIndex(current);
              setPreviewOpen(true);
            }}
          >
            <Eye size={16} /> Preview book
          </Button>
          <Button onClick={() => void save()} disabled={saveState === 'saving'}>
            <Save size={16} /> {saveState === 'saving' ? 'Saving…' : 'Save changes'}
          </Button>
        </div>
      </div>

      {saveState === 'error' && saveMsg && (
        <div className="alert alert-error" role="alert">
          {saveMsg}
        </div>
      )}

      <p className="muted" style={{ fontSize: 13.5, marginBottom: 14 }}>
        {categoryById(book.category).name} · Page {current + 1} of {pages.length} · changes save to{' '}
        {user ? 'your account and this device' : 'this device'}
      </p>

      <div className="editor-grid">
        {/* Page thumbnails */}
        <aside className="editor-thumbs" aria-label="Pages">
          <div className="editor-thumbs-head">
            <strong>Pages</strong>
            <button className="icon-btn" onClick={() => addPage(pages.length - 1)} title="Add a page at the end" aria-label="Add page at end">
              <Plus size={18} />
            </button>
          </div>
          <ol className="thumb-list">
            {pages.map((p, i) => (
              <li key={p.id} className={`thumb-item ${i === current ? 'thumb-active' : ''}`}>
                <button className="thumb-btn" onClick={() => setCurrent(i)} aria-current={i === current}>
                  <span className="thumb-page">
                    {p.pageType === 'cover' && previewBook ? (
                      <BookCover book={previewBook} />
                    ) : (
                      <span className="thumb-skeleton">
                        <span className="thumb-title">{p.title || `Page ${i + 1}`}</span>
                        {p.blocks.map((b) => (
                          <span key={b.id} className={`thumb-bar thumb-bar-${b.type}`} />
                        ))}
                      </span>
                    )}
                  </span>
                  <span className="thumb-num">{i + 1}</span>
                </button>
                <span className="thumb-controls">
                  <button onClick={() => movePage(i, -1)} disabled={i === 0} aria-label={`Move page ${i + 1} earlier`}>↑</button>
                  <button onClick={() => movePage(i, 1)} disabled={i === pages.length - 1} aria-label={`Move page ${i + 1} later`}>↓</button>
                  <button onClick={() => duplicatePage(i)} aria-label={`Duplicate page ${i + 1}`}><Copy size={12} /></button>
                  <button onClick={() => deletePage(i)} disabled={pages.length <= 1} aria-label={`Delete page ${i + 1}`}><Trash2 size={12} /></button>
                </span>
              </li>
            ))}
          </ol>
          <Button variant="secondary" onClick={() => addPage(current)} style={{ width: '100%' }}>
            <ListPlus size={16} /> Add page after this one
          </Button>
        </aside>

        {/* Page canvas */}
        <section className="editor-canvas-wrap" aria-label={`Page ${current + 1} preview`}>
          <PageCanvas book={book} previewBook={previewBook!} page={page} pageNumber={current + 1} total={pages.length} />
          <div className="editor-pager">
            <Button variant="secondary" disabled={current === 0} onClick={() => setCurrent(current - 1)}>
              <ChevronLeft size={16} /> Previous
            </Button>
            <span>
              Page {current + 1} of {pages.length}
            </span>
            <Button variant="secondary" disabled={current === pages.length - 1} onClick={() => setCurrent(current + 1)}>
              Next <ChevronRight size={16} />
            </Button>
          </div>
        </section>

        {/* Editing panel */}
        <aside className="editor-panel stack">
          <Card>
            <h3 className="card-title" style={{ fontSize: 17 }}>Book details</h3>
            <div className="form-grid" style={{ gridTemplateColumns: '1fr' }}>
              <label className="field">
                <span>Title</span>
                <input value={metaTitle} onChange={(e) => { setMetaTitle(e.target.value); markDirty(); }} maxLength={200} />
              </label>
              <label className="field">
                <span>Subtitle</span>
                <input value={metaSubtitle} onChange={(e) => { setMetaSubtitle(e.target.value); markDirty(); }} maxLength={300} />
              </label>
              <label className="field">
                <span>Author</span>
                <input value={metaAuthor} onChange={(e) => { setMetaAuthor(e.target.value); markDirty(); }} placeholder="Your name" maxLength={60} />
              </label>
              <label className="field">
                <span>Publisher</span>
                <input value={metaPublisher} onChange={(e) => { setMetaPublisher(e.target.value); markDirty(); }} maxLength={60} />
              </label>
            </div>
          </Card>

          <Card>
            <h3 className="card-title" style={{ fontSize: 17 }}>This page</h3>
            <div className="form-grid" style={{ gridTemplateColumns: '1fr' }}>
              <label className="field">
                <span>Page title</span>
                <input value={page.title} onChange={(e) => updateCurrentPage({ title: e.target.value })} maxLength={120} />
              </label>
              <label className="field">
                <span>Page type</span>
                <select value={page.pageType} onChange={(e) => updateCurrentPage({ pageType: e.target.value as BookPage['pageType'] })}>
                  <option value="content">Content page</option>
                  <option value="cover">Cover page</option>
                </select>
              </label>
              <label className="field">
                <span>Layout</span>
                <select value={page.layout} onChange={(e) => updateCurrentPage({ layout: e.target.value as PageLayout })}>
                  <option value="classic">Classic — one column</option>
                  <option value="two-column">Two columns</option>
                  <option value="activity">Activity — big space to write</option>
                </select>
              </label>
            </div>
          </Card>

          <Card>
            <h3 className="card-title" style={{ fontSize: 17 }}>Content blocks</h3>
            <div className="stack" style={{ gap: 12 }}>
              {page.blocks.map((block, bi) => (
                <div key={block.id} className="block-editor">
                  <div className="block-editor-head">
                    <strong style={{ textTransform: 'capitalize' }}>{block.type === 'lines' ? 'Writing lines' : block.type}</strong>
                    <span>
                      <button className="icon-btn" onClick={() => moveBlock(block.id, -1)} disabled={bi === 0} aria-label="Move block up">↑</button>
                      <button className="icon-btn" onClick={() => moveBlock(block.id, 1)} disabled={bi === page.blocks.length - 1} aria-label="Move block down">↓</button>
                      <button className="icon-btn btn-danger-ghost" onClick={() => deleteBlock(block.id)} aria-label="Delete block"><Trash2 size={15} /></button>
                    </span>
                  </div>
                  <textarea
                    rows={block.type === 'heading' ? 2 : 3}
                    value={block.type === 'checklist' ? block.text : block.text}
                    onChange={(e) => updateBlock(block.id, { text: e.target.value })}
                    aria-label={`${block.type} text`}
                  />
                  {block.type === 'checklist' && (
                    <textarea
                      rows={3}
                      value={(block.items ?? []).join('\n')}
                      onChange={(e) => updateBlock(block.id, { items: e.target.value.split('\n') })}
                      aria-label="Checklist items, one per line"
                      placeholder="One item per line"
                    />
                  )}
                  {block.type === 'lines' && (
                    <label className="field" style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                      <span>Lines: {block.lines ?? 4}</span>
                      <input
                        type="range"
                        min={2}
                        max={10}
                        value={block.lines ?? 4}
                        onChange={(e) => updateBlock(block.id, { lines: Number(e.target.value) })}
                        style={{ flex: 1 }}
                      />
                    </label>
                  )}
                </div>
              ))}
              {page.blocks.length === 0 && <p className="muted">This page is blank — add a block below.</p>}
            </div>
            <div className="block-add-row">
              <span>Add:</span>
              <button className="chip" onClick={() => addBlock('heading')}>Heading</button>
              <button className="chip" onClick={() => addBlock('text')}>Text</button>
              <button className="chip" onClick={() => addBlock('lines')}>Writing lines</button>
              <button className="chip" onClick={() => addBlock('checklist')}>Checklist</button>
            </div>
          </Card>
        </aside>
      </div>

      {previewOpen && previewBook && (
        <div className="preview-overlay" role="dialog" aria-label="Book preview">
          <button className="preview-close icon-btn" onClick={() => setPreviewOpen(false)} aria-label="Close preview">
            <X size={24} />
          </button>
          <div className="preview-stage">
            <PageCanvas book={book} previewBook={previewBook} page={pages[previewIndex]!} pageNumber={previewIndex + 1} total={pages.length} inPreview />
          </div>
          <div className="preview-nav">
            <Button variant="ghost" className="btn-onhero" disabled={previewIndex === 0} onClick={() => setPreviewIndex(previewIndex - 1)}>
              <ChevronLeft size={18} /> Previous
            </Button>
            <span>
              Page {previewIndex + 1} of {pages.length} · {pages[previewIndex]?.title}
            </span>
            <Button variant="ghost" className="btn-onhero" disabled={previewIndex === pages.length - 1} onClick={() => setPreviewIndex(previewIndex + 1)}>
              Next <ChevronRight size={18} />
            </Button>
          </div>
          <div className="preview-dots">
            {pages.map((p, i) => (
              <button
                key={p.id}
                className={`preview-dot ${i === previewIndex ? 'preview-dot-active' : ''}`}
                onClick={() => setPreviewIndex(i)}
                aria-label={`Go to page ${i + 1}`}
              />
            ))}
          </div>
        </div>
      )}
    </>
  );
}

function BlockView({ block, spread }: { block: PageBlock; spread?: boolean }) {
  if (block.type === 'heading') {
    return <h3 className={`page-block-heading ${spread ? 'page-block-heading-lg' : ''}`}>{block.text || 'Heading'}</h3>;
  }
  if (block.type === 'text') {
    return <p className="page-block-text">{block.text}</p>;
  }
  if (block.type === 'checklist') {
    return (
      <div className="page-block-checklist">
        {block.text && <p className="page-block-text">{block.text}</p>}
        <ul>
          {(block.items ?? []).map((item, i) => (
            <li key={i}>
              <span className="check-box" aria-hidden="true" /> {item}
            </li>
          ))}
        </ul>
      </div>
    );
  }
  return (
    <div className="page-block-lines">
      {block.text && <p className="page-block-text">{block.text}</p>}
      <div className={`ruled-lines ${spread ? 'ruled-lines-tall' : ''}`}>
        {Array.from({ length: block.lines ?? 4 }).map((_, i) => (
          <span key={i} className="ruled-line" />
        ))}
      </div>
    </div>
  );
}

/** Renders one page exactly as it will appear in the book preview / print layout. */
export function PageCanvas({
  book,
  previewBook,
  page,
  pageNumber,
  total,
  inPreview = false,
}: {
  book: NonNullable<ReturnType<typeof useBooks>['books'][number]>;
  previewBook: NonNullable<ReturnType<typeof useBooks>['books'][number]>;
  page: BookPage;
  pageNumber: number;
  total: number;
  inPreview?: boolean;
}) {
  if (page.pageType === 'cover') {
    return (
      <div className={`page-canvas page-canvas-cover ${inPreview ? 'page-canvas-preview' : ''}`}>
        <BookCover book={previewBook} large />
      </div>
    );
  }
  const half = Math.ceil(page.blocks.length / 2);
  return (
    <div className={`page-canvas ${inPreview ? 'page-canvas-preview' : ''}`}>
      <div className="page-canvas-head">
        <span>{book.title}</span>
        <span>{pageNumber} / {total}</span>
      </div>
      {page.layout === 'two-column' ? (
        <div className="page-two-col">
          <div className="page-col">
            {page.blocks.slice(0, half).map((b) => (
              <BlockView key={b.id} block={b} />
            ))}
          </div>
          <div className="page-col">
            {page.blocks.slice(half).map((b) => (
              <BlockView key={b.id} block={b} />
            ))}
          </div>
        </div>
      ) : page.layout === 'activity' ? (
        <div className="page-activity">
          {page.blocks.map((b) => (
            <BlockView key={b.id} block={b} spread />
          ))}
        </div>
      ) : (
        <div className="page-classic">
          {page.blocks.map((b) => (
            <BlockView key={b.id} block={b} />
          ))}
        </div>
      )}
      <div className="page-canvas-foot">{page.title}</div>
    </div>
  );
}
