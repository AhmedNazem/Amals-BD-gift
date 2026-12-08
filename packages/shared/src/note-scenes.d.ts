export type NoteScene='dawn'|'lantern'|'steps'|'shelter'|'tide'|'constellation';
export const noteScenes:readonly ['dawn','lantern','steps','shelter','tide','constellation'];
export function isNoteScene(value:unknown):value is NoteScene;
