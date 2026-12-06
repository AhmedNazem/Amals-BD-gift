'use client';
import { type RefObject } from 'react';
import { localePath, pick } from '@/lib/locale';
import { enterCatalogAddress } from './catalog-address';
import type { Room } from '@/lib/journey';
import type { GalleryData, Artwork, Language } from '@amal/shared';
import { ArtworkDetail } from '../artwork-detail';
import { artworkNeighbors } from '@/lib/artwork-neighbors';
import { InkMenu } from './ink-menu';
import { ArtistPlaque } from './artist-plaque';

type OverlayProps = {
  dialog: RefObject<HTMLDivElement | null>;
  menu: boolean;
  room: Room;
  music: {enabled: boolean; toggle: () => void};
  data: GalleryData;
  setMenu: (open: boolean) => void;
  select: (slug: string, control?: string) => void;
  changeRoom: (room: Room) => void;
  setFallback: (show: boolean) => void;
  selected: Artwork | null;
  lang: Language;
  index: number;
  preview: boolean;
  closeWork: () => void;
};

export function GalleryOverlays({
  dialog, menu, room, music, data, setMenu, select, changeRoom, setFallback,
  selected, lang, index, preview, closeWork,
}: OverlayProps) {
  return (
      <div ref={dialog}>
        <ArtistPlaque settings={data.settings} lang={lang} />
        {menu && (
          <div hidden={!!selected}><InkMenu
            room={room}
            music={music}
            artworks={data.artworks}
            settings={data.settings}
            onClose={() => setMenu(false)}
            onSelect={(slug) => select(slug, `menu-work-${slug}`)}
            onRoom={(destination) => {
              setMenu(false);
              changeRoom(destination);
            }}
            onCatalog={() => {
              enterCatalogAddress(localePath(lang, '/catalog'));
              setMenu(false);
              setFallback(true);
            }}
          /></div>
        )}
        {selected && (
          <div
            className="detail-dialog"
            role="dialog"
            aria-modal="true"
            aria-label={pick(lang, selected.title, selected.titleAr)}
          >
            <ArtworkDetail
              art={selected}
              settings={data.settings}
              overlay
              preview={preview}
              onClose={closeWork}
              onNeighbor={(slug) => select(slug)}
              neighbors={artworkNeighbors(data.artworks, index)}
            />
          </div>
        )}
      </div>
  );
}
