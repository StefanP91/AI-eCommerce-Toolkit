import { useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Container, Spinner } from 'react-bootstrap';
import Sidebar from './Sidebar';
import EmailVerificationBanner from './EmailVerificationBanner';

export default function DashboardLayout() {
  const { user, loading } = useAuth();
  const [collapsed, setCollapsed] = useState(() => {
    return localStorage.getItem('sidebar_collapsed') === 'true';
  });

  const toggleSidebar = () => {
    setCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem('sidebar_collapsed', String(next));
      return next;
    });
  };

  if (loading) {
    return (
      <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
        <Spinner animation="border" variant="primary" />
      </Container>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="d-flex dashboard-shell" style={{ minHeight: '100vh' }}>
      <Sidebar collapsed={collapsed} onToggle={toggleSidebar} />
      <div className="d-flex flex-column flex-grow-1 min-w-0" style={{ minHeight: '100vh', backgroundColor: '#f8f9fa' }}>
        <main className="flex-grow-1 p-4 dashboard-main">
          <EmailVerificationBanner />
          <Outlet />
        </main>
        <footer className="border-top bg-white py-3">
          <Container className="small text-muted text-center">
            © {new Date().getFullYear()} AI Commerce Suite. All rights reserved.
          </Container>
        </footer>
      </div>
    </div>
  );
}
