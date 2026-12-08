import { artworks, loadStudies, loadImage } from './artworks.mjs';
import { revealMap } from '/shared/reveal-presets.js';
import { createRenderer } from './renderer.mjs';
import { createReference } from './reference.mjs';
import { t, percent, groupLabel, initialState } from './locale.mjs';
import { createIntroMotion } from './intro-motion.mjs';
const $ = selector => document.querySelector(selector);
const media = matchMedia('(prefers-reduced-motion: reduce)');
const duration = $('#duration'), timeline = $('#timeline'), pause = $('#pause'), status = $('#status');
const grid = $('#studies'), compare = $('#compare'), batchSelect = $('#batch');
const intro = createIntroMotion();
let artwork = 0, batch = 0, requestedArt = 0, requestedBatch = 0, progress = 0, playing = false, frame = 0, started = 0;
let previousFrame = 0, selected = null, switchGeneration = 0, ready = false, studies = [], players = [];
let currentDuration = Number(duration.value), savedShortlist = [];
try { const saved = JSON.parse(localStorage.getItem('amal-reveal-shortlist') || '[]'); if (Array.isArray(saved)) savedShortlist = saved; } catch { /* Start fresh. */ }
const legacy = { ink: 'ink-drop', rose: 'rose-unfurl', tide: 'tidal-wash', halo: 'portrait-halo' };
const shortlist = new Set(savedShortlist.map(id => legacy[id] || id));
const observer = new IntersectionObserver(entries => entries.forEach(entry => {
  const player = players.find(player => player.element === entry.target);
  if (player) { player.visible = entry.isIntersecting; if (player.visible) draw(player, player.progress); }
}));
function draw(player, value) {
  player.renderer.render(value);
  if (compare.checked) player.reference.render(value);
}
function render(value, force = false) {
  progress = Math.max(0, Math.min(1, value));
  intro.render(progress);
  for (const player of players) {
    if (!selected || player.id === selected) player.progress = progress;
    if (force || player.visible) draw(player, player.progress);
  }
  timeline.value = String(progress * 100); $('#progress').value = percent(progress);
  timeline.setAttribute('aria-valuetext', t('revealed', { value:percent(progress) }));
}
function stop() { cancelAnimationFrame(frame); playing = false; pause.textContent = t('play'); status.textContent = t('paused'); }
function tick(now) {
  if (!playing) return;
  if (now - previousFrame >= 1000 / 30) {
    previousFrame = now; render((now - started) / (currentDuration * 1000));
    if (progress >= 1) { stop(); status.textContent = t('settled'); return; }
  }
  frame = requestAnimationFrame(tick);
}
function play(id = null, resume = false) {
  if (!ready) return;
  selected = id;
  if (media.matches) { render(1, true); return; }
  stop();
  if (!resume || progress >= 1) render(0, true);
  playing = true; pause.textContent = t('pause'); started = performance.now() - progress * currentDuration * 1000;
  status.textContent = id ? t('playingOne', { name:studies.find(study => study.id === id).title }) : t('playingGroup');
  frame = requestAnimationFrame(tick);
}
function mount(visible, work) {
  observer.disconnect();
  grid.innerHTML = visible.map(study => `<article class="study" data-study="${study.id}" style="--ratio:${work.ratio}">
    <header class="study-heading"><span class="study-letter">${study.letter}</span><h2>${study.title}</h2><button type="button" data-replay="${study.id}" aria-label="${t('replayOne',{name:study.title})}">${t('replay')} ↻</button></header>
    <div class="stage-pair"><div class="artboard reference" data-caption="${t('current')}"></div>
    <div class="artboard candidate" data-caption="${study.letter} / ${study.title.toUpperCase()}"></div></div>
    <div class="study-description"><details class="study-note"><summary>${t('motionInfo')}</summary><p>${study.description}</p></details><button type="button" data-pick="${study.id}" aria-pressed="${shortlist.has(study.id)}">${t(shortlist.has(study.id) ? 'shortlisted' : 'shortlist')}</button></div>
  </article>`).join('');
  players = visible.map(study => {
    const element = $(`[data-study="${study.id}"]`);
    return { id: study.id, element, progress: 0, visible: true,
      renderer: createRenderer(element.querySelector('.candidate'), work, study),
      reference: createReference(element.querySelector('.reference'), work, study.id) };
  });
  players.forEach(player => observer.observe(player.element));
  intro.prepare(work, visible[0]);
}
async function changeSelection(index = requestedArt, nextBatch = requestedBatch) {
  if (studies.length !== 24 || !Number.isInteger(index) || !artworks[index] || !Number.isInteger(nextBatch) || nextBatch < 0 || nextBatch > 5) return;
  requestedArt = index; requestedBatch = nextBatch; stop(); ready = false;
  const generation = ++switchGeneration, work = artworks[index], visible = studies.slice(nextBatch * 4, nextBatch * 4 + 4);
  status.textContent = t('preparingMaps');
  try {
    await Promise.all([`/studies/${work.slug}/detail.webp`, '/reveals/deckle.png', `/reveals/${work.map}-arrival.png`,
      ...visible.map(study => revealMap(study.id, work.ratio))].map(loadImage));
    if (generation !== switchGeneration) return;
    mount(visible, work); artwork = index; batch = nextBatch; selected = null;
    document.querySelectorAll('[data-art]').forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.art) === index)));
    batchSelect.value = String(batch); ready = true; render(1, true);
    if (media.matches) status.textContent = t('ready'); else play();
  } catch {
    if (generation !== switchGeneration) return;
    requestedArt = artwork; requestedBatch = batch; batchSelect.value = String(batch); ready = players.length > 0;
    status.textContent = t('loadFailed');
  }
}
document.querySelectorAll('[data-art]').forEach(button => button.addEventListener('click', () => changeSelection(Number(button.dataset.art))));
batchSelect.addEventListener('change', () => changeSelection(requestedArt, Number(batchSelect.value)));
grid.addEventListener('click', event => {
  const button = event.target.closest('button'); if (!button) return;
  if (button.dataset.replay) play(button.dataset.replay);
  if (button.dataset.pick) {
    const id = button.dataset.pick; shortlist.has(id) ? shortlist.delete(id) : shortlist.add(id);
    button.setAttribute('aria-pressed', String(shortlist.has(id))); button.textContent = t(shortlist.has(id) ? 'shortlisted' : 'shortlist');
    try { localStorage.setItem('amal-reveal-shortlist', JSON.stringify([...shortlist])); status.textContent = t('shortlistSaved'); }
    catch { status.textContent = t('shortlistTemporary'); }
  }
});
$('#replay').addEventListener('click', () => play());
pause.addEventListener('click', () => playing ? stop() : play(selected, true));
timeline.addEventListener('input', () => { stop(); selected = null; render(Number(timeline.value) / 100, true); });
duration.addEventListener('change', () => { currentDuration = Number(duration.value); play(); });
compare.addEventListener('change', () => { document.body.classList.toggle('comparing', compare.checked); render(progress, true); });
document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
media.addEventListener('change', () => { stop(); selected = null; render(1, true); });
window.revealReview = {
  get ready() { return ready; }, get progress() { return progress; }, get artwork() { return artwork; }, get batch() { return batch; },
  get playing() { return playing; }, get studies() { return studies.map(({ id, letter, title }) => ({ id, letter, title })); },
  seek(value) { stop(); selected = null; render(value, true); }, changeArtwork: index => changeSelection(index),
  changeBatch: value => changeSelection(requestedArt, value), stop,
};
try {
  studies = await loadStudies();
  batchSelect.innerHTML = Array.from({ length: 6 }, (_, index) => `<option value="${index}">${groupLabel(index, studies[index * 4].letter, studies[index * 4 + 3].letter)}</option>`).join('');
  const initial = initialState(); duration.value = initial.duration; currentDuration = Number(initial.duration);
  compare.checked = initial.compare; document.body.classList.toggle('comparing', initial.compare);
  await changeSelection(initial.artwork, initial.batch);
  if (initial.progress !== null) { stop(); selected = null; render(initial.progress, true); }
} catch { status.textContent = t('startFailed'); }
