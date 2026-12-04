import { Injectable } from '@nestjs/common';
import { gallery, list, published, adminList } from './gallery-reads.js';
import { save, publish, reorder, remove } from './gallery-artwork-writes.js';
import { studio, editStudio, settings, letter } from './gallery-settings.js';

export { publicSettings } from './gallery-reads.js';

@Injectable()
export class GalleryService {
  studio = studio;
  editStudio = editStudio;
  gallery = gallery;
  list = list;
  published = published;
  adminList = adminList;
  save = save;
  publish = publish;
  reorder = reorder;
  remove = remove;
  settings = settings;
  letter = letter;
}
