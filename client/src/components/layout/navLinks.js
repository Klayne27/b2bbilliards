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

// Shown in the phone menu only. On desktop the city name in the navbar links to Location,
// and the hero and footer link to Check a booking.
export const menuOnlyLinks = [
  { to: '/location', label: 'Location' },
  { to: '/booking', label: 'Check a booking' },
];
