export type Pose = { x: number; z: number };
export type Room = 'home' | 'gallery';
export type Journey = {
  room: Room;
  pose: Pose;
  selected: string | null;
  saved: { room: Room; pose: Pose; control: string } | null;
  restoreFocus: string | null;
};
export function initialJourney(): Journey {
  return { room: 'home', pose: { x: 0, z: 4.1 }, selected: null, saved: null, restoreFocus: null };
}
export function moveCharacter(state: Journey, x: number, z: number): Journey {
  if (state.selected) return state;
  return {
    ...state,
    pose:
      state.room === 'home'
        ? { x: Math.max(-4.6, Math.min(4.6, x)), z: Math.max(-6.4, Math.min(5.4, z)) }
        : { x: Math.max(-3, Math.min(100, x)), z: Math.max(0.3, Math.min(2, z)) },
  };
}
export function changeRoom(state: Journey, room: Room): Journey {
  if (state.selected || room === state.room) return state;
  return {
    ...state,
    room,
    pose: room === 'gallery' ? { x: 0, z: 1 } : { x: 0, z: -4.5 },
    restoreFocus: null,
  };
}
export function focusWork(state: Journey, slug: string, control: string): Journey {
  return {
    ...state,
    selected: slug,
    saved: state.saved || { room: state.room, pose: { ...state.pose }, control },
    restoreFocus: null,
  };
}
export function returnFromWork(state: Journey): Journey {
  return {
    ...state,
    room: state.saved?.room || state.room,
    pose: state.saved?.pose || state.pose,
    selected: null,
    restoreFocus: state.saved?.control || null,
    saved: null,
  };
}
