// The volcano map (Volcanoes page). js/earth-view.js draws the globe and the flat map; this file adds the volcanoes, the plate edges and the tour.
// The tour reads the eruptions straight from the list on the page, so adding one there adds it here. Nothing is stored or sent.
(function () {
  const $ = id => document.getElementById(id), D = window.VOLCANOES, view = D && $('plate-panel') && window.EarthView();
  const plain = () => { $('plate-panel').hidden = true; $('plate-plain').hidden = false; };
  if (!view) { if ($('plate-panel')) plain(); return; }
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)'), EDGE = ['rgba(255,255,255,.45)', '#ff6b5e', '#7cc4ff'];
  const spots = D.spots.map(s => ({ name: s[0], country: s[1], lon: s[2], lat: s[3], height: s[4], at: view.unit(s[2], s[3]) }));
  const edges = D.edges.map(e => { const line = []; for (let i = 1; i < e.length; i += 2) line.push(view.unit(e[i], e[i + 1])); return [e[0], line]; });
  const tour = [].map.call(document.querySelectorAll('li[data-lat]'), li => ({ li, lon: +li.dataset.lon, lat: +li.dataset.lat, size: +li.dataset.vei || 4, date: li.querySelector('.date').textContent, name: li.querySelector('strong').textContent, words: li.querySelector('p').textContent, at: view.unit(+li.dataset.lon, +li.dataset.lat) }));
  // The Ring of Fire, drawn by hand along the Pacific's edge: New Zealand, up past Japan, across to Alaska and down to Chile
  const RING = [[172, -43], [177, -38], [-176, -28], [-174, -18], [177, -14], [168, -17], [160, -9], [150, -5], [140, -3], [129, -3], [125, 6], [122, 15], [123, 24], [131, 31], [140, 36], [146, 43], [157, 51], [163, 56], [172, 53], [-178, 51], [-165, 54], [-153, 59], [-142, 60], [-132, 54], [-124, 46], [-122, 40], [-116, 32], [-106, 21], [-98, 17], [-90, 14], [-84, 10], [-77, 3], [-79, -3], [-75, -14], [-69, -20], [-68, -28], [-71, -37], [-73, -46]].map(p => view.unit(...p));
  let ring = true, now = -1, picked = null, timer = 0, flight = 0;

  // ---- drawing ----
  view.paint = (pen, w) => {
    const all = $('v-all').checked, small = w < 500;
    const trace = (line, colour, width) => {
      pen.strokeStyle = colour; pen.lineWidth = width; pen.beginPath(); let was = null;
      for (const v of line) { const p = view.project(v); if (p && was && Math.abs(p[0] - was[0]) < w / 3) pen.lineTo(p[0], p[1]); else if (p) pen.moveTo(p[0], p[1]); was = p; }
      pen.stroke();
    };
    if (ring) { pen.lineCap = 'round'; trace(RING, 'rgba(255,110,40,.22)', small ? 24 : 44); trace(RING, 'rgba(255,140,50,.28)', small ? 13 : 24); pen.lineCap = 'butt'; }
    if ($('v-edges').checked) for (const [kind, line] of edges) trace(line, EDGE[kind], kind ? 1.8 : 1.2);
    if (all) { pen.fillStyle = '#ffb347'; pen.strokeStyle = 'rgba(40,10,0,.8)'; pen.lineWidth = 0.8; for (const s of spots) { const p = view.project(s.at); if (p) { pen.beginPath(); pen.arc(p[0], p[1], small ? 1.8 : 2.6, 0, 7); pen.fill(); pen.stroke(); } } }
    tour.forEach((t, i) => { const p = i !== now && view.project(t.at); if (p) { pen.fillStyle = '#ff5040'; pen.strokeStyle = '#fff'; pen.lineWidth = 1.2; pen.beginPath(); pen.arc(p[0], p[1], small ? 3.5 : 5, 0, 7); pen.fill(); pen.stroke(); } });
    const star = picked || tour[now], p = star && view.project(star.at);
    if (p) {
      const r = 5 + (star.size || 2) * 2.2; pen.fillStyle = 'rgba(255,80,64,.35)'; pen.strokeStyle = '#ffe98a'; pen.lineWidth = 2.5;
      pen.beginPath(); pen.arc(p[0], p[1], r, 0, 7); pen.fill(); pen.stroke(); pen.fillStyle = '#ffe98a'; pen.beginPath(); pen.arc(p[0], p[1], 4, 0, 7); pen.fill();
      view.label(star.name, p[0], p[1] - r - 11, '#ffe98a');
    }
    if ($('plate-labels').checked) view.labelPlaces();
  };

  // ---- what is being shown ----
  function tell(date, title, words) { $('sky-date').textContent = date; $('plate-title').textContent = title; $('plate-words').textContent = words; }
  function fly(to) {                            // turn the globe until a place faces us
    const id = ++flight, from = { ...view.cam }, lat = Math.max(-60, Math.min(60, to.lat)), turn = view.wrap(to.lon - from.lon), t0 = performance.now();
    if (view.flat) { view.redraw(); return; }
    if (calm.matches) { view.cam.lon = to.lon; view.cam.lat = lat; view.redraw(); return; }
    (function step(t) { if (id !== flight) return; const f = Math.min(1, Math.max(0, t - t0) / 1100), s = f * f * (3 - 2 * f); view.cam.lon = view.wrap(from.lon + turn * s); view.cam.lat = from.lat + (lat - from.lat) * s; view.redraw(); if (f < 1) requestAnimationFrame(step); })(t0);
  }
  view.moved = () => { flight++; };
  function show(i) {
    now = Math.max(0, Math.min(tour.length - 1, i)); picked = null; ring = false; const t = tour[now];
    $('sky-time').value = now; $('sky-time').setAttribute('aria-valuetext', t.date + ', ' + t.name); tell(t.date, t.name, t.words); fly(t);
  }
  function stop() { clearInterval(timer); timer = 0; $('sky-play').textContent = 'Play the tour ▶'; }
  function play() {
    if (timer) return stop();
    show(now >= tour.length - 1 ? 0 : now + 1); $('sky-play').textContent = 'Pause ❚❚';
    timer = setInterval(() => { if (now >= tour.length - 1) stop(); else show(now + 1); }, $('sky-speed').value * 1000);
  }
  view.tap = (x, y) => {
    let best = null, near = 16;
    const look = (s, pull) => { const p = view.project(s.at), d = p ? Math.hypot(p[0] - x, p[1] - y) - pull : 99; if (d < near) { near = d; best = s; } };
    if ($('v-all').checked) spots.forEach(s => look(s, 0)); tour.forEach(t => look(t, 4));
    if (!best) return; stop();
    if (best.li) return show(tour.indexOf(best));
    picked = best; ring = false; const h = best.height;
    tell(best.country || 'Volcano', best.name, h === null ? 'No height is listed for this one.' : h < 0 ? `Under the sea. Its top is about ${Math.abs(h).toLocaleString('en-CA')} m below the surface.` : `About ${h.toLocaleString('en-CA')} m high.`); view.redraw();
  };

  function showRing() {
    stop(); ring = true; picked = null; now = -1; $('sky-time').value = 0;
    tell('Around the Pacific Ocean', 'The Ring of Fire', 'The plate edges under the orange band hold most of the active volcanoes on land and most of the strongest earthquakes. Tap a dot to see its name, or play the tour of big eruptions.');
    if (view.flat) view.cam.lon = view.start.lon; fly(view.start);
  }

  // ---- controls ----
  $('v-ring').addEventListener('click', showRing);
  $('sky-time').min = 0; $('sky-time').max = tour.length - 1;
  $('sky-time').addEventListener('input', e => { stop(); show(+e.target.value); });
  $('sky-rewind').addEventListener('click', () => { stop(); show(now - 1); }); $('v-next').addEventListener('click', () => { stop(); show(now + 1); });
  $('sky-play').addEventListener('click', play); $('sky-speed').addEventListener('change', () => { if (timer) { stop(); play(); } });
  for (const id of ['v-all', 'v-edges', 'plate-labels']) $(id).addEventListener('change', view.redraw);
  tour.forEach((t, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'tag'; b.textContent = 'Show on the map'; b.addEventListener('click', () => { stop(); show(i); $('plate-panel').scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' }); }); t.li.lastElementChild.appendChild(b); });
  view.canvas.addEventListener('webglcontextlost', () => { stop(); plain(); });
  view.start = { lon: -170, lat: 8, zoom: 1 }; view.reset(); showRing();
})();
