// The political map through time (Timeline page). js/earth-view.js draws the globe and the flat map; this file colours the land by who held it.
// js/borders-data.js holds one picture of the world's borders per step. Nothing is stored or sent.
(function () {
  const $ = id => document.getElementById(id), D = window.BORDERS, view = D && $('plate-panel') && window.EarthView();
  const plain = () => { $('plate-panel').hidden = true; $('plate-plain').hidden = false; };
  if (!view) { if ($('plate-panel')) plain(); return; }
  const { w: W, h: H, years, names } = D, LAST = years.length - 1, RAD = Math.PI / 180, calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const say = y => y < 0 ? -y + ' BC' : y < 1000 ? 'AD ' + y : String(y), bare = n => n.replace(/^\((.*)\)$/, '$1');
  const COLOURS = [[214, 69, 65], [62, 130, 210], [88, 168, 78], [240, 170, 50], [146, 92, 190], [38, 170, 160], [232, 120, 170], [150, 105, 60], [170, 200, 70], [70, 85, 170], [245, 130, 60], [110, 195, 230], [190, 60, 120], [225, 205, 110]];
  const STORY = [
    [-3400, 'The first states', 'Cities and kingdoms appear along the rivers of Iraq and Egypt. People live almost everywhere, but few places have rulers and borders we can draw.'],
    [-2000, 'Bronze Age kingdoms', 'Egypt, the cities of Mesopotamia and their neighbours trade and fight. The Shang dynasty rises in China later in this period.'],
    [-1200, 'Collapse and recovery', 'Several kingdoms around the eastern Mediterranean fall, and the use of iron spreads.'],
    [-550, 'The Persian Empire', 'Persia grows into the largest empire the world has seen so far.'],
    [-330, 'Alexander and after', 'Alexander the Great conquers Persia. After he dies in 323 BC, his generals split the empire.'],
    [-218, 'Rome and China', 'China is united in 221 BC. Rome defeats Carthage and spreads around the Mediterranean.'],
    [100, 'Two giants', 'The Roman Empire and Han China are near their largest, at opposite ends of Asia\'s trade routes.'],
    [220, 'Empires break up', 'The Han dynasty ends, and the western Roman Empire falls in the 400s. New kingdoms take their place.'],
    [650, 'The caliphates', 'Within about a century, Arab armies build an empire that reaches from Spain to Central Asia.'],
    [950, 'Many kingdoms', 'Power is spread among many states in Europe, Africa, India, China and Southeast Asia.'],
    [1225, 'The Mongols', 'Genghis Khan and his family build the largest connected land empire in history.'],
    [1370, 'After the Mongols', 'Ming China and the Ottomans rise. In the Americas, so do the Aztecs and the Inca.'],
    [1492, 'Oceans connected', 'Spain, Portugal and then others seize land across the Americas, with a terrible loss of life there.'],
    [1650, 'Land and sea empires', 'The Qing, Mughal, Ottoman and Russian empires hold much of Asia while European trading empires spread.'],
    [1780, 'Revolutions', 'The United States, Haiti and then most of Latin America break away from European rule.'],
    [1880, 'The age of empire', 'European powers divide up nearly all of Africa and much of Asia.'],
    [1914, 'The First World War', 'The German, Austro-Hungarian, Ottoman and Russian empires all fall by the early 1920s.'],
    [1938, 'The Second World War', 'Germany, Italy and Japan seize huge areas and lose them again by 1945.'],
    [1950, 'Independence', 'Dozens of new countries replace the European empires in Asia and Africa.'],
    [1991, 'After the Soviet Union', 'Fifteen countries take its place, and the map settles into roughly today\'s shape.']];

  // ---- the snapshots, each stored as what changed since the one before ----
  const runs = Uint8Array.from(atob(D.runs), c => c.charCodeAt(0)), starts = [], held = new Uint16Array(W * H), paint = new Uint8Array(W * H * 4);
  let at = 0, now = -1, playing = 0, picked = 0, labels = [];
  const next = () => { let n = 0, s = 0, b; do { b = runs[at++]; n |= (b & 127) << s; s += 7; } while (b > 127); return n; };
  for (let i = 0; i <= LAST; i++) { starts.push(at); for (let n = 0; n < W * H;) { next(); n += next(); } }
  function apply(i) { at = starts[i]; for (let n = 0; n < W * H;) { const k = next(), len = next(); if (k) held.fill(k - 1, n, n + len); n += len; } }
  const colX = new Float32Array(W), colY = new Float32Array(W), rowC = new Float32Array(H), rowS = new Float32Array(H);
  for (let x = 0; x < W; x++) { const a = ((x + .5) / W * 360 - 180) * RAD; colX[x] = Math.cos(a); colY[x] = Math.sin(a); }
  for (let y = 0; y < H; y++) { const a = (90 - (y + .5) / H * 180) * RAD; rowC[y] = Math.cos(a); rowS[y] = Math.sin(a); }

  function colour() {
    const whole = k => names[k - 1][6], sums = new Map();
    for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
      const k = held[i], o = i * 4; if (!k) { paint[o] = paint[o + 1] = paint[o + 2] = paint[o + 3] = 0; continue; }
      let s = sums.get(k); if (!s) sums.set(k, s = [0, 0, 0, 0, -2, 0]);
      const c = rowC[y]; s[0] += c * c * colX[x]; s[1] += c * c * colY[x]; s[2] += c * rowS[y]; s[3] += c;
      // a dark line between states, a faint one between parts of the same empire
      const r = x + 1 < W ? held[i + 1] : k, d = y + 1 < H ? held[i + W] : k; let f = 1, a = .74;
      if ((r && r !== k) || (d && d !== k)) { const other = (r && r !== k && whole(r) !== whole(k)) || (d && d !== k && whole(d) !== whole(k)); f = other ? .3 : .78; a = .9; }
      else if (k === picked) { f = 1.25; a = .95; }
      const rgb = COLOURS[names[k - 1][5]]; for (let j = 0; j < 3; j++) paint[o + j] = Math.min(255, rgb[j] * f) * a; paint[o + 3] = 255 * a;
    }
    // put each name on the piece of its land nearest to the middle of it
    for (const s of sums.values()) { const n = Math.hypot(s[0], s[1], s[2]) || 1; s[0] /= n; s[1] /= n; s[2] /= n; }
    for (let y = 1, i; y < H; y += 2) for (let x = 1; x < W; x += 2) { i = y * W + x; const k = held[i]; if (!k) continue; const s = sums.get(k), d = (s[0] * colX[x] + s[1] * colY[x]) * rowC[y] + s[2] * rowS[y]; if (d > s[4]) { s[4] = d; s[5] = i; } }
    labels = [...sums].filter(([, s]) => s[4] > -2).sort((a, b) => b[1][3] - a[1][3]).map(([k, s]) => { const x = s[5] % W, y = (s[5] - x) / W; return { k, size: s[3] * (Math.PI / H) * (2 * Math.PI / W), name: bare(names[k - 1][0]), at: [rowC[y] * colX[x], rowC[y] * colY[x], rowS[y]] }; });
    view.overlay(W, H, paint);
  }
  view.paint = (pen, w, h) => {
    if (!$('plate-labels').checked && !picked) return;
    const r = view.flat ? Math.min(w / 2, h) / Math.PI : Math.min(w, h) * .46 * view.cam.zoom, put = (l, c) => { const p = view.project(l.at); if (p && p[2] > .2) view.label(l.name, p[0], p[1], c); };
    labels.filter(l => l.k === picked).forEach(l => put(l, '#ffe98a'));
    if ($('plate-labels').checked) for (const l of labels) { if (l.size * r * r < 500) break; if (l.k !== picked) put(l); }
  };

  // ---- what is being shown ----
  function tell() {
    const y = years[now], p = picked && names[picked - 1];
    $('sky-date').textContent = say(y); $('sky-time').value = now; $('sky-time').setAttribute('aria-valuetext', say(y));
    if (p) {
      $('plate-title').textContent = bare(p[0]); $('plate-words').textContent = (p[1] ? 'Part of: ' + p[1] + '. ' : '') + `On this map from ${say(p[2])} to ${say(p[3])}. `;
      if (p[4]) { const a = document.createElement('a'); a.href = 'https://en.wikipedia.org/wiki/' + encodeURIComponent(p[4].replace(/ /g, '_')); a.rel = 'noreferrer'; a.textContent = 'Read more on Wikipedia'; $('plate-words').appendChild(a); }
    } else { const s = STORY.filter(s => s[0] <= y).pop(); $('plate-title').textContent = s[1]; $('plate-words').textContent = s[2]; }
  }
  function go(i) {
    i = Math.max(0, Math.min(LAST, i)); if (i === now) return tell();
    if (i < now) { held.fill(0); now = -1; }
    while (now < i) apply(++now);
    if (picked && !held.includes(picked)) picked = 0;
    colour(); tell();
  }
  function stop() { clearInterval(playing); playing = 0; $('sky-play').textContent = 'Play ▶'; }
  function play() {
    if (playing) return stop();
    picked = 0; go(now >= LAST ? 0 : now + 1); $('sky-play').textContent = 'Pause ❚❚';
    playing = setInterval(() => { if (now >= LAST) stop(); else go(now + 1); }, +$('sky-speed').value);
  }
  view.tap = (x, y) => {
    const p = view.place(x, y); if (!p) return; stop();
    picked = held[Math.min(H - 1, Math.floor((90 - p[1]) / 180 * H)) * W + Math.min(W - 1, Math.floor((p[0] + 180) / 360 * W))]; colour(); tell();
  };

  // ---- controls ----
  $('sky-time').min = 0; $('sky-time').max = LAST;
  const jump = i => { stop(); picked = 0; go(i); };
  $('sky-time').addEventListener('input', e => jump(+e.target.value)); $('sky-rewind').addEventListener('click', () => jump(now - 1)); $('v-next').addEventListener('click', () => jump(now + 1));
  $('sky-play').addEventListener('click', play); $('sky-speed').addEventListener('change', () => { if (playing) { stop(); play(); } });
  $('plate-labels').addEventListener('change', view.redraw);
  document.querySelectorAll('[data-year]').forEach(b => b.addEventListener('click', () => { if (b.dataset.lon) { view.cam.lon = +b.dataset.lon; view.cam.lat = +b.dataset.lat; } jump(years.indexOf(+b.dataset.year)); }));
  view.canvas.addEventListener('webglcontextlost', () => { stop(); plain(); });
  view.start = { lon: 50, lat: 25, zoom: 1 }; view.reset(); stop(); go(years.indexOf(117));
})();
