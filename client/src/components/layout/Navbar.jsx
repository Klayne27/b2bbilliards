import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import { MapPin, Menu, X } from "lucide-react";
import Button from "../ui/Button.jsx";
import NavDropdown from "./NavDropdown.jsx";
import MobileMenu from "./MobileMenu.jsx";
import { navItems } from "./navLinks.js";
import { content } from "../../lib/content.js";

const MOBILE = "mobile";

export default function Navbar() {
  // Which menu is open: null, 'mobile' for the phone menu, or a dropdown's label.
  const [open, setOpen] = useState(null);
  const headerRef = useRef(null);
  const { pathname } = useLocation();
  const close = () => setOpen(null);
  const toggle = (name) =>
    setOpen((current) => (current === name ? null : name));

  useEffect(() => setOpen(null), [pathname]);

  // An open menu closes on Escape and on a tap anywhere outside the navbar.
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") setOpen(null);
    };
    const onPointerDown = (event) => {
      if (!headerRef.current?.contains(event.target)) setOpen(null);
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  const mobileOpen = open === MOBILE;

  return (
    <header ref={headerRef} className="sticky top-0 z-20 pt-3">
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
          className="flex h-16 items-center justify-between gap-2 rounded-lg border border-text/10 bg-bg/55 pl-4 pr-2 backdrop-blur-xl backdrop-saturate-150 sm:pl-5"
        >
          <Link
            to="/"
            onClick={close}
            className="flex min-h-11 items-center whitespace-nowrap text-base font-black max-[359px]:text-sm hover:text-accent transition duration-300 uppercase tracking-tight sm:text-lg"
          >
            {content.hallName}
            <span className="text-accent">.</span>
          </Link>

          <ul className="hidden items-center gap-8 md:flex">
            {navItems.map((item) =>
              item.links ? (
                <NavDropdown
                  key={item.label}
                  item={item}
                  open={open === item.label}
                  onToggle={() => toggle(item.label)}
                  onClose={close}
                />
              ) : (
                <li key={item.label}>
                  <Link
                    to={item.to}
                    onClick={close}
                    className="label flex min-h-11 items-center text-muted hover:text-text"
                  >
                    {item.label}
                  </Link>
                </li>
              ),
            )}
          </ul>

          <div className="flex items-center gap-1 md:gap-5">
            {/* Desktop: the city (a link to the Location page), then Book. Phones: Book, then the burger. */}
            <Link
              to="/location"
              onClick={close}
              className="label hidden min-h-11 items-center gap-2 text-muted hover:text-text duration-300 transition md:flex"
            >
              <MapPin size={14} /> {content.city}
            </Link>
            <Button to="/book" onClick={close} className="min-h-11 px-4 sm:px-5">
              Book
            </Button>
            <button
              type="button"
              onClick={() => toggle(MOBILE)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              className="flex h-11 w-11 items-center justify-center rounded-lg text-text hover:bg-surface-2 md:hidden"
            >
              {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </nav>

        {mobileOpen && <MobileMenu onClose={close} />}
      </div>
    </header>
  );
}
