// Mirrors PaperPreview's current masks, threshold curve and permanent deckled edge.
import { t } from './locale.mjs';
export function createReference(container, art, id) {
  container.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label="${t('currentLabel')}">
    <defs><mask id="deckle-${id}"><image href="/reveals/deckle.png" width="100" height="100"/></mask>
    <filter id="wash-${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
    <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  1 0 0 0 0"/>
    <feComponentTransfer><feFuncA type="linear" slope="14" intercept="-14"/></feComponentTransfer></filter>
    <mask id="arrival-${id}"><image class="reference-map" width="100" height="100" filter="url(#wash-${id})"/></mask></defs>
    <g mask="url(#deckle-${id})"><image class="reference-art" width="100" height="100" preserveAspectRatio="none" mask="url(#arrival-${id})"/></g></svg>`;
  const image = container.querySelector('.reference-art'), map = container.querySelector('.reference-map');
  const alpha = container.querySelector('feFuncA');
  function setArtwork(work) {
    image.setAttribute('href', `/studies/${work.slug}/detail.webp`);
    map.setAttribute('href', `/reveals/${work.map}-arrival.png`);
  }
  setArtwork(art);
  return {
    setArtwork,
    render(progress) {
      const times = [0,.14,.4,.68,1], values = [-14,-14,-10,-5,1];
      let index = times.findIndex((time, i) => i > 0 && progress <= time); if (index < 1) index = 4;
      const fraction = (progress - times[index-1]) / (times[index] - times[index-1]);
      alpha.setAttribute('intercept', String(values[index-1] + (values[index]-values[index-1])*fraction));
      image.setAttribute('mask', progress >= .999 ? '' : `url(#arrival-${id})`);
    },
  };
}
