// The public menu. An item with `links` is a dropdown; an item with `to` is a plain link.
export const navItems = [
  {
    label: 'Play',
    links: [
      { to: '/book', label: 'Book a table' },
      { to: '/rates', label: 'Rates' },
    ],
  },
  {
    label: 'Community',
    links: [
      { to: '/gallery', label: 'Gallery' },
      { to: '/events', label: 'Events' },
      { to: '/reviews', label: 'Reviews' },
    ],
  },
  // { label: 'Location', to: '/location' },
];

// Shown in the phone menu only; on desktop the hero and footer already link to it.
export const menuOnlyLinks = [{ to: '/booking', label: 'Check a booking' }];
