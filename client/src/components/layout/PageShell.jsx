import Navbar from './Navbar.jsx';
import Footer from './Footer.jsx';
import { useConfig } from '../../hooks/useConfig.js';

// Navbar, page content, footer: the frame around every public content page.
export default function PageShell({ children }) {
  const { data: config } = useConfig();

  return (
    <>
      <Navbar />
      <main id="main">{children}</main>
      <Footer config={config} />
    </>
  );
}
