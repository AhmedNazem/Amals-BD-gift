'use client';
import { type RefObject } from 'react';
import type { Room } from '@/lib/journey';
import type { GalleryData, Artwork, Language } from '@amal/shared';
import { ArtworkDetail } from '../artwork-detail';
import { InkMenu } from './ink-menu';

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
  exitExhibition: () => void;
};

export function GalleryOverlays({
  dialog, menu, room, music, data, setMenu, select, changeRoom, setFallback,
  selected, lang, index, preview, closeWork, exitExhibition,
}: OverlayProps) {
  return (
      <div ref={dialog}>
        {menu && (
          <InkMenu
            room={room}
            music={music}
            artworks={data.artworks}
            settings={data.settings}
            onClose={() => setMenu(false)}
            onSelect={(slug) => select(slug, 'open-menu')}
            onRoom={(destination) => {
              setMenu(false);
              changeRoom(destination);
            }}
            onCatalog={() => {
              setMenu(false);
              setFallback(true);
            }}
          />
        )}
        {selected && (
          <div
            className="detail-dialog"
            role="dialog"
            aria-modal="true"
            aria-label={lang === 'ar' ? selected.titleAr : selected.title}
          >
            <ArtworkDetail
              art={selected}
              settings={data.settings}
              overlay
              preview={preview}
              onClose={closeWork}
              onExitExhibition={exitExhibition}
              onNeighbor={(slug) => select(slug)}
              neighbors={{ previous: data.artworks[index - 1], next: data.artworks[index + 1] }}
            />
          </div>
        )}
      </div>
  );
}
