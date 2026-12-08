import { revealReach } from '/shared/reveal-curves.js';
import { revealMap } from '/shared/reveal-presets.js';
import { t } from './locale.mjs';
// Production arrival maps encode 1 - field, giving clamp(14 * (reach - field)).
export function createRenderer(container, work, study, scope = '') {
  const id = `flow-${scope}${study.id}`;
  container.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label="${t('studyLabel',{name:study.title})}">
    <defs><mask id="${id}-deckle"><image href="/reveals/deckle.png" width="100" height="100"/></mask>
    <filter id="${id}-wash" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
    <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  1 0 0 0 0"/>
    <feComponentTransfer><feFuncA type="linear" slope="14" intercept="-14"/></feComponentTransfer></filter>
    <mask id="${id}-arrival"><image href="${revealMap(study.id, work.ratio)}" width="100" height="100" filter="url(#${id}-wash)"/></mask></defs>
    <g mask="url(#${id}-deckle)"><image class="flow-art" href="/studies/${work.slug}/detail.webp" width="100" height="100" preserveAspectRatio="none" mask="url(#${id}-arrival)"/></g></svg>`;
  const alpha = container.querySelector('feFuncA'), image = container.querySelector('.flow-art');
  return {
    render(progress) {
      alpha.setAttribute('intercept', String(-14 + 14 * revealReach(study.curve, progress)));
      image.setAttribute('mask', progress >= .999 ? '' : `url(#${id}-arrival)`);
    },
  };
}
