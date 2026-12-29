import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { localBookRepository } from '../features/books/repository';
import type { Book, BookDraftInput } from '../features/books/types';
import { deleteCloudBook, fetchCloudBooks, upsertCloudBook } from '../features/books/cloud';
import { loadLocalPages, pagesToRows } from '../features/books/pages';
import { getSupabase } from '../lib/supabase';
import { useAuth } from './AuthContext';

export type SyncStatus = 'local' | 'syncing' | 'synced' | 'error';

export interface SyncReport {
  migrated: number;
  pulled: number;
  conflicts: number;
  at: string;
}

interface BooksContextValue {
  books: Book[];
  loadingBooks: boolean;
  syncStatus: SyncStatus;
  syncError: string | null;
  lastSyncedAt: string | null;
  syncReport: SyncReport | null;
  dismissSyncReport: () => void;
  retrySync: () => Promise<void>;
  createBook: (input: BookDraftInput) => Book;
  duplicateBook: (id: string) => void;
  deleteBook: (id: string) => void;
  updateBook: (id: string, patch: Partial<Book>) => Book | null;
  clearLocalBooks: () => void;
  clearOwnBooks: () => void;
  importBooks: (books: Book[]) => number;
  refresh: () => void;
}

const BooksContext = createContext<BooksContextValue | null>(null);

const pendingDeletesKey = 'lessonleaf.pendingDeletes.v1';
const SYNC_REPORT_KEY = 'lessonleaf.syncReport.v1';

function readPendingDeletes(): string[] {
  try {
    const raw = localStorage.getItem(pendingDeletesKey);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed) ? (parsed as string[]) : [];
  } catch {
    return [];
  }
}

function writePendingDeletes(ids: string[]): void {
  try {
    localStorage.setItem(pendingDeletesKey, JSON.stringify(ids));
  } catch {
    /* ignore */
  }
}

/**
 * Book store with cloud synchronisation.
 *
 * Signed out: projects live in browser storage on this device (unchanged).
 * Signed in: Supabase is the source of truth. On sign-in we merge —
 * device-only projects are uploaded, cloud-only projects are downloaded,
 * and when the same project exists in both places the most recently
 * updated version wins (reported as a conflict). Example projects are
 * never uploaded. Every change is also kept in the on-device cache so
 * the studio keeps working offline; failed cloud writes are retried.
 */
export function BooksProvider({ children }: { children: ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const [books, setBooks] = useState<Book[]>(() => localBookRepository.list());
  const [loadingBooks, setLoadingBooks] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('local');
  const [syncError, setSyncError] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [syncReport, setSyncReportState] = useState<SyncReport | null>(() => {
    try {
      const raw = sessionStorage.getItem(SYNC_REPORT_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as SyncReport;
      return typeof parsed.migrated === 'number' && typeof parsed.at === 'string' ? parsed : null;
    } catch {
      return null;
    }
  });
  const setSyncReport = useCallback((report: SyncReport | null) => {
    setSyncReportState(report);
    try {
      if (report) sessionStorage.setItem(SYNC_REPORT_KEY, JSON.stringify(report));
      else sessionStorage.removeItem(SYNC_REPORT_KEY);
    } catch {
      /* session storage unavailable — report simply won't persist */
    }
  }, []);
  const syncingRef = useRef(false);
  const prevUserIdRef = useRef<string | null>(null);

  const refresh = useCallback(() => setBooks(localBookRepository.list()), []);

  const pushBook = useCallback(
    async (book: Book) => {
      const supabase = getSupabase();
      if (!supabase || !user || book.isSample) return;
      try {
        await upsertCloudBook(supabase, book, user.id);
        setSyncStatus('synced');
        setSyncError(null);
        setLastSyncedAt(new Date().toISOString());
      } catch (e) {
        setSyncStatus('error');
        setSyncError(e instanceof Error ? e.message : 'Sync problem — changes are saved on this device.');
      }
    },
    [user],
  );

  const runSync = useCallback(async () => {
    const supabase = getSupabase();
    if (!supabase || !user || syncingRef.current) return;
    syncingRef.current = true;
    setLoadingBooks(true);
    setSyncStatus('syncing');
    setSyncError(null);
    try {
      // 1) Flush any deletions that failed earlier (recovery).
      const pending = readPendingDeletes();
      const stillPending: string[] = [];
      for (const id of pending) {
        try {
          await deleteCloudBook(supabase, id);
        } catch {
          stillPending.push(id);
        }
      }
      writePendingDeletes(stillPending);

      // 2) Merge device and cloud.
      const cloudBooks = await fetchCloudBooks(supabase, user.id);
      const cloudById = new Map(cloudBooks.map((b) => [b.id, b]));
      const localBooks = localBookRepository.list();
      const localOwn = localBooks.filter((b) => !b.isSample);
      const samples = localBooks.filter((b) => b.isSample);

      let migrated = 0;
      let pulled = 0;
      let conflicts = 0;
      const finalOwn = new Map<string, Book>();

      // Best-effort: also upload this device's pages for a book we just
      // pushed, so a migrated project arrives complete (not just its cover
      // shell). Failures are non-fatal — the editor re-uploads on save.
      const uploadLocalPages = async (book: Book) => {
        try {
          const localPages = loadLocalPages(book.id);
          if (!localPages || localPages.length === 0) return;
          await supabase.from('pages').delete().eq('book_id', book.id);
          const { error } = await supabase
            .from('pages')
            .insert(pagesToRows(localPages, book.id, user.id));
          if (error) throw new Error(error.message);
        } catch {
          /* editor save will retry the cloud upload */
        }
      };

      for (const local of localOwn) {
        const cloud = cloudById.get(local.id);
        if (!cloud) {
          await upsertCloudBook(supabase, local, user.id);
          await uploadLocalPages(local);
          migrated++;
          finalOwn.set(local.id, local);
        } else {
          cloudById.delete(local.id);
          if (local.updatedAt === cloud.updatedAt) {
            // Same version on both sides — nothing to resolve, and it
            // must not be reported as a conflict.
            finalOwn.set(local.id, cloud);
          } else {
            conflicts++;
            if (local.updatedAt > cloud.updatedAt) {
              await upsertCloudBook(supabase, local, user.id);
              await uploadLocalPages(local);
              finalOwn.set(local.id, local);
            } else {
              finalOwn.set(local.id, cloud);
            }
          }
        }
      }
      for (const cloud of cloudById.values()) {
        pulled++;
        finalOwn.set(cloud.id, cloud);
      }

      const merged = [...finalOwn.values(), ...samples];
      localBookRepository.replaceAll(merged);
      setBooks(merged);
      setSyncStatus('synced');
      setLastSyncedAt(new Date().toISOString());
      if (migrated || pulled || conflicts) {
        setSyncReport({ migrated, pulled, conflicts, at: new Date().toISOString() });
      }
    } catch (e) {
      setSyncStatus('error');
      setSyncError(e instanceof Error ? e.message : 'Sync problem — your projects are safe on this device.');
      refresh();
    } finally {
      syncingRef.current = false;
      setLoadingBooks(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  useEffect(() => {
    if (authLoading) return;
    const userId = user?.id ?? null;
    const previous = prevUserIdRef.current;
    prevUserIdRef.current = userId;

    if (!user) {
      // Just signed out: remove the previous account's cached projects
      // from this device (examples stay). On first load (never signed in)
      // local projects are the guest workspace and must be kept.
      if (previous !== null) {
        localBookRepository.clearOwn();
      }
      setSyncStatus('local');
      setSyncError(null);
      refresh();
      return;
    }
    void runSync();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, authLoading]);

  const retrySync = useCallback(async () => {
    await runSync();
  }, [runSync]);

  const dismissSyncReport = useCallback(() => setSyncReport(null), []);

  const createBook = useCallback(
    (input: BookDraftInput) => {
      const book = localBookRepository.create(input);
      refresh();
      void pushBook(book);
      return book;
    },
    [refresh, pushBook],
  );

  const duplicateBook = useCallback(
    (id: string) => {
      const copy = localBookRepository.duplicate(id);
      refresh();
      if (copy) void pushBook(copy);
    },
    [refresh, pushBook],
  );

  const deleteBook = useCallback(
    (id: string) => {
      const supabase = getSupabase();
      localBookRepository.remove(id);
      refresh();
      if (supabase && user) {
        void (async () => {
          try {
            await deleteCloudBook(supabase, id);
            setSyncStatus('synced');
            setLastSyncedAt(new Date().toISOString());
          } catch {
            const pending = readPendingDeletes();
            writePendingDeletes([...pending, id]);
            setSyncStatus('error');
            setSyncError('That deletion will finish syncing when you are back online.');
          }
        })();
      }
    },
    [refresh, user],
  );

  const updateBook = useCallback(
    (id: string, patch: Partial<Book>) => {
      const updated = localBookRepository.update(id, patch);
      refresh();
      if (updated) void pushBook(updated);
      return updated;
    },
    [refresh, pushBook],
  );

  const clearLocalBooks = useCallback(() => {
    localBookRepository.clearAll();
    refresh();
  }, [refresh]);

  const clearOwnBooks = useCallback(() => {
    localBookRepository.clearOwn();
    refresh();
  }, [refresh]);

  const importBooks = useCallback(
    (list: Book[]) => {
      const added = localBookRepository.importBooks(list);
      refresh();
      if (added > 0 && user) {
        void runSync();
      }
      return added;
    },
    [refresh, user, runSync],
  );

  const value = useMemo<BooksContextValue>(
    () => ({
      books,
      loadingBooks,
      syncStatus,
      syncError,
      lastSyncedAt,
      syncReport,
      dismissSyncReport,
      retrySync,
      createBook,
      duplicateBook,
      deleteBook,
      updateBook,
      clearLocalBooks,
      clearOwnBooks,
      importBooks,
      refresh,
    }),
    [
      books,
      loadingBooks,
      syncStatus,
      syncError,
      lastSyncedAt,
      syncReport,
      dismissSyncReport,
      retrySync,
      createBook,
      duplicateBook,
      deleteBook,
      updateBook,
      clearLocalBooks,
      clearOwnBooks,
      importBooks,
      refresh,
    ],
  );

  return <BooksContext.Provider value={value}>{children}</BooksContext.Provider>;
}

export function useBooks(): BooksContextValue {
  const ctx = useContext(BooksContext);
  if (!ctx) throw new Error('useBooks must be used within BooksProvider');
  return ctx;
}
