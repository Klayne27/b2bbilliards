import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router';
import Home from './pages/Home.jsx';
import Book from './pages/Book.jsx';
import BookingStatus from './pages/BookingStatus.jsx';
import NotFound from './pages/NotFound.jsx';

// The admin pages are loaded only when someone opens /admin, so customers on mobile
// data never download them.
const AdminLayout = lazy(() => import('./components/layout/AdminLayout.jsx'));
const Login = lazy(() => import('./pages/admin/Login.jsx'));
const Today = lazy(() => import('./pages/admin/Today.jsx'));
const Payments = lazy(() => import('./pages/admin/Payments.jsx'));
const Bookings = lazy(() => import('./pages/admin/Bookings.jsx'));
const Placeholder = lazy(() => import('./pages/admin/Placeholder.jsx'));

// A new page should open at its top, not at the scroll position of the page before it.
// Links with a #hash are left alone; Home scrolls to the section itself.
function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, hash]);
  return null;
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Suspense fallback={null}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/book" element={<Book />} />
          <Route path="/booking/:ref?" element={<BookingStatus />} />

          <Route path="/admin/login" element={<Login />} />
          {/* Everything inside AdminLayout is shown only after the server confirms the session. */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Today />} />
            <Route path="payments" element={<Payments />} />
            <Route path="bookings" element={<Bookings />} />
            <Route path="settings" element={<Placeholder title="Settings" slice={8} />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </>
  );
}
