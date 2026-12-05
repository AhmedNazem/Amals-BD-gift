'use client';
import type { GalleryData } from '@amal/shared';
import { Catalog } from './catalog';
import { ArtworkInspection } from './artwork-inspection';
import { useGalleryRuntime } from './gallery/use-gallery-runtime';
import { useGallerySelection } from './gallery/use-gallery-selection';
import { useGalleryDialogFocus } from './gallery/use-gallery-dialog-focus';
import { artworkNeighbors } from '@/lib/artwork-neighbors';

const stayInCatalog = () => {};

export function CatalogBrowser({ data }: { data: GalleryData }) {
  const controls = useGalleryRuntime('gallery');
  const { selected, selectedSlug, index, select, closeWork } = useGallerySelection(
    data.artworks, undefined, true, controls, stayInCatalog,
  );
  const dialog = useGalleryDialogFocus(!!selected, false, selectedSlug);
  const neighbors = artworkNeighbors(data.artworks, index);
  return <>
    <div hidden={!!selected}><Catalog data={data} onOpen={select}/></div>
    <div ref={dialog}>
      {selected && <div className="detail-dialog" role="dialog" aria-modal="true"
        aria-label={selected.title} onKeyDown={event => {
          if (event.key === 'Escape') closeWork();
          if (event.target instanceof HTMLElement && event.target.closest('input,textarea,select')) return;
          const work = event.key === 'ArrowLeft' ? neighbors.previous : event.key === 'ArrowRight' ? neighbors.next : null;
          if (work) { event.preventDefault(); select(work.slug); }
        }}>
        <ArtworkInspection art={selected} settings={data.settings} onClose={closeWork}
          onNeighbor={select} neighbors={neighbors}/>
      </div>}
    </div>
  </>;
}
