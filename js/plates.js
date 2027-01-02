// The continents moving through time (Earth page). js/earth-view.js draws the globe and the flat map; this file adds the time slider and the story.
(function () {
  const $ = id => document.getElementById(id), view = $('plate-panel') && window.EarthView();
  const plain = () => { $('plate-panel').hidden = true; $('plate-plain').hidden = false; };
  if (!view) { if ($('plate-panel')) plain(); return; }
  const OLDEST = view.oldest, calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  // What was going on: [from this many million years ago, title, words]
  const STORY = [
    [300, 'One supercontinent', 'Nearly all land is joined together as Pangaea, with one vast ocean around it.'],
    [200, 'Pangaea starts to break', 'The central Atlantic begins to open between North America and Africa.'],
    [170, 'North and south', 'A northern group, Laurasia, and a southern group, Gondwana, move apart.'],
    [130, 'The South Atlantic opens', 'South America and Africa pull away from each other. India, now breaking free, will head north.'],
    [66, 'The age of dinosaurs ends', 'An asteroid strikes what is now Mexico. India is still an island.'],
    [50, 'India meets Asia', 'The collision starts to push up the Himalayas.'],
    [34, 'Antarctica freezes', 'It now sits alone at the South Pole, and ice sheets grow.'],
    [20, 'Nearly today', 'The Red Sea opens as Arabia leaves Africa. Later, North and South America join.'],
    [0, 'Still moving', 'The plates are still moving, by a few centimetres a year.']];


  let age = 0, playing = 0, last = 0, spoken = '';
  view.paint = () => { if ($('plate-labels').checked) view.labelPlaces(); };
  function go(t) {
    age = Math.max(0, Math.min(OLDEST, t)); const n = Math.round(age), part = STORY.filter(s => s[0] >= n).pop();
    $('sky-time').value = -n; $('sky-time').setAttribute('aria-valuetext', n ? n + ' million years ago' : 'Today');
    $('sky-date').textContent = n ? n + ' million years ago' : 'Today';
    if (part[1] !== spoken) { spoken = part[1]; $('plate-title').textContent = part[1]; $('plate-words').textContent = part[2]; }
    view.age = age; view.redraw();
  }

  // ---- controls ----
  function stop() { playing = 0; $('sky-play').textContent = 'Play ▶'; $('sky-rewind').textContent = '◀ Back in time'; }
  function tick(now) {
    if (!playing) return;
    const t = age - playing * Math.min(.1, (now - last) / 1000) * $('sky-speed').value; last = now; go(t);
    if (age <= 0 && playing > 0 || age >= OLDEST && playing < 0) stop(); else requestAnimationFrame(tick);
  }
  function run(dir) {                           // 1 runs toward today, -1 runs back
    const same = playing === dir; stop(); if (same) return;
    if (dir > 0 && age <= 0) go(OLDEST); if (dir < 0 && age >= OLDEST) go(0);
    playing = dir; $(dir > 0 ? 'sky-play' : 'sky-rewind').textContent = 'Pause ❚❚'; last = performance.now(); requestAnimationFrame(tick);
  }
  function glide(to) { stop(); if (calm.matches) return go(to); const from = age, t0 = performance.now(); const id = glide.id = {}; (function step(now) { if (glide.id !== id || playing) return; const f = Math.min(1, Math.max(0, now - t0) / 1200); go(from + (to - from) * f * f * (3 - 2 * f)); if (f < 1) requestAnimationFrame(step); })(t0); }
  $('sky-time').min = -OLDEST; $('sky-time').max = 0;
  $('sky-time').addEventListener('input', e => { glide.id = 0; stop(); go(-e.target.value); });
  $('sky-play').addEventListener('click', () => run(1)); $('sky-rewind').addEventListener('click', () => run(-1)); $('sky-today').addEventListener('click', () => glide(0));
  document.querySelectorAll('[data-age]').forEach(b => b.addEventListener('click', () => glide(+b.dataset.age)));
  document.querySelectorAll('[data-step]').forEach(b => b.addEventListener('click', () => { glide.id = 0; stop(); go(Math.round(age) + +b.dataset.step); }));
  $('plate-labels').addEventListener('change', view.redraw); $('plate-tint').addEventListener('change', e => { view.tint = e.target.checked; view.redraw(); });
  view.canvas.addEventListener('webglcontextlost', () => { stop(); plain(); });
  view.tint = $('plate-tint').checked; stop(); go(0);
})();
