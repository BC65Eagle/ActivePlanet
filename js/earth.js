// Earth, Moon and Sun (earth-moon-sun.html): one scene drawn on a canvas, seen either as the whole year's orbit or close up on Earth and the Moon.
// Same controls as js/sky.js. Positions, tilt and season dates come from Astronomy Engine and are worked out in the browser; nothing is stored or sent.
// Axes are the ecliptic of the date shown: x points to the March equinox, z to the north side of Earth's orbit. Lengths are in astronomical units.
(function () {
  const A = Astronomy;
  const RAD = Math.PI / 180, DAY = 864e5, YEAR = 365.25, MONTH = 27.32;
  const LIMIT = 100 * YEAR * DAY;               // how far from today you can go
  const mod = x => ((x % 360) + 360) % 360;
  const EARTH = 0.055, MOON = 0.015, RING = 0.13, GHOST = 0.034, SUN = 0.09;   // drawn sizes, not to scale
  // In the order they fall in a calendar year; lon is Earth's place on its orbit, colour is the season that follows
  const EVENTS = [
    { key: 'mar_equinox', name: 'Spring equinox', season: 'Spring', south: 'fall', lon: 180, colour: '#5ad592' },
    { key: 'jun_solstice', name: 'Summer solstice', season: 'Summer', south: 'winter', lon: 270, colour: '#f2cc60' },
    { key: 'sep_equinox', name: 'Fall equinox', season: 'Fall', south: 'spring', lon: 0, colour: '#ff9e4a' },
    { key: 'dec_solstice', name: 'Winter solstice', season: 'Winter', south: 'summer', lon: 90, colour: '#7cc4ff' }];

  // ---- positions ----
  function frame(ms) {
    const m = A.Rotation_EQJ_ECT(new Date(ms)).rot;
    return v => [0, 1, 2].map(j => m[0][j] * v.x + m[1][j] * v.y + m[2][j] * v.z);
  }
  const helio = ms => A.HelioVector('Earth', new Date(ms));
  const moonAt = ms => A.GeoVector('Moon', new Date(ms), true);
  const MOON_KM = 384400 / A.KM_PER_AU;
  const orbit = Array.from({ length: 180 }, (_, i) => helio(Date.UTC(2000, 0, 1) + i / 180 * 365.256 * DAY));
  const moonDots = new Map();
  function moonPath(ms) {                       // one trip round Earth, centred on the date shown; samples sit on a fixed half-day grid so they can be reused
    if (moonDots.size > 5000) moonDots.clear();
    const mid = Math.round(ms / DAY * 2), n = Math.ceil(MONTH), out = [];
    for (let i = mid - n; i <= mid + n; i++) { if (!moonDots.has(i)) moonDots.set(i, moonAt(i * DAY / 2)); out.push(moonDots.get(i)); }
    return out;
  }
  const years = {};
  function events(y) { return years[y] || (years[y] = (s => EVENTS.map(e => ({ ...e, ms: +s[e.key].date })))(A.Seasons(y))); }

  // ---- view state ----
  const $ = id => document.getElementById(id);
  const canvas = $('sky'), g = canvas.getContext('2d');
  const START = { sun: { yaw: -Math.PI / 2, pitch: 0.62, zoom: 1, close: 0 }, earth: { yaw: -Math.PI / 2, pitch: 0.35, zoom: 1, close: 1 } };
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  let today = Date.now(), ms = today, lo = 0, hi = 0, view = 'sun', cam = { ...START.sun }, queued = false, busy = new Map();
  let playing = 0, dir = 1, base = 0, textAt = 0, moving = 0, listed = new Date().getFullYear();   // listed: the year on the solstice and equinox buttons

  // ---- time: ms is the moment shown, lo to hi is what the slider covers ----
  const speed = () => +$('sky-speed').value;    // days per second
  const fast = () => playing && speed() > 1;    // too quick to follow Earth's daily spin
  const day = (t, month = 'long') => new Date(t).toLocaleDateString('en-CA', { year: 'numeric', month, day: 'numeric' });
  const monthYear = t => new Date(t).toLocaleDateString('en-CA', { year: 'numeric', month: 'short' });
  function fitSlider(fresh) {
    if (fresh || ms < lo || ms > hi) {
      const half = $('sky-range').value * YEAR * DAY;
      lo = Math.max(today - LIMIT, ms - half); hi = Math.min(today + LIMIT, ms + half);
    }
    const t = $('sky-time');
    t.min = Math.floor((lo - today) / DAY); t.max = Math.ceil((hi - today) / DAY); t.value = Math.round((ms - today) / DAY);
    $('sky-from').textContent = monthYear(lo); $('sky-to').textContent = monthYear(hi);
  }
  function go(t, fresh) {
    ms = Math.max(today - LIMIT, Math.min(today + LIMIT, t));
    fitSlider(fresh); redraw();
    return ms === t;
  }
  function step(days, yrs) {
    stop();
    const d = new Date(ms);
    d.setFullYear(d.getFullYear() + yrs); d.setDate(d.getDate() + days);
    go(+d);
  }
  function label() { $('sky-play').textContent = playing && dir > 0 ? 'Pause' : 'Play \u25b6'; $('sky-rewind').textContent = playing && dir < 0 ? 'Pause' : '\u25c0 Rewind'; }
  function stop() {
    if (fast()) ms = base + Math.round((ms - base) / DAY) * DAY;   // same hour as when Play was pressed, so the globe doesn't jump
    if (playing) cancelAnimationFrame(playing);
    playing = 0; label(); redraw();
  }
  function play(way) {
    if (playing && dir === way) return stop();
    stop(); dir = way; base = ms;
    let last = performance.now();
    const tick = now => {
      const more = go(ms + dir * Math.min(now - last, 100) / 1000 * speed() * DAY);
      last = now;
      if (!more) return stop();
      playing = requestAnimationFrame(tick);
    };
    playing = requestAnimationFrame(tick); label();
  }
  function redraw() { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; draw(); }); } }

  // ---- globes: each pixel of the disc is turned back to a place on the ground, then lit from the real direction of the Sun ----
  const maps = {};
  function loadMap(name, file) {
    const use = img => {
      const at = w => { const c = document.createElement('canvas'); c.width = w; c.height = w / 2; const x = c.getContext('2d'); x.drawImage(img, 0, 0, w, w / 2); return { w, h: w / 2, px: x.getImageData(0, 0, w, w / 2).data }; };
      maps[name] = { big: at(Math.min(2048, img.width)), small: at(256) }; redraw();
    };
    if (location.protocol === 'file:') {        // opened straight from the folder: js/local-preview.js holds the maps
      const get = () => window.localMap(file).then(use);
      if (window.localMap) get(); else window.addEventListener('localmaps', get);
      return;
    }
    const img = new Image();
    img.onload = () => use(img);
    img.src = 'images/' + file;
  }
  loadMap('day', 'earth-day.jpg'); loadMap('night', 'earth-lights.jpg'); loadMap('moon', 'moon-map.jpg'); loadMap('cloud', 'earth-clouds.jpg');

  const discs = {};
  function globe(id, x, y, r, dpr, axes, sun, ground) {   // ground: { tilt, spin } in radians, with moon: true for the Moon
    const [ex, up, ez] = axes, R = Math.max(2, Math.min(r * dpr, playing || moving ? 130 : 420)), n = Math.ceil(R) * 2 + 2, mid = n / 2;
    const c = discs[id] || (discs[id] = document.createElement('canvas'));
    if (c.width !== n) c.width = c.height = n;
    const q = c.getContext('2d'), im = q.createImageData(n, n), o = im.data;
    const size = R < 60 ? 'small' : 'big', isMoon = !!ground.moon, land = isMoon ? maps.moon : maps.day, dayMap = land && land[size], nightMap = !isMoon && maps.night && maps.night[size], cloudMap = !isMoon && maps.cloud && maps.cloud[size];
    const ct = Math.cos(ground.tilt), st = Math.sin(ground.tilt);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      let u = (i + 0.5 - mid) / R, v = (mid - j - 0.5) / R, d = Math.hypot(u, v);
      const alpha = Math.min(1, (1 - d) * R + 0.5);
      if (alpha <= 0) continue;
      if (d > 0.999) { u *= 0.999 / d; v *= 0.999 / d; d = 0.999; }
      const z = Math.sqrt(1 - d * d);
      const a = ex[0] * u + up[0] * v + ez[0] * z, b = ex[1] * u + up[1] * v + ez[1] * z, e = ex[2] * u + up[2] * v + ez[2] * z;
      const s = a * sun[0] + b * sun[1] + e * sun[2];
      let lit = Math.max(0, Math.min(1, (s + 0.06) / 0.16)); lit = lit * lit * (3 - 2 * lit);
      const shade = 0.55 + 0.6 * Math.max(0, s), k = (j * n + i) * 4;
      let cr = isMoon ? 205 : 40, cg = isMoon ? 208 : 96, cb = isMoon ? 212 : 170, lamp = 0;
      if (dayMap) {
        const ey = b * ct - e * st, lat = Math.asin(Math.max(-1, Math.min(1, b * st + e * ct))), turn = (Math.atan2(ey, a) - ground.spin) / (2 * Math.PI) + 0.5;
        const f = turn - Math.floor(turn), p = m => (Math.min(m.h - 1, (0.5 - lat / Math.PI) * m.h | 0) * m.w + Math.min(m.w - 1, f * m.w | 0)) * 4, pd = p(dayMap);
        cr = dayMap.px[pd]; cg = dayMap.px[pd + 1]; cb = dayMap.px[pd + 2];
        if (isMoon) { cr *= 1.05; cg *= 1.05; cb *= 1.05; } else { cr = cr * 1.1 + 12; cg = cg * 1.1 + 16; cb = cb * 1.1 + 26; }
        let white = 0;
        if (cloudMap) { white = Math.max(0, Math.min(1, (cloudMap.px[p(cloudMap)] / 255 - 0.12) / 0.73)) * 0.8; cr += (250 - cr) * white; cg += (250 - cg) * white; cb += (250 - cb) * white; }
        if (nightMap) lamp = Math.min(1, nightMap.px[p(nightMap)] / 100) * (1 - white * 0.7);
      }
      const dark = 0.16, w = dark + (shade * 1.15 - dark) * lit, glow = lamp * (1 - lit), haze = isMoon ? 0 : (1 - z) ** 3 * (0.12 + 0.5 * lit);
      o[k] = (cr * w + 235 * glow) * (1 - haze) + 110 * haze;
      o[k + 1] = (cg * w + 165 * glow) * (1 - haze) + 175 * haze;
      o[k + 2] = (cb * w + 80 * glow) * (1 - haze) + 255 * haze;
      o[k + 3] = alpha * 255;
    }
    q.putImageData(im, 0, 0);
    const half = mid * r / R;
    g.drawImage(c, x - half, y - half, half * 2, half * 2);
  }

  // ---- drawing ----
  const sum = (p, q, k = 1) => [p[0] + q[0] * k, p[1] + q[1] * k, p[2] + q[2] * k];
  const unit = v => { const r = Math.hypot(...v); return v.map(x => x / r); };

  function draw() {
    const w = canvas.clientWidth, h = canvas.clientHeight, dpr = Math.min(window.devicePixelRatio || 1, 3);
    if (!w || !h) return;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);

    const narrow = w < 560, near = cam.close, far = 1 - near, R = frame(ms), when = new Date(ms);
    const tilt = A.e_tilt(A.MakeTime(when)).tobl * RAD;
    const earth = R(helio(ms)), toSun = unit(earth.map(x => -x)), pole = [0, Math.sin(tilt), Math.cos(tilt)];
    const spinAt = t => A.SiderealTime(new Date(t)) * 15 * RAD;
    const spin = fast() ? spinAt(base) + (ms - base) / DAY * 0.98564736 * RAD : spinAt(ms);

    // One camera for both views: it slides from the Sun to Earth and zooms in as "near" goes from 0 to 1
    const wide = Math.min(w * 0.33, h * 0.52), big = Math.max(1.2, 210 / wide);   // small screens get larger bodies
    const closeUp = Math.min(w, h) * (narrow ? 0.34 : 0.38) / (RING * big);
    const S = wide * Math.pow(closeUp / wide, near) * cam.zoom;
    const slide = near === 1 ? 1 : (1 - Math.pow(wide / closeUp, near)) / (1 - wide / closeUp);
    const [cy, sy, cp, sp] = [Math.cos(cam.yaw), Math.sin(cam.yaw), Math.cos(cam.pitch), Math.sin(cam.pitch)];
    const ex = [cy, -sy, 0], up = [sy * sp, cy * sp, cp], ez = [-sy * cp, -cy * cp, sp], axes = [ex, up, ez];
    const dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
    const centre = earth.map(x => x * slide);
    const project = p => { const q = sum(p, centre, -1); return [w / 2 + dot(q, ex) * S, h / 2 - dot(q, up) * S, dot(q, ez)]; };
    const stroke = (pts, colour, width, dash, close) => {
      g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
      if (close) g.closePath();
      g.setLineDash(dash || []); g.strokeStyle = colour; g.lineWidth = width; g.stroke(); g.setLineDash([]);
    };
    const words = (text, x, y, colour, size, bold) => {
      g.font = `${bold ? 700 : 400} ${size}px system-ui, "Segoe UI", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
      const half = g.measureText(text).width / 2 + 4;
      x = Math.max(half, Math.min(w - half, x)); y = Math.max(size, Math.min(h - size, y));
      g.lineWidth = 3; g.lineJoin = 'round'; g.strokeStyle = '#050d1d'; g.strokeText(text, x, y); g.fillStyle = colour; g.fillText(text, x, y);
    };
    const axis = (p, r, colour, width, front) => [1, -1].forEach(end => {   // the two ends that stick out of the globe
      const a = sum(p, pole, end * r), hidden = dot(pole, ez) * end < 0;
      if (hidden === !front) stroke([project(a), project(sum(p, pole, end * r * 1.55))], colour, width);
    });

    // The orbit, coloured by season
    const path = orbit.map(R), quarter = v => ((Math.floor(mod(Math.atan2(v[1], v[0]) / RAD - 180) / 90)) % 4 + 4) % 4;
    g.globalAlpha = 1 - near * 0.7;
    path.forEach((v, i) => stroke([project(v), project(path[(i + 1) % path.length])], EVENTS[quarter(v)].colour, 2));
    g.globalAlpha = 1;

    const list = events(when.getFullYear());
    if (far > 0.02) {
      g.globalAlpha = far;
      list.forEach(e => {
        const a = (e.lon + 45) * RAD, s = project([Math.cos(a) * 0.64, Math.sin(a) * 0.64, 0]);
        words(e.season, s[0], s[1], e.colour, narrow ? 11 : 14);
      });
      list.forEach(e => {
        const p = R(helio(e.ms)), s = project(p), apart = Math.hypot(...sum(p, earth, -1)), r = GHOST * big;
        if (apart > (EARTH * 1.5 + GHOST) * big) { axis(p, r, '#ffffffaa', 1.2, false); globe('mark', s[0], s[1], r * S, dpr, axes, unit(p.map(x => -x)), { tilt, spin: spinAt(e.ms) }); axis(p, r, '#ffffffaa', 1.2, true); }
        else { g.fillStyle = e.colour; g.beginPath(); g.arc(s[0], s[1], 3, 0, 7); g.fill(); }
        // The label sits outside the orbit, clear of the Moon's circle; beside it if there is room, otherwise below
        const c = project([0, 0, 0]), dx = s[0] - c[0], dy = s[1] - c[1], len = Math.hypot(dx, dy) || 1, gapY = RING * big * S * 0.75 + 20;
        const side = Math.abs(dx) > Math.abs(dy);
        const x = side && !narrow ? s[0] + dx / len * (RING * big * S + 62) : s[0];
        const y = side ? (narrow ? s[1] + gapY + 14 : s[1] - 8) : s[1] + (dy < 0 ? -gapY - 10 : gapY);
        words(e.name, x, y, e.colour, narrow ? 11 : 14, true); words(day(e.ms, 'short'), x, y + (narrow ? 14 : 18), '#e6edf3', narrow ? 11 : 13);
      });
      g.globalAlpha = 1;
    }

    const drawSun = () => {                    // fades out close up, where the arrows show the light instead
      if (far < 0.02) return;
      const [x, y] = project([0, 0, 0]), r = SUN * S * Math.sqrt(big);
      if (x < -r * 3 || x > w + r * 3 || y < -r * 3 || y > h + r * 3) return;
      g.globalAlpha = far;
      const glow = g.createRadialGradient(x, y, r * 0.5, x, y, r * 2.6); glow.addColorStop(0, '#ffd54acc'); glow.addColorStop(1, '#ffd54a00');
      g.fillStyle = glow; g.beginPath(); g.arc(x, y, r * 2.6, 0, 7); g.fill();
      g.fillStyle = '#ffd54a'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
      words('Sun', x, y + r + 12, '#ffe9a8', 12); g.globalAlpha = 1;
    };

    const drawEarth = () => {
      const at = project(earth), r = EARTH * big * (1 + 0.5 * far), spot = v => { const m = R(v); return sum(earth, m, RING * big / MOON_KM); };
      const ring = moonPath(ms).map(v => project(spot(v))), moon = spot(moonAt(ms)), m = project(moon);
      const half = back => ring.slice(1).forEach((p, i) => { if ((p[2] < at[2]) === back) stroke([ring[i], p], back ? '#8b9db566' : '#c3cedcbb', 1.3); });
      const drawMoon = () => { globe('moon', m[0], m[1], MOON * big * S, dpr, axes, unit(moon.map(x => -x)), { moon: true, tilt: 0, spin: Math.atan2(earth[1] - moon[1], earth[0] - moon[0]) }); if (near > 0.5) words('Moon', m[0], m[1] + MOON * big * S + 11, '#e6edf3', 12); };
      const behind = m[2] < at[2];

      if (near > 0.02) {                        // sunlight arrows, on the side the light comes from
        g.globalAlpha = near;
        const vx = dot(toSun, ex), vy = -dot(toSun, up), seen = Math.hypot(vx, vy) || 1e-6, ux = -vx / seen, uy = -vy / seen, from = dot(toSun, ez);
        const clear = (k, least) => { const d = Math.max(RING * big * k * seen, r * least) * S; return [at[0] - ux * d, at[1] - uy * d]; };   // stays clear of the globe when the light comes from in front or behind
        const a = clear(1.42, 2.9), b = clear(1.12, 2.3);
        [-1, 0, 1].forEach(i => {
          const ox = -uy * i * 20, oy = ux * i * 20, tip = [b[0] + ox, b[1] + oy];
          stroke([[a[0] + ox, a[1] + oy], tip], '#ffd54a', 2);
          stroke([[tip[0] - ux * 8 - uy * 5, tip[1] - uy * 8 + ux * 5], tip, [tip[0] - ux * 8 + uy * 5, tip[1] - uy * 8 - ux * 5]], '#ffd54a', 2);
        });
        const text = from < -0.6 ? 'Sunlight from behind' : from > 0.6 ? 'Sunlight from the front' : 'Sunlight', steep = Math.abs(uy) > 0.7;
        words(text, (a[0] + b[0]) / 2 + (steep ? 95 : 0), steep ? (a[1] + b[1]) / 2 : Math.min(a[1], b[1]) - Math.abs(ux) * 20 - 14, '#ffe9a8', 12);
        g.globalAlpha = 1;
      }
      half(true); if (behind) drawMoon();
      axis(earth, r, '#ffffff', 2, false);
      globe('earth', at[0], at[1], r * S, dpr, axes, toSun, { tilt, spin });
      axis(earth, r, '#ffffff', 2, true);

      if (near > 0.02) {
        g.globalAlpha = near;
        const ct = Math.cos(tilt), st = Math.sin(tilt), sunLat = Math.asin(dot(toSun, pole));
        const circle = (lat, colour, width, dash) => {        // only the half that faces the viewer
          let run = [];
          const flush = () => { if (run.length > 1) stroke(run, colour, width, dash); run = []; };
          for (let i = 0; i <= 144; i++) {
            const a = i * 2.5 * RAD + cam.yaw, x = Math.cos(lat) * Math.cos(a), y = Math.cos(lat) * Math.sin(a), z = Math.sin(lat), n = [x, y * ct + z * st, z * ct - y * st];
            if (dot(n, ez) > 0) run.push(project(sum(earth, n, r))); else flush();
          }
          flush();
        };
        circle(0, '#ffffff99', 1.2); circle(sunLat, '#ffd54a', 1.8, [5, 4]);
        // Straight up from the orbit, and the angle between that and the axis
        const arm = a => project(sum(earth, [0, Math.sin(a), Math.cos(a)], r * 1.45));
        stroke([project(sum(earth, [0, 0, 1], r)), project(sum(earth, [0, 0, 1], r * 1.6))], '#a9bdd6', 1.3, [4, 4]);
        stroke(Array.from({ length: 13 }, (_, i) => arm(tilt * i / 12)), '#a9bdd6', 1.3);
        const t = project(sum(earth, [0, Math.sin(tilt / 2), Math.cos(tilt / 2)], r * 1.75)), n = project(sum(earth, pole, r * 1.72));
        words(`${(tilt / RAD).toFixed(1)}\u00b0 tilt`, t[0] - (narrow ? 18 : 6), t[1] - 6, '#e6edf3', 13, true); words('N', n[0] + 6, n[1] + 6, '#ffffff', 13, true);
        g.globalAlpha = 1;
      }
      half(false); if (!behind) drawMoon();
      if (far > 0.5) words('Earth', at[0], at[1] + r * S * 1.6 + 8, '#ffffff', 12, true);
    };
    if (dot(earth, ez) < 0) { drawEarth(); drawSun(); } else { drawSun(); drawEarth(); }

    // While playing, the words change once a second so they can be read
    const now = performance.now();
    if (!playing || now - textAt >= 1000) { textAt = now; describe(list, earth, tilt); }
  }

  // ---- words ----
  const dayNo = t => { const d = new Date(t); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY; };
  const days = n => `${n} day${n === 1 ? '' : 's'}`;
  function gap(from, to) {                      // whole calendar years, then days
    const a = new Date(from), back = y => { const c = new Date(from); c.setFullYear(a.getFullYear() + y); return +c; };
    let y = new Date(to).getFullYear() - a.getFullYear();
    if (dayNo(back(y)) > dayNo(to)) y--;
    return [y, dayNo(to) - dayNo(back(y))];
  }
  function daylight(lat, dec) {                 // hours from sunrise to sunset
    const c = (Math.sin(-0.833 * RAD) - Math.sin(lat * RAD) * Math.sin(dec)) / (Math.cos(lat * RAD) * Math.cos(dec));
    const mins = Math.round(Math.acos(Math.max(-1, Math.min(1, c))) / RAD / 7.5 * 60);
    return `${Math.floor(mins / 60)} h ${mins % 60} min`;
  }
  const PHASES = ['New Moon', 'Waxing crescent', 'First quarter', 'Waxing gibbous', 'Full Moon', 'Waning gibbous', 'Last quarter', 'Waning crescent'];
  function phase(a) { const near = Math.round(a / 90) * 90; return PHASES[Math.abs(a - near) < 6 ? near / 45 % 8 : Math.floor(a / 90) * 2 + 1]; }
  function describe(list, earth, tilt) {
    const when = new Date(ms), sunLon = mod(Math.atan2(-earth[1], -earth[0]) / RAD), dec = Math.asin(Math.sin(tilt) * Math.sin(sunLon * RAD));
    const [y, n] = gap(Math.min(ms, today), Math.max(ms, today));
    const off = [y && `${y} year${y > 1 ? 's' : ''}`, n && days(n)].filter(Boolean).join(', ');
    const here = list.find(e => dayNo(e.ms) === dayNo(ms));
    $('sky-date').textContent = `${day(ms)} (${off ? `${off} ${ms < today ? 'ago' : 'from now'}` : 'today'})${here ? `: ${here.name.toLowerCase()}` : ''}`;
    $('sky-time').setAttribute('aria-valuetext', $('sky-date').textContent);

    const now = EVENTS[Math.floor(sunLon / 90) % 4], next = [...list, ...events(when.getFullYear() + 1)].find(e => e.ms > ms + 1000), left = dayNo(next.ms) - dayNo(ms), deg = dec / RAD;
    const time = new Date(next.ms).toLocaleTimeString('en-CA', { hour: 'numeric', minute: '2-digit' });
    const facts = [
      `${now.season} in the Northern Hemisphere, ${now.south} in the Southern.`,
      `Next: ${next.name.toLowerCase()}, ${day(next.ms)} at ${time} your time (${left ? `in ${days(left)}` : 'later this day'}).`,
      `The noon Sun is straight overhead at ${Math.abs(deg) < 0.05 ? 'the equator' : `${Math.abs(deg).toFixed(1)}\u00b0 ${deg > 0 ? 'north' : 'south'}`}.`,
      `Daylight: ${daylight(50, dec)} at 50\u00b0 north (about Vancouver or Winnipeg), ${daylight(-50, dec)} at 50\u00b0 south.`,
      `Moon: ${phase(A.MoonPhase(when)).replace(/^[WFL](?!ull)/, c => c.toLowerCase())}, ${Math.round(A.Illumination('Moon', when).phase_fraction * 100)}% lit.`,
      `Earth to Sun: ${(Math.hypot(...earth) * A.KM_PER_AU / 1e6).toFixed(1)} million km.`];
    facts.forEach((f, i) => { $('sky-aligned').children[i].textContent = f; });
    $('sky-year').textContent = listed = when.getFullYear();
    list.forEach((e, i) => { $('sky-events').children[i].textContent = `${e.name}: ${new Date(e.ms).toLocaleDateString('en-CA', { month: 'short', day: 'numeric' })}`; });
  }

  // ---- controls ----
  function setView(v, jump) {
    view = v; cancelAnimationFrame(moving); moving = 0;
    $('sky-help').textContent = v === 'earth'
      ? 'Following Earth as it goes around the Sun. The white line is Earth\'s axis, the solid line is the equator, and the gold dashed line is where the noon Sun is straight overhead. Around the equinoxes the light comes from in front or behind, so drag to see it from the side.'
      : 'One year around the Sun, seen from above the north side. The small globes mark the solstices and equinoxes. Notice that the axis leans the same way all year.';
    const from = { ...cam }, to = START[v], t0 = performance.now();
    from.yaw = to.yaw + Math.atan2(Math.sin(from.yaw - to.yaw), Math.cos(from.yaw - to.yaw));
    if (jump || calm.matches) { cam = { ...to }; return redraw(); }
    const glide = now => {
      const t = Math.min(1, Math.max(0, now - t0) / 1400), k = t * t * (3 - 2 * t);
      Object.keys(to).forEach(i => { cam[i] = from[i] + (to[i] - from[i]) * k; });
      if (t < 1) moving = requestAnimationFrame(glide); else { cam = { ...to }; moving = 0; }
      redraw();
    };
    moving = requestAnimationFrame(glide);
  }
  const zoom = k => { if (!moving) { cam.zoom = Math.max(0.5, Math.min(8, cam.zoom * k)); redraw(); } };
  const turn = (dx, dy) => { if (!moving) { cam.yaw += dx; cam.pitch = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, cam.pitch + dy)); redraw(); } };

  document.querySelectorAll('input[name=sky-view]').forEach(r => { r.onchange = () => setView(r.value); });
  $('sky-time').oninput = () => { const v = +$('sky-time').value; stop(); go(Math.max(lo, Math.min(hi, today + v * DAY))); };
  $('sky-range').onchange = () => go(ms, true);
  $('sky-speed').onchange = () => { base = ms; };
  document.querySelectorAll('[data-days], [data-years]').forEach(b => { b.onclick = () => step(+(b.dataset.days || 0), +(b.dataset.years || 0)); });
  [...$('sky-events').children].forEach((b, i) => { b.onclick = () => { stop(); go(events(listed)[i].ms); }; });
  $('sky-today').onclick = () => { stop(); today = Date.now(); go(today, true); };
  $('sky-play').onclick = () => play(1);
  $('sky-rewind').onclick = () => play(-1);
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

  setView(document.querySelector('input[name=sky-view]:checked').value, true);
  go(today, true);
})();
