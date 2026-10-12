import { Routes, Route } from 'react-router';
import Home from './pages/Home.jsx';
import ComingSoon from './pages/ComingSoon.jsx';
import NotFound from './pages/NotFound.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/book" element={<ComingSoon title="Book a table" />} />
      <Route path="/booking/:ref?" element={<ComingSoon title="Check a booking" />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
