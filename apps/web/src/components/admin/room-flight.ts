// A painting chosen from the sheet flies to its new places: into its wall row and onto the drawing's station.
// It rides the same view transition as a swap's glide, so the flight costs no extra code in the page.

/** Only a painting not hung anywhere yet flies in; one already on a wall glides there as part of the swap. */
export function fliesIn(slots: (string | null)[], position: number, id: string | null): boolean {
  return !!id && slots[position] !== id && !slots.includes(id);
}

const name = (element: HTMLElement, value: string) => {
  element.style.setProperty('view-transition-name', value);
  element.style.setProperty('view-transition-class', 'room-swap');
};

/**
 * Before the change, the chosen thumbnail takes the name its wall row will carry, and a twin laid over it takes the
 * station's, so the picture splits and lands in both places. Returns the clean-up to run inside the update, before
 * the new page is captured: by then the row and station carry those names, and no two elements may share one.
 */
export function prepareFlight(picture: HTMLImageElement, id: string): () => void {
  const twin = picture.cloneNode() as HTMLImageElement;
  twin.alt = '';
  twin.setAttribute('aria-hidden', 'true');
  Object.assign(twin.style, {
    position: 'absolute', left: `${picture.offsetLeft}px`, top: `${picture.offsetTop}px`,
    width: `${picture.offsetWidth}px`, height: `${picture.offsetHeight}px`, pointerEvents: 'none',
  });
  name(picture, `row-${id}`);
  name(twin, `station-${id}`);
  picture.after(twin);
  return () => {
    picture.style.removeProperty('view-transition-name');
    picture.style.removeProperty('view-transition-class');
    twin.remove();
  };
}
