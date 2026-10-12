import { Link } from 'react-router';
import { ChevronDown } from 'lucide-react';

// One desktop menu item that opens a small list of links underneath it.
export default function NavDropdown({ item, open, onToggle, onClose }) {
  const id = `nav-${item.label.toLowerCase()}`;

  return (
    <li className="relative">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={id}
        className={`label flex min-h-11 items-center gap-1.5 hover:text-text ${open ? 'text-text' : 'text-muted'}`}
      >
        {item.label}
        <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <ul id={id} className="absolute left-1/2 top-full mt-3 w-52 -translate-x-1/2 rounded-lg border border-line bg-bg p-2">
          {item.links.map((link) => (
            <li key={link.to}>
              <Link
                to={link.to}
                onClick={onClose}
                className="label flex min-h-11 items-center rounded-md px-3 text-muted hover:bg-surface-2 hover:text-text"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}
