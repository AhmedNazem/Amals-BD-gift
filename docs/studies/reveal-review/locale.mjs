const address = new URL(location.href);
export const lang = address.searchParams.get('lang') === 'ar' ? 'ar' : 'en';
document.documentElement.lang = lang;
document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
const response = await fetch(`/locales/${lang}.json`);
if (!response.ok) throw new Error('Review language unavailable.');
const copy = await response.json();
export function t(key, values = {}) {
  return Object.entries(values).reduce((text, [name, value]) => text.replaceAll(`{${name}}`, String(value)), copy[key] || key);
}
const numbers = new Intl.NumberFormat(lang, { maximumFractionDigits:1 });
const percentages = new Intl.NumberFormat(lang, { style:'percent', maximumFractionDigits:0 });
export const number = value => numbers.format(value);
export const percent = value => percentages.format(value);
export const groupLabel = (index, first, last) => t('batch', { number:number(index + 1), letters:`\u2066${first}–${last}\u2069` });
document.title = t('pageTitle');
document.querySelectorAll('[data-copy]').forEach(node => { node.textContent = t(node.dataset.copy); });
document.querySelectorAll('[data-copy-label]').forEach(node => { node.setAttribute('aria-label', t(node.dataset.copyLabel)); });
document.querySelectorAll('#duration option').forEach(node => { node.textContent = t('seconds', { value:number(Number(node.value)) }); });
const link = document.querySelector('#language-switch');
const other = lang === 'ar' ? 'en' : 'ar';
link.lang = other; link.hreflang = other;
function aim() {
  const target = new URL(location.href), review = window.revealReview;
  target.searchParams.set('lang', other);
  if (review?.ready) {
    target.searchParams.set('art', review.artwork); target.searchParams.set('batch', review.batch);
    target.searchParams.set('progress', review.progress.toFixed(4));
    target.searchParams.set('duration', document.querySelector('#duration').value);
    target.searchParams.set('compare', document.querySelector('#compare').checked ? '1' : '0');
  }
  link.href = target.href;
}
aim(); ['pointerdown','focus','click'].forEach(event => link.addEventListener(event, aim));
export function initialState() {
  const integer = (key, max) => Math.min(max, Math.max(0, Number.parseInt(address.searchParams.get(key), 10) || 0));
  const duration = address.searchParams.get('duration');
  return { artwork:integer('art',2), batch:integer('batch',5), compare:address.searchParams.get('compare') === '1',
    duration:['3.4','5.4','7.4'].includes(duration) ? duration : '5.4',
    progress:address.searchParams.has('progress') ? Math.min(1, Math.max(0, Number(address.searchParams.get('progress')) || 0)) : null };
}
