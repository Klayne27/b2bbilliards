// Asks Cloudinary for a smaller, compressed copy of an uploaded image by adding a
// transformation to its URL, e.g. cloudinaryUrl(url, 'c_limit,w_600,f_auto,q_auto').
// Anything that is not a Cloudinary upload URL is returned unchanged.
export function cloudinaryUrl(url, transformation) {
  if (!url || !url.includes('/upload/')) return url;
  return url.replace('/upload/', `/upload/${transformation}/`);
}
