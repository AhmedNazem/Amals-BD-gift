// The copies made of each uploaded painting. The original stays private; visitors only ever get these.
// The close look stops at 1800 px: sharp on a screen and in the zoom, too small for a full-size print.
export const imageVariants = [
  { name: 'thumbnail', size: 400, quality: 85 },
  { name: 'texture', size: 1024, quality: 85 },
  { name: 'detail', size: 1800, quality: 88 },
] as const;
