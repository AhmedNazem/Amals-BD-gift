export const legacyNoteScenes:readonly ["dawn", "lantern", "steps", "shelter", "tide", "constellation"];
export const uniqueNoteScenes:readonly [
  "sunlit-letter",
  "rose-tea",
  "conversation-book",
  "umbrella-bench",
  "lily-pond",
  "keepsake-locket",
  "drifting-kite",
  "fountain-letter",
  "opening-flower",
  "curtain-window",
  "ribbon-parcel",
  "songbird",
  "candle-paper",
  "warm-doorway",
  "telescope",
  "paper-plane",
  "travel-case",
  "bottle-message",
  "blossom-arch",
  "music-box",
  "garden-bridge",
  "hammock",
  "moon-balcony",
  "ribbon-bouquet",
  "glass-prism",
  "wind-chimes",
  "facing-chairs",
  "velvet-heart",
  "reading-lamp",
  "letter-garland",
];
export type UniqueNoteScene=typeof uniqueNoteScenes[number];
export type NoteScene=typeof legacyNoteScenes[number]|UniqueNoteScene;
export const noteScenes:readonly [...typeof legacyNoteScenes,...typeof uniqueNoteScenes];
export function isNoteScene(value:unknown):value is NoteScene;
export function isUniqueNoteScene(value:unknown):value is UniqueNoteScene;
