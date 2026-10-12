// Static copy and photos (BLUEPRINT.md D16). Everything marked PLACEHOLDER is replaced in Slice 9.
// Numbers such as the rate and hours do NOT live here; they come from /api/public/config.

export const content = {
  hallName: 'B2B Billiards',
  city: 'Your City', // PLACEHOLDER
  heroHeadline: "Rack 'em up",
  heroText: 'Three tables, cold drinks, and a spot that stays open till midnight. Reserve yours in under a minute.',

  address: ['123 Placeholder Street', 'Barangay Name, Your City', 'Philippines'], // PLACEHOLDER
  mapsUrl: 'https://www.google.com/maps', // PLACEHOLDER: link to the hall's Google Maps pin
  mapEmbedUrl: '', // PLACEHOLDER: Google Maps "Embed a map" src; the map section stays hidden while empty
  facebookUrl: '', // PLACEHOLDER

  heroImage: '', // PLACEHOLDER: wide photo of the hall
  // PLACEHOLDER: six photos. While src is empty a labelled tile is shown instead.
  gallery: [
    { src: '', alt: 'The three tables under the lamps' },
    { src: '', alt: 'A break shot' },
    { src: '', alt: 'The cue rack' },
    { src: '', alt: 'Friends at a table' },
    { src: '', alt: 'The entrance' },
    { src: '', alt: 'Close-up of the rack' },
  ],

  steps: [
    { title: 'Pick a time', text: 'Choose a date, a table, and how many hours you want.' },
    { title: 'Enter your details', text: 'Just your name and mobile number. No account needed.' },
    { title: 'Pay by GCash', text: 'Scan our QR code, pay, and upload your screenshot.' },
    { title: 'Show your code', text: 'We confirm your payment. Show your booking code when you arrive.' },
  ],
};
