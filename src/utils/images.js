// The site images in public/images/<name>.jpg also exist as smaller WebP copies,
// 480 and 800 pixels wide (made by scripts/make-webp.py). For such a path this
// returns the srcset of the copies, otherwise null (for example a full https:// link).
export function webpSrcSet(src) {
  const match = /^\/images\/([\w-]+)\.jpe?g$/i.exec(src || '');
  if (!match) return null;
  const name = match[1];
  return `/images/${name}-480.webp 480w, /images/${name}-800.webp 800w`;
}
