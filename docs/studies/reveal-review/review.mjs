import { artworks, studies, loadImage } from './artworks.mjs';
import { createRenderer } from './renderer.mjs';
import { createReference } from './reference.mjs';
const $ = selector => document.querySelector(selector);
const media = matchMedia('(prefers-reduced-motion: reduce)');
const duration = $('#duration'), timeline = $('#timeline'), pause = $('#pause'), status = $('#status');
const grid = $('#studies'), compare = $('#compare');
let artwork = 0, progress = 0, playing = false, frame = 0, started = 0, previousFrame = 0, selected = null;
let currentDuration = Number(duration.value), switchGeneration = 0, ready = false;
const players = [];
let savedShortlist = [];
try { const saved = JSON.parse(localStorage.getItem('amal-reveal-shortlist') || '[]'); if (Array.isArray(saved)) savedShortlist = saved; } catch { /* A damaged review preference starts fresh. */ }
const shortlist = new Set(savedShortlist);
grid.innerHTML = studies.map(study => `<article class="study" data-study="${study.id}">
  <header class="study-heading"><span class="study-letter">${study.letter}</span><h2>${study.title}</h2><button type="button" data-replay="${study.id}" aria-label="Replay ${study.title}">Replay ↻</button></header>
  <div class="stage-pair"><div class="artboard reference" data-caption="CURRENT REVEAL"></div>
  <div class="artboard candidate" data-caption="${study.letter} / ${study.title.toUpperCase()}"><canvas role="img" aria-label="${study.title} motion study"></canvas></div></div>
  <div class="study-description"><p>${study.description}</p><button type="button" data-pick="${study.id}" aria-pressed="${shortlist.has(study.id)}">${shortlist.has(study.id) ? 'Shortlisted ✓' : 'Shortlist +'}</button></div>
</article>`).join('');
function render(value, force = false) {
  progress = Math.max(0, Math.min(1, value));
  for (const player of players) if (!selected || player.id === selected || force) {
    if (!force) player.progress = progress;
    player.renderer.render(force ? player.progress : progress, force);
    if (compare.checked) player.reference.render(force ? player.progress : progress);
  }
  timeline.value = String(progress * 100); $('#progress').value = Math.round(progress * 100) + '%';
  timeline.setAttribute('aria-valuetext', Math.round(progress * 100) + '% revealed');
}
function stop() { cancelAnimationFrame(frame); playing = false; pause.textContent = 'Play'; status.textContent = 'Paused. Use the timeline or press Play to continue.'; }
function tick(now) {
  if (!playing) return;
  if (now - previousFrame >= 1000 / 30) {
    previousFrame = now;
    render((now - started) / (currentDuration * 1000));
    if (progress >= 1) { stop(); status.textContent = 'Settled. Replay a study, compare the current effect, or shortlist your favourites.'; return; }
  }
  frame = requestAnimationFrame(tick);
}
function play(id = null, resume = false) {
  if (!ready || media.matches) { render(1); return; }
  stop(); selected = id;
  if (!resume || progress >= 1) render(0);
  playing = true; pause.textContent = 'Pause'; started = performance.now() - progress * currentDuration * 1000;
  status.textContent = id ? 'Playing ' + studies.find(study => study.id === id).title + '.' : 'Playing all four studies at the same speed.';
  frame = requestAnimationFrame(tick);
}
async function changeArtwork(index) {
  stop(); ready = false; const generation = ++switchGeneration;
  status.textContent = 'Loading the painting…';
  try {
    const image = await loadImage(`/studies/${artworks[index].slug}/detail.webp`);
    if (generation !== switchGeneration) return;
    artwork = index;
    for (const player of players) {
      player.renderer.setArtwork(image, artworks[index].focus); player.reference.setArtwork(artworks[index]);
      player.element.style.setProperty('--ratio', artworks[index].ratio);
      player.renderer.render(1, true);
    }
    document.querySelectorAll('[data-art]').forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.art) === index)));
    ready = true; await new Promise(requestAnimationFrame);
    if (generation !== switchGeneration) return;
    if (media.matches) { selected = null; render(1); status.textContent = 'Painting ready. Use the timeline to inspect each reveal.'; } else play();
  } catch { ready = true; status.textContent = 'The painting could not load. Choose another composition or reload the study.'; }
}
document.querySelectorAll('[data-art]').forEach(button => button.addEventListener('click', () => changeArtwork(Number(button.dataset.art))));
document.querySelectorAll('[data-replay]').forEach(button => button.addEventListener('click', () => play(button.dataset.replay)));
document.querySelectorAll('[data-pick]').forEach(button => button.addEventListener('click', () => {
  const id = button.dataset.pick; shortlist.has(id) ? shortlist.delete(id) : shortlist.add(id);
  button.setAttribute('aria-pressed', String(shortlist.has(id))); button.textContent = shortlist.has(id) ? 'Shortlisted ✓' : 'Shortlist +';
  localStorage.setItem('amal-reveal-shortlist', JSON.stringify([...shortlist]));
  status.textContent = 'Your shortlist is saved in this browser. Share the study letters with me when you are ready.';
}));
$('#replay').addEventListener('click', () => play());
pause.addEventListener('click', () => playing ? stop() : play(selected, true));
timeline.addEventListener('input', () => { stop(); selected = null; render(Number(timeline.value) / 100); });
duration.addEventListener('change', () => { currentDuration = Number(duration.value); play(); });
compare.addEventListener('change', () => { document.body.classList.toggle('comparing', compare.checked); render(progress, true); });
document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
media.addEventListener('change', () => { stop(); selected = null; render(1); });
try {
  const [fragment, image, deckle] = await Promise.all([
    fetch('/reveal.frag').then(response => response.text()),
    loadImage(`/studies/${artworks[0].slug}/detail.webp`), loadImage('/reveals/deckle.png'),
  ]);
  studies.forEach((study, index) => {
    const element = $(`[data-study="${study.id}"]`); element.style.setProperty('--ratio', artworks[0].ratio);
    players.push({ id: study.id, element, progress: 0,
      renderer: createRenderer(element.querySelector('canvas'), fragment, image, deckle, index, artworks[0].focus),
      reference: createReference(element.querySelector('.reference'), artworks[0], study.id) });
  });
  ready = true;
  if (media.matches) { render(1); status.textContent = 'Ready. Use the timeline to inspect the motion studies.'; } else play();
} catch (error) { status.textContent = 'The preview could not start. Please reload. ' + error.message; console.error(error); }
// A deterministic timeline is also available to the local screenshot review script.
window.revealReview = {
  get ready() { return ready; }, get progress() { return progress; }, get artwork() { return artwork; },
  seek(value) { stop(); selected = null; render(value, false); render(value, true); },
  changeArtwork,
  stop,
};
