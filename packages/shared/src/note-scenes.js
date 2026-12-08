export const noteScenes=Object.freeze(['dawn','lantern','steps','shelter','tide','constellation']);
export const isNoteScene=value=>typeof value==='string'&&noteScenes.includes(value);
