import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import Button from '../ui/Button.jsx';
import { content } from '../../lib/content.js';

const links = [
  { to: '/#rates', label: 'Rates' },
  { to: '/#hours', label: 'Hours' },
  { to: '/#location', label: 'Location' },
];

// Shown in the phone menu only; on desktop the hero and footer already link to it.
const menuOnlyLinks = [{ to: '/booking', label: 'Check a booking' }];

function BurgerIcon({ open }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
    </svg>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  return (
    <header className="sticky top-0 z-20 pt-3">
      {/* Invisible until focused with the Tab key; jumps past the menu to the page content. */}
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-5 focus:top-5 focus:z-30 focus:rounded-lg focus:bg-accent focus:px-4 focus:py-3 focus:font-semibold focus:text-accent-ink"
      >
        Skip to content
      </a>
      <div className="container-page relative">
        <nav
          aria-label="Main"
          className="flex h-16 items-center justify-between gap-2 rounded-lg border border-line bg-bg/90 pl-4 pr-2 backdrop-blur sm:pl-5"
        >
          <Link to="/" onClick={close} className="flex min-h-11 items-center whitespace-nowrap text-base font-black max-[359px]:text-sm uppercase tracking-tight sm:text-lg">
            {content.hallName}
            <span className="text-accent">.</span>
          </Link>

          <ul className="hidden items-center gap-8 md:flex">
            {links.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="label flex min-h-11 items-center text-muted hover:text-text">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-1">
            <Button to="/book" onClick={close} className="min-h-11 px-4 sm:px-5">
              Book
            </Button>
            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? 'Close menu' : 'Open menu'}
              className="flex h-11 w-11 items-center justify-center rounded-lg text-text hover:bg-surface-2 md:hidden"
            >
              <BurgerIcon open={open} />
            </button>
          </div>
        </nav>

        {open && (
          <ul
            id="mobile-menu"
            className="absolute inset-x-5 top-full mt-2 divide-y divide-line rounded-lg border border-line bg-bg px-5 md:hidden"
          >
            {[...links, ...menuOnlyLinks].map((link) => (
              <li key={link.to}>
                <Link to={link.to} onClick={close} className="label flex min-h-14 items-center justify-between">
                  {link.label}
                  <span aria-hidden="true" className="text-accent">
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </header>
  );
}
