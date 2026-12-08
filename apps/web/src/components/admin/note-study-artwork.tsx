import type {ComponentType} from 'react';
import type {UniqueNoteScene} from '@amal/shared/note-scenes';
import type {NoteStudyProps} from './note-study-types';
import {NoteStudyArrival} from './note-study-arrival';
import {NoteStudyKeepsakes} from './note-study-keepsakes';
import {NoteStudySmallThings} from './note-study-small-things';
import {NoteStudyDaydreams} from './note-study-daydreams';
import {NoteStudyTogether} from './note-study-together';
import {NoteStudyEvening} from './note-study-evening';

const artwork:Record<UniqueNoteScene,ComponentType<NoteStudyProps>>={
  'sunlit-letter':NoteStudyArrival,'rose-tea':NoteStudyArrival,'conversation-book':NoteStudyArrival,
  'umbrella-bench':NoteStudyArrival,'lily-pond':NoteStudyArrival,
  'keepsake-locket':NoteStudyKeepsakes,'drifting-kite':NoteStudyKeepsakes,'fountain-letter':NoteStudyKeepsakes,
  'opening-flower':NoteStudyKeepsakes,'curtain-window':NoteStudyKeepsakes,
  'ribbon-parcel':NoteStudySmallThings,'songbird':NoteStudySmallThings,'candle-paper':NoteStudySmallThings,
  'warm-doorway':NoteStudySmallThings,'telescope':NoteStudySmallThings,
  'paper-plane':NoteStudyDaydreams,'travel-case':NoteStudyDaydreams,'bottle-message':NoteStudyDaydreams,
  'blossom-arch':NoteStudyDaydreams,'music-box':NoteStudyDaydreams,
  'garden-bridge':NoteStudyTogether,'hammock':NoteStudyTogether,'moon-balcony':NoteStudyTogether,
  'ribbon-bouquet':NoteStudyTogether,'glass-prism':NoteStudyTogether,
  'wind-chimes':NoteStudyEvening,'facing-chairs':NoteStudyEvening,'velvet-heart':NoteStudyEvening,
  'reading-lamp':NoteStudyEvening,'letter-garland':NoteStudyEvening,
};
export const nightNoteScenes=new Set(['lantern','tide','constellation','lily-pond','keepsake-locket','candle-paper',
  'warm-doorway','telescope','bottle-message','music-box','moon-balcony','reading-lamp','letter-garland']);

export function NoteStudyArtwork(props:NoteStudyProps){
  const Scene=artwork[props.scene];
  return <g data-note-study={props.scene}><Scene {...props}/></g>;
}
