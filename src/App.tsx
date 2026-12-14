import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Navbar, Footer } from '@/components/layout/Navbar';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { CardListPage } from '@/pages/CardListPage';
import { PublicCardPage } from '@/pages/PublicCardPage';
import { AdminDashboard } from '@/pages/AdminDashboard';
import { LoginPage } from '@/pages/LoginPage';
import { CardEditor } from '@/pages/CardEditor';
import { AdminCardListPage } from '@/pages/AdminCardListPage';
import { useAuth } from '@/hooks/useAuth';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-secondary">Checking authentication...</p>
      </div>
    );
  }

  return isAuthenticated
    ? <>{children}</>
    : <Navigate to="/admin/login" replace />;
}

function AppContent() {
  return (
    <>
      <Navbar />
      <main className="pt-20 min-h-screen">
        <Routes>
          <Route path="/cards" element={<CardListPage />} />
          <Route path="/cards/:id" element={<PublicCardPage />} />
          <Route path="/admin/login" element={<LoginPage />} />

          <Route
            path="/admin/*"
            element={
              <ProtectedRoute>
                <AdminLayout>
                  <Routes>
                    <Route index element={<AdminDashboard />} />
                    <Route path="cards" element={<AdminCardListPage />} />
                    <Route path="cards/create" element={<CardEditor />} />
                    <Route path="cards/:id/edit" element={<CardEditor />} />
                  </Routes>
                </AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route path="/" element={<Navigate to="/cards" replace />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}
