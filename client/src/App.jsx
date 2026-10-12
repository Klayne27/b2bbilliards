import { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router';
import Home from './pages/Home.jsx';
import Book from './pages/Book.jsx';
import BookingStatus from './pages/BookingStatus.jsx';
import NotFound from './pages/NotFound.jsx';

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
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/book" element={<Book />} />
        <Route path="/booking/:ref?" element={<BookingStatus />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
