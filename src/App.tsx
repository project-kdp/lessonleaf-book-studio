import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { BooksProvider } from './context/BooksContext';
import AppShell from './components/layout/AppShell';
import DashboardPage from './pages/DashboardPage';
import BooksPage from './pages/BooksPage';
import CreateBookPage from './pages/CreateBookPage';
import BookDetailPage from './pages/BookDetailPage';
import SettingsPage from './pages/SettingsPage';
import CoverTemplatesPage from './pages/CoverTemplatesPage';
const AdminPage = lazy(() => import('./pages/AdminPage'));

export default function App() {
  return (
    <BooksProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppShell />}>
            <Route index element={<DashboardPage />} />
            <Route path="books" element={<BooksPage />} />
            <Route path="books/new" element={<CreateBookPage />} />
            <Route path="books/:id" element={<BookDetailPage />} />
            <Route path="cover-templates" element={<CoverTemplatesPage />} />
            <Route path="settings" element={<SettingsPage />} />
            {/* Administrator diagnostics — intentionally not linked from customer navigation */}
            <Route
              path="admin"
              element={
                <Suspense fallback={<p className="muted">Loading…</p>}>
                  <AdminPage />
                </Suspense>
              }
            />
            <Route path="*" element={<DashboardPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </BooksProvider>
  );
}
