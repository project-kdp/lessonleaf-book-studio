import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { BooksProvider } from './context/BooksContext';
import AppShell from './components/layout/AppShell';
import DashboardPage from './pages/DashboardPage';
import BooksPage from './pages/BooksPage';
import CreateBookPage from './pages/CreateBookPage';
import BookDetailPage from './pages/BookDetailPage';
import BookEditorPage from './pages/BookEditorPage';
import SettingsPage from './pages/SettingsPage';
import CoverTemplatesPage from './pages/CoverTemplatesPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import UpdatePasswordPage from './pages/UpdatePasswordPage';

const AdminPage = lazy(() => import('./pages/AdminPage'));

export default function App() {
  return (
    <AuthProvider>
      <BooksProvider>
        <BrowserRouter>
          <Routes>
            {/* Account pages — focused layout without the studio shell */}
            <Route path="login" element={<LoginPage />} />
            <Route path="register" element={<RegisterPage />} />
            <Route path="reset-password" element={<ResetPasswordPage />} />
            <Route path="update-password" element={<UpdatePasswordPage />} />

            <Route element={<AppShell />}>
              <Route index element={<DashboardPage />} />
              <Route path="books" element={<BooksPage />} />
              <Route path="books/new" element={<CreateBookPage />} />
              <Route path="books/:id" element={<BookDetailPage />} />
              <Route path="books/:id/edit" element={<BookEditorPage />} />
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
    </AuthProvider>
  );
}
