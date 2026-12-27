// The sky in motion: a small 3D view drawn on a canvas, with no 3D library so it also works when the page is opened from disk.
// Positions are kept in fixed J2000 axes and turned to the ecliptic of the date being shown.
const Sky = (function () {
  const node = typeof module !== 'undefined';
  const A = node ? require('./vendor/astronomy-engine-2.1.19.min.js') : Astronomy;
  const C = node ? require('./chart-core.js') : ChartCore;
  const DAY = 864e5, YEAR = 365.25;
  const PLANETS = {      // colour, dot size (not to scale), orbit in days, days of path shown each side
    Mercury: ['#c9b79c', 4, 87.97, 180], Venus: ['#ffe0a3', 6, 224.7, 400], Earth: ['#58a6ff', 6, 365.26, 0], Mars: ['#ff8a65', 5, 686.98, 460],
    Jupiter: ['#e8b98a', 10, 4332.6, 600], Saturn: ['#e3cf8f', 9, 10759, 600], Uranus: ['#8fe3e0', 7, 30688, 800], Neptune: ['#7da2ff', 7, 60195, 800], Pluto: ['#c8a2c8', 4, 90560, 800] };
  const STYLE = { ...PLANETS, Sun: ['#ffd54a', 12], Moon: ['#d0d7de', 4] };
  const ALIGN = { Conjunction: '#f2cc60', Opposition: '#ff7b72' };
  const ORB = 8;         // same as the chart

  // ---- positions ----
  const xyz = v => [v.x, v.y, v.z];
  const helio = (b, ms) => xyz(A.HelioVector(b, new Date(ms)));
  const geo = (b, ms) => xyz(A.GeoVector(b, new Date(ms), true));
  function frame(ms) {   // J2000 equator to the ecliptic and equinox of date, matching the chart's signs
    const m = A.Rotation_EQJ_ECT(new Date(ms)).rot;
    return v => [0, 1, 2].map(j => m[0][j] * v[0] + m[1][j] * v[1] + m[2][j] * v[2]);
  }
  const lonOf = v => C.mod(Math.atan2(v[1], v[0]) * 180 / Math.PI);

  const orbits = {};
  function orbit(b) {
    if (!orbits[b]) { const T = PLANETS[b][2] * DAY, t0 = Date.UTC(2000, 0, 1) - T / 2; orbits[b] = Array.from({ length: 180 }, (_, i) => helio(b, t0 + T * i / 180)); }
    return orbits[b];
  }
  const samples = {};
  function path(b, ms) { // apparent path around the shown date; samples sit on a fixed grid so dragging can reuse them
    const span = PLANETS[b][3], step = Math.max(1, Math.round(span / 200)), s = samples[b] || (samples[b] = new Map());
    if (s.size > 20000) s.clear();
    const mid = Math.round(ms / DAY / step), n = Math.round(span / step), out = [];
    for (let k = mid - n; k <= mid + n; k++) { if (!s.has(k)) s.set(k, geo(b, k * step * DAY)); out.push(s.get(k)); }
    return out;
  }
  function skyAt(ms) {
    const R = frame(ms), at = {}, lon = {}, back = [];
    C.BODIES.forEach(b => {
      at[b] = R(geo(b, ms)); lon[b] = lonOf(at[b]);
      if (C.diff(lonOf(R(geo(b, ms + DAY / 4))), lonOf(R(geo(b, ms - DAY / 4)))) < 0) back.push(b);
    });
    const aligned = [];
    C.BODIES.forEach((a, i) => C.BODIES.slice(i + 1).forEach(b => {
      const sep = Math.abs(C.diff(lon[a], lon[b]));
      if (sep <= ORB) aligned.push({ a, b, name: 'Conjunction', off: sep });
      else if (180 - sep <= ORB) aligned.push({ a, b, name: 'Opposition', off: 180 - sep });
    }));
    return { R, at, lon, back, aligned: aligned.sort((x, y) => x.off - y.off) };
  }
  if (node) return { skyAt, orbit, path, helio, geo, frame, lonOf };

  // ---- view state ----
  const $ = id => document.getElementById(id);
  const canvas = $('sky'), g = canvas.getContext('2d');
  const START = { sun: { yaw: -0.5, pitch: 0.95 }, earth: { yaw: 0, pitch: 1.35 } };
  let birth = null, today = 0, ms = 0, lo = 0, hi = 0, tz = 'UTC', view = 'sun', cam = { ...START.sun, zoom: 1 }, queued = false, busy = new Map();
  let playing = 0, dir = 1, textAt = 0, lastSpot = {};

  // ---- time: ms is the moment shown, lo to hi is what the slider covers ----
  const speed = () => +$('sky-speed').value;            // days per second
  const monthYear = t => new Date(t).toLocaleDateString('en-CA', { timeZone: 'UTC', year: 'numeric', month: 'short' });
  function fitSlider(fresh) {
    const span = $('sky-range').value, life = span === 'life';
    if (life && fresh) { lo = Math.min(birth, today); hi = Math.max(birth, today) + 10 * YEAR * DAY; }
    if (life) { if (ms < lo) lo = ms - 10 * YEAR * DAY; if (ms > hi) hi = ms + 10 * YEAR * DAY; }
    else if (fresh || ms < lo || ms > hi) { lo = ms - span * YEAR * DAY; hi = ms + span * YEAR * DAY; }   // moves along with the date, so playing never runs out of slider
    const t = $('sky-time');
    t.min = Math.floor((lo - today) / DAY); t.max = Math.ceil((hi - today) / DAY); t.value = Math.round((ms - today) / DAY);
    $('sky-from').textContent = monthYear(lo); $('sky-to').textContent = monthYear(hi);
  }
  function go(t, fresh) {
    const first = Math.min(birth, today) - 100 * YEAR * DAY, last = Math.max(birth, today) + 100 * YEAR * DAY;
    ms = Math.max(first, Math.min(last, t));
    fitSlider(fresh); redraw();
    return ms === t;
  }
  function label() { $('sky-play').textContent = playing && dir > 0 ? 'Pause' : 'Play \u25b6'; $('sky-rewind').textContent = playing && dir < 0 ? 'Pause' : '\u25c0 Rewind'; }
  function stop() { if (playing) cancelAnimationFrame(playing); playing = 0; label(); redraw(); }
  function play(way) {
    if (playing && dir === way) return stop();
    stop(); dir = way;
    let last = performance.now();
    const tick = now => {
      const more = go(ms + dir * Math.min(now - last, 100) / 1000 * speed() * DAY);
      last = now;
      if (!more) return stop();
      playing = requestAnimationFrame(tick);
    };
    playing = requestAnimationFrame(tick); label();
  }
  function redraw() { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; if (birth !== null) draw(); }); } }

  // ---- drawing ----
  function draw() {
    const w = canvas.clientWidth, h = canvas.clientHeight, dpr = window.devicePixelRatio || 1;
    if (!w || !h) return;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
    const sky = skyAt(ms), R = sky.R, blur = playing && speed() > 7, real = $('sky-real').checked, earthView = view === 'earth';
    const size = Math.min(w, h) / 2 * 0.86 * cam.zoom, [cy, sy, cp, sp] = [Math.cos(cam.yaw), Math.sin(cam.yaw), Math.cos(cam.pitch), Math.sin(cam.pitch)];

    // The Moon circles Earth every month, so at high speed it would only flicker
    if (blur) sky.aligned = sky.aligned.filter(x => x.a !== 'Moon' && x.b !== 'Moon');

    // Distances are squeezed so the inner planets can be seen; directions stay true
    const squeeze = r => real ? r / 50 : Math.log(1 + r / 0.25) / Math.log(1 + 50 / 0.25);
    const place = v => { const r = Math.hypot(...v) || 1e-9, k = squeeze(r) / r; return [v[0] * k, v[1] * k, v[2] * k]; };
    const project = p => {
      const x = p[0] * cy - p[1] * sy, y = p[0] * sy + p[1] * cy;
      const up = y * sp + p[2] * cp, depth = p[2] * sp - y * cp, f = 1 / (1 - depth * 0.18);
      return [w / 2 + x * size * f, h / 2 - up * size * f, depth];
    };
    const stroke = (pts, colour, width, dash, close) => {
      g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
      if (close) g.closePath();
      g.setLineDash(dash || []); g.strokeStyle = colour; g.lineWidth = width; g.stroke(); g.setLineDash([]);
    };

    const bodies = [];
    if (earthView) {
      const ring = (r, a) => { const t = a * Math.PI / 180; return project([r * Math.cos(t), r * Math.sin(t), 0]); };
      [1.0, 1.13].forEach(r => stroke(Array.from({ length: 120 }, (_, i) => ring(r, i * 3)), '#484f58', 1, null, true));
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = `${w < 500 ? 10 : 12}px "Segoe UI", sans-serif`; g.fillStyle = '#8b949e';
      C.SIGNS.forEach((s, i) => { stroke([ring(1, i * 30), ring(1.13, i * 30)], '#484f58', 1); const p = ring(1.065, i * 30 + 15); g.fillText(w < 500 ? s.slice(0, 3) : s, p[0], p[1]); });
      const chosen = $('sky-path').value;
      (chosen === 'all' ? Object.keys(PLANETS).filter(b => b !== 'Earth') : chosen ? [chosen] : []).forEach(b => {
        const pts = path(b, ms).map(R), lons = pts.map(lonOf), scr = pts.map(p => project(place(p)));
        // Join points into runs so forward and backward stretches get their own style
        let from = 0, was = null;
        for (let i = 1; i <= pts.length; i++) {
          const now = i < pts.length ? C.diff(lons[i], lons[i - 1]) < 0 : null;
          if (was !== null && now !== was) { stroke(scr.slice(from, i), was ? '#ff9e4a' : STYLE[b][0] + '99', was ? 3 : 1.5); from = i - 1; }
          was = now;
        }
      });
      bodies.push(['Earth', [0, 0, 0]]);
      C.BODIES.filter(b => !(blur && b === 'Moon')).forEach(b => {
        const v = sky.at[b], r = Math.hypot(...v);
        bodies.push([b, b === 'Moon' ? v.map(x => x / r * 0.09 / Math.max(1, cam.zoom)) : place(v)]);   // the Moon is too close to show at any scale
      });
    } else {
      Object.keys(PLANETS).forEach(b => { stroke(orbit(b).map(v => project(place(R(v)))), STYLE[b][0] + '66', 1, null, true); bodies.push([b, place(R(helio(b, ms)))]); });
      bodies.push(['Sun', [0, 0, 0]]);
    }

    const where = Object.fromEntries(bodies.map(([b, p]) => [b, project(p)]));
    if ($('sky-lines').checked) sky.aligned.forEach(({ a, b, name }) => {
      if (!where[a] || !where[b]) return;
      const dash = name === 'Opposition' ? [8, 5] : null;
      stroke([where[a], where.Earth, where[b]], ALIGN[name], 1.8, dash);
      if (name === 'Conjunction') stroke([where[a], where[b]], ALIGN[name], 1.8);
    });

    const boxes = [];
    g.font = '12px "Segoe UI", sans-serif'; g.textBaseline = 'middle'; g.textAlign = 'left';
    const order = bodies.map(([b]) => b).sort((a, b) => where[a][2] - where[b][2]);
    order.forEach(b => {
      const [x, y] = where[b], r = STYLE[b][1];
      if (b === 'Sun') { const glow = g.createRadialGradient(x, y, r / 2, x, y, r * 2.4); glow.addColorStop(0, '#ffd54acc'); glow.addColorStop(1, '#ffd54a00'); g.fillStyle = glow; g.beginPath(); g.arc(x, y, r * 2.4, 0, 7); g.fill(); }
      g.fillStyle = STYLE[b][0]; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
      if (b === 'Saturn') { g.strokeStyle = STYLE[b][0]; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, r * 1.8, r * 0.6, -0.3, 0, 7); g.stroke(); }
      boxes.push([x - r, y - r, x + r, y + r]);
    });
    order.reverse().forEach(b => {   // nearest planets get first pick of label space
      const [x, y] = where[b], r = STYLE[b][1] + (b === 'Saturn' ? 9 : 4), tw = g.measureText(b).width;
      const spots = [[x + r, y], [x - r - tw, y], [x - tw / 2, y - r - 6], [x - tw / 2, y + r + 6], [x + r, y - 13], [x + r, y + 13], [x - r - tw, y - 13], [x - r - tw, y + 13]];
      const clear = ([l, m]) => !boxes.some(q => l < q[2] && l + tw > q[0] && m - 7 < q[3] && m + 7 > q[1]);
      const kept = lastSpot[b] || 0, at = clear(spots[kept]) ? kept : Math.max(0, spots.findIndex(clear));   // stay put if possible, so names do not jump about
      const free = spots[lastSpot[b] = at];
      boxes.push([free[0], free[1] - 7, free[0] + tw, free[1] + 7]);
      g.lineWidth = 3; g.strokeStyle = '#0d1117'; g.strokeText(b, ...free); g.fillStyle = '#e6edf3'; g.fillText(b, ...free);
    });
    // While playing, the words change once a second so they can be read
    const now = performance.now();
    if (!playing || now - textAt >= 1000) { textAt = now; describe(sky); }
  }

  const the = b => (b === 'Sun' || b === 'Moon' ? 'the ' + b : b);
  function describe(sky) {
    const isToday = ms === today;
    const d = new Date(ms + (isToday ? 0 : C.offsetAt(ms, tz))).toLocaleDateString('en-CA', { timeZone: isToday ? undefined : 'UTC', year: 'numeric', month: 'long', day: 'numeric' });
    const n = Math.round(Math.abs(ms - birth) / DAY), y = Math.floor(n / YEAR), rest = Math.round(n - y * YEAR);
    const gap = [y && `${y} year${y > 1 ? 's' : ''}`, rest && `${rest} day${rest > 1 ? 's' : ''}`].filter(Boolean).join(', ');
    const note = (isToday ? 'today, ' : '') + (n ? `${gap} ${ms < birth ? 'before' : 'after'} birth` : 'birth date');
    $('sky-date').textContent = `${d} (${note})`;
    $('sky-time').setAttribute('aria-valuetext', $('sky-date').textContent);
    $('sky-back').textContent = sky.back.length ? `Moving backward (retrograde) as seen from Earth: ${sky.back.join(', ')}.` : 'No planets are moving backward (retrograde) on this date.';
    $('sky-aligned').replaceChildren(...(sky.aligned.length ? sky.aligned.map(x => {
      const s = `${the(x.a)} and ${the(x.b)} ${x.name === 'Conjunction' ? 'close together' : 'opposite each other'} (${x.name.toLowerCase()}, off by ${x.off.toFixed(1)}\u00b0)`;
      return Object.assign(document.createElement('li'), { textContent: s[0].toUpperCase() + s.slice(1) });
    }) : [Object.assign(document.createElement('li'), { textContent: 'None on this date.' })]));
  }

  // ---- controls ----
  function setView(v) {
    view = v; cam = { ...START[v], zoom: 1 };
    $('sky-path-row').hidden = v !== 'earth';
    $('sky-help').textContent = v === 'earth'
      ? 'Earth is in the middle and the outer ring is the zodiac, so on your birth date this is the same sky as the chart wheel. Orange stretches of a path are where that planet appears to move backward.'
      : 'Real orbits around the Sun, seen from above the north side. Planets seem to go backward when Earth passes them, or when they pass Earth; switch to "From Earth" to see the loops.';
    redraw();
  }
  const zoom = k => { cam.zoom = Math.max(0.5, Math.min(60, cam.zoom * k)); redraw(); };
  const turn = (dx, dy) => { cam.yaw += dx; cam.pitch = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, cam.pitch + dy)); redraw(); };

  document.querySelectorAll('input[name=sky-view]').forEach(r => { r.onchange = () => setView(r.value); });
  $('sky-time').oninput = () => { stop(); ms = today + $('sky-time').value * DAY; redraw(); };
  $('sky-range').onchange = () => go(ms, true);
  document.querySelectorAll('[data-step]').forEach(b => { b.onclick = () => { stop(); go(ms + b.dataset.step * DAY); }; });
  $('sky-today').onclick = () => { stop(); go(today, true); };
  $('sky-birth').onclick = () => { stop(); go(birth, true); };
  $('sky-play').onclick = () => play(1);
  $('sky-rewind').onclick = () => play(-1);
  ['sky-real', 'sky-lines', 'sky-path'].forEach(id => { $(id).onchange = redraw; });
  $('sky-in').onclick = () => zoom(1.4); $('sky-out').onclick = () => zoom(1 / 1.4); $('sky-reset').onclick = () => setView(view);

  canvas.onpointerdown = e => { canvas.setPointerCapture(e.pointerId); busy.set(e.pointerId, [e.clientX, e.clientY]); };
  canvas.onpointermove = e => {
    const was = busy.get(e.pointerId); if (!was) return;
    const now = [e.clientX, e.clientY];
    if (busy.size === 1) turn((now[0] - was[0]) * 0.008, (now[1] - was[1]) * 0.008);
    else { const other = [...busy].find(([id]) => id !== e.pointerId)[1], len = p => Math.hypot(p[0] - other[0], p[1] - other[1]); if (len(was) > 5) zoom(len(now) / len(was)); }
    busy.set(e.pointerId, now);
  };
  canvas.onpointerup = canvas.onpointercancel = e => busy.delete(e.pointerId);
  // The wheel zooms only once the picture has been clicked, so scrolling the page never gets stuck on it
  canvas.addEventListener('wheel', e => { if (document.activeElement === canvas) { e.preventDefault(); zoom(Math.exp(-e.deltaY * 0.0015)); } }, { passive: false });
  canvas.onkeydown = e => {
    const act = { ArrowLeft: () => turn(-0.1, 0), ArrowRight: () => turn(0.1, 0), ArrowUp: () => turn(0, -0.1), ArrowDown: () => turn(0, 0.1), '+': () => zoom(1.2), '=': () => zoom(1.2), '-': () => zoom(1 / 1.2) }[e.key];
    if (act) { e.preventDefault(); act(); }
  };
  new ResizeObserver(redraw).observe(canvas);

  function show(utc, zone) { stop(); birth = utc; today = Date.now(); tz = zone; $('sky-range').value = 'life'; setView(document.querySelector('input[name=sky-view]:checked').value); go(today, true); }
  function clear() { stop(); birth = null; g.clearRect(0, 0, canvas.width, canvas.height); ['sky-date', 'sky-back', 'sky-aligned', 'sky-from', 'sky-to'].forEach(id => $(id).replaceChildren()); }
  return { show, stop, clear };
})();
if (typeof module !== 'undefined') module.exports = Sky;
