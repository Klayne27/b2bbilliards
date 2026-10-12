import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router';
import Home from './pages/Home.jsx';
import Book from './pages/Book.jsx';
import BookingStatus from './pages/BookingStatus.jsx';
import Rates from './pages/Rates.jsx';
import Location from './pages/Location.jsx';
import Gallery from './pages/Gallery.jsx';
import Events from './pages/Events.jsx';
import Reviews from './pages/Reviews.jsx';
import NotFound from './pages/NotFound.jsx';

// The admin pages are loaded only when someone opens /admin, so customers on mobile
// data never download them.
const AdminLayout = lazy(() => import('./components/layout/AdminLayout.jsx'));
const Login = lazy(() => import('./pages/admin/Login.jsx'));
const Today = lazy(() => import('./pages/admin/Today.jsx'));
const Payments = lazy(() => import('./pages/admin/Payments.jsx'));
const Bookings = lazy(() => import('./pages/admin/Bookings.jsx'));
const Settings = lazy(() => import('./pages/admin/Settings.jsx'));

// A new page should open at its top, not at the scroll position of the page before it.
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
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
          <Route path="/rates" element={<Rates />} />
          <Route path="/location" element={<Location />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/events" element={<Events />} />
          <Route path="/reviews" element={<Reviews />} />

          <Route path="/admin/login" element={<Login />} />
          {/* Everything inside AdminLayout is shown only after the server confirms the session. */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Today />} />
            <Route path="payments" element={<Payments />} />
            <Route path="bookings" element={<Bookings />} />
            <Route path="settings" element={<Settings />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </>
  );
}
