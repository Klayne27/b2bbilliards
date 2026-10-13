// Static words and pictures for the public pages. EDIT THIS FILE to put in the real details.
// Everything marked PLACEHOLDER below is a stand-in. The step-by-step guide is in README.md,
// section "Before launch: replace the placeholders".
//
// NOT here: the rate, opening hours, booking rules, contact number, GCash details, and closed
// dates. Those are changed on the website itself, at /admin -> Settings.

export const content = {
  // Also change it in /admin -> Settings and in client/index.html (title and og: tags).
  hallName: 'Back 2 Billiards',

  // PLACEHOLDER. Shown above the hero headline: "BILLIARDS · YOUR CITY".
  city: 'Caloocan City',

  heroHeadline: "Rack 'em up",
  heroText: 'Three tables, cold drinks, and a spot that stays open till midnight. Reserve yours in under a minute.',

  // PLACEHOLDER. One entry per line of the address, as it should appear on the page.
  // The second line is also shown in the footer.
  address: ['Blk 2 Lot 4, Almar Subd, Camarin Rd,', 'Barangay 177, Caloocan, Metro Manila'],

  // The map on the Location page, pinned on the hall's own Google Maps listing.
  // To change it: Google Maps -> find the hall -> Share -> Embed a map -> Copy HTML, then paste
  // ONLY the address inside src="..." here. It starts with https://www.google.com/maps/embed?pb=
  mapEmbedUrl:
    'https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d241.13929193867372!2d121.04641792329615!3d14.756142957817488!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3397b10032c1995b%3A0x1d968fd83aeb07db!2sB2B%20Back2Billiards!5e0!3m2!1sen!2sph!4v1791868866570!5m2!1sen!2sph',

  // Where the "Open in Google Maps" button goes.
  // To change it: Google Maps -> find the hall -> Share -> Copy link.
  mapsUrl: 'https://maps.app.goo.gl/ZMMvKSHXDzpTyhFBA',

  // PLACEHOLDER (optional). Wide photo behind the hero headline. Leave as '' for the plain glow.
  // Put the file in client/public/photos/ and write its path like this: '/photos/hero.jpg'
  heroImage: '/photos/b2bgal2.jpg',

  // PLACEHOLDER. Photos for the Gallery page (any number). While `src` is '' a labelled grey tile is shown instead.
  // Put the files in client/public/photos/ and set src to e.g. '/photos/tables.jpg'.
  // `alt` describes the photo for people who cannot see it; keep it short and factual.
  gallery: [
    { src: '/photos/b2bgal4.jpg', alt: 'The three tables under the lamps' },
    { src: '/photos/b2bgal3.jpg', alt: 'A break shot' },
    { src: '/photos/b2bgal6.jpg', alt: 'The cue rack' },
    { src: '/photos/btable1.jpg', alt: 'Friends at a table' },
    { src: '/photos/btable2.jpg', alt: 'The entrance' },
    { src: '/photos/btable3.jpg', alt: 'Close-up of the rack' },
  ],

  // Social media links shown as icons in the footer. `icon` is one of: facebook, instagram, tiktok.
  // Remove a line to hide that icon.
  socials: [
    { icon: 'facebook', name: 'Facebook', url: 'https://www.facebook.com/Back2Billiards' },
    { icon: 'instagram', name: 'Instagram', url: 'https://www.instagram.com/p/Dd_TKrnJt0K/?hl=en' },
    { icon: 'tiktok', name: 'TikTok', url: 'https://www.tiktok.com/@back2billiards' },
  ],

  // PLACEHOLDER. Where customers read and leave reviews; shown on the Reviews page.
  // Google: open the hall in Google Maps -> Share -> Copy link. Facebook: the address of the page.
  // Remove an entry if the hall is not on that site.
  reviewSites: [
    { name: 'Google', text: 'Ratings and photos on our Google Maps listing.', url: 'https://www.google.com/maps' },
    { name: 'Facebook', text: 'Recommendations on our Facebook page.', url: 'https://www.facebook.com' },
  ],

  steps: [
    { title: 'Pick a time', text: 'Choose a date, a table, and how many hours you want.' },
    { title: 'Enter your details', text: 'Just your name and mobile number. No account needed.' },
    { title: 'Pay by GCash', text: 'Scan our QR code, pay, and upload your screenshot.' },
    { title: 'Show your code', text: 'We confirm your payment. Show your booking code when you arrive.' },
  ],
};
