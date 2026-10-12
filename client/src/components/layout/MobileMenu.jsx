import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { navItems, menuOnlyLinks } from './navLinks.js';

function MenuLink({ link, onClose }) {
  return (
    <li>
      <Link to={link.to} onClick={onClose} className="label flex min-h-13 items-center justify-between">
        {link.label}
        <ArrowRight className="h-4 w-4 text-accent" />
      </Link>
    </li>
  );
}

// The phone menu: every dropdown is laid out open, under its own small heading.
export default function MobileMenu({ onClose }) {
  const groups = [
    ...navItems.filter((item) => item.links),
    { label: 'More', links: [...navItems.filter((item) => item.to), ...menuOnlyLinks] },
  ];

  return (
    <div
      id="mobile-menu"
      className="absolute inset-x-5 top-full mt-2 max-h-[calc(100dvh-6rem)] overflow-y-auto rounded-lg border border-line bg-bg px-5 pb-2 md:hidden"
    >
      {groups.map((group) => (
        <div key={group.label}>
          <p className="label pt-5 text-muted">{group.label}</p>
          <ul className="divide-y divide-line">
            {group.links.map((link) => (
              <MenuLink key={link.to} link={link} onClose={onClose} />
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
