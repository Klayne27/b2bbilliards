import { useEffect } from 'react';
import { content } from '../lib/content.js';

// Sets the browser tab title for a page: "Book a table · B2B Billiards".
// Call with no argument on the home page to show just the hall name.
export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · ${content.hallName}` : content.hallName;
  }, [title]);
}
