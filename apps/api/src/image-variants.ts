// The copies made of each uploaded painting. The original stays private; visitors only ever get these.
// The close look stops at 1800 px: sharp on a screen and in the zoom, too small for a full-size print.
export const imageVariants = [
  { name: 'thumbnail', size: 400, quality: 85 },
  { name: 'texture', size: 1024, quality: 85 },
  { name: 'detail', size: 1800, quality: 88 },
] as const;

// Published images may be kept by the website's host and by browsers for ten minutes, so a busy room does not
// fetch them from storage on every view, and a painting taken down is gone everywhere within ten minutes.
// The studio's own images (drafts included) are never kept anywhere.
export function mediaCache(admin: boolean): Record<string, string> {
  if (admin) return { 'Cache-Control': 'private, no-store' };
  return { 'Cache-Control': 'public, max-age=600', 'CDN-Cache-Control': 'public, max-age=600' };
}
