const $ = id => document.getElementById(id);
const VS = '\uFE0E';   // ask for the plain symbol, not the emoji
const SIGN_GLYPH = [...'♈♉♊♋♌♍♎♏♐♑♒♓'].map(g => g + VS);
const GLYPH = { Sun: '☉', Moon: '☽', Mercury: '☿', Venus: '♀', Mars: '♂', Jupiter: '♃', Saturn: '♄', Uranus: '♅', Neptune: '♆', Pluto: '♇' };
Object.keys(GLYPH).forEach(k => { GLYPH[k] += VS; });
const ELEMENT = ['#ff9b8e', '#7ee787', '#f2cc60', '#79c0ff'];   // fire, earth, air, water
const LINE = { Conjunction: ['#e6edf3', ''], Sextile: ['#79c0ff', '3 4'], Square: ['#ff7b72', '9 4'], Trine: ['#58a6ff', ''], Opposition: ['#ff7b72', ''] };
const { fmt, mod, SIGNS } = ChartCore;
const pos = lon => { const f = fmt(lon); return `${f.text} ${f.sign}`; };

$('places').append(...PLACES.map(p => new Option('', p.label)));
const pad = n => String(n).padStart(2, '0');
const fixed = [];
for (let m = -720; m <= 840; m += 30) fixed.push(`UTC${m < 0 ? '-' : '+'}${pad(Math.floor(Math.abs(m) / 60))}:${pad(Math.abs(m) % 60)}`);
const group = (label, items) => { const g = document.createElement('optgroup'); g.label = label; g.append(...items.map(z => new Option(z.replace(/_/g, ' '), z))); return g; };
$('tz').append(new Option('Choose a time zone', ''), group('Fixed offset (no daylight time)', fixed), group('Zones with daylight time history', Intl.supportedValuesOf('timeZone')));
$('tz').value = '';

const now = new Date();
const todayIso = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
const birthDate = TypedFields.date($('date'), $('date-help')), birthTime = TypedFields.time($('time'), $('ampm'), $('time-help'));

function syncForm() {
  $('manual').hidden = !$('use-manual').checked;
  $('city-row').hidden = $('use-manual').checked;
}
$('use-manual').onchange = syncForm;
// The time field and the box can't both apply: ticking clears the time, entering a time unticks the box
$('unknown').onchange = () => { if ($('unknown').checked) birthTime.clear(); };
$('time').oninput = () => { if ($('time').value) $('unknown').checked = false; };
$('time').onkeydown = e => { if (/^([0-9ap]|Arrow(Up|Down))$/i.test(e.key)) $('unknown').checked = false; };
$('form').oninput = () => { Sky.stop(); $('output').hidden = true; $('error').textContent = ''; };   // never leave an old chart beside new details
$('clear').onclick = () => { Sky.clear(); hideTip(); $('form').reset(); $('tz').value = ''; $('error').textContent = ''; $('output').hidden = true; ['title', 'details', 'flags', 'wheel', 'planets', 'houses', 'aspects', 'summary', 'areas'].forEach(id => $(id).replaceChildren()); syncForm(); $('first').focus(); };
syncForm();

function readPlace() {
  if ($('use-manual').checked) {
    if (!$('lat').value || !$('lon').value) throw 'Enter both latitude and longitude.';
    if (!$('tz').value) throw 'Choose the time zone of the place of birth.';
    const p = { lat: +$('lat').value, lon: +$('lon').value, tz: $('tz').value, label: 'Entered location' };
    if (Math.abs(p.lat) > 90 || Math.abs(p.lon) > 180) throw 'Latitude runs from -90 to 90 and longitude from -180 to 180.';
    return p;
  }
  if (!$('place').value.trim()) throw 'Enter the place of birth.';
  const found = findPlace($('place').value);
  if (found.length > 1) throw `More than one match: ${found.map(p => p.label).join(' or ')}. Add the province or state.`;
  if (!found.length) throw 'That place isn\'t in the built-in list. Check the spelling, use the nearest listed city, or tick the box to enter latitude and longitude.';
  return found[0];
}

$('form').onsubmit = e => {
  e.preventDefault();
  Sky.stop();
  $('error').textContent = '';
  $('output').hidden = true;
  try {
    const date = birthDate.value(), typed = $('time').value.trim(), time = $('unknown').checked ? null : birthTime.value();
    if (!date) throw 'Enter the date of birth as year, month, day, for example 1971-12-25.';
    if (date < '1900-01-01' || date > todayIso) throw 'Enter a date from 1900 up to today.';
    if (time === 'ampm') throw 'Tap AM or PM beside the time of birth.';
    if (time === '' && typed) throw 'Write the time as hh:mm, for example 07:30, then tap AM or PM.';
    if (time === '') throw 'Enter the time of birth, or tick "Time unknown".';
    const place = readPlace();
    show(ChartCore.chart({ date, time, ...place }), { date, time, place });
  } catch (err) {
    if (typeof err !== 'string') throw err;
    $('error').textContent = err;
  }
};

function flag(text) { const p = document.createElement('p'); p.className = 'flag'; p.textContent = text; $('flags').append(p); }
function table(id, head, rows) {
  const t = $(id); t.replaceChildren();
  const hr = t.createTHead().insertRow();
  head.forEach(h => { const th = document.createElement('th'); th.scope = 'col'; th.textContent = h; hr.append(th); });
  const b = t.createTBody();
  rows.forEach(r => { const tr = b.insertRow(); r.forEach(c => { tr.insertCell().textContent = c; }); });
}
const clock = ms => new Date(ms).toLocaleTimeString('en-CA', { timeZone: 'UTC', hour: 'numeric', minute: '2-digit' });

function show(c, { date, time, place }) {
  const name = [$('first').value.trim(), $('last').value.trim()].filter(Boolean).join(' ');
  $('title').textContent = name ? `Birth chart for ${name}` : 'Birth chart';
  const day = new Date(date + 'T00:00Z').toLocaleDateString('en-CA', { timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric' });
  const at = time ? clock(Date.parse(`${date}T${time}Z`)) : 'time unknown, drawn for noon';
  const ll = `${Math.abs(place.lat).toFixed(2)}\u00b0${place.lat < 0 ? 'S' : 'N'}, ${Math.abs(place.lon).toFixed(2)}\u00b0${place.lon < 0 ? 'W' : 'E'}`;
  $('details').textContent = `${day}, ${at} \u00b7 ${place.label} (${ll}) \u00b7 ${ChartCore.offsetText(c.offset)}, ${place.tz.replace(/_/g, ' ')}`;

  $('flags').replaceChildren();
  if (Math.abs(c.offset / 3600e3 - place.lon / 15) > 4) flag('The longitude and time zone don\'t seem to match. West longitudes, including all of Canada and the US, need a minus sign.');
  if (c.problem === 'twice') flag(`Clocks went back that night, so this time happened twice. The chart uses the first one (${ChartCore.offsetText(c.offset)}). For the second, enter the place by latitude and longitude and pick the fixed offset ${ChartCore.offsetText(c.other)}.`);
  if (c.problem === 'skipped') flag('Clocks went forward that night and skipped this time, so it can\'t be exact. Check the birth record.');
  if (!time) {
    flag('Without a birth time there is no ascendant and there are no houses, so they are left out.');
    const moon = c.changes.find(x => x.body === 'Moon');
    if (moon) flag(`The Moon changed sign that day, at about ${clock(moon.local)} local time. Born before that, the Moon is in ${moon.before}; after, it is in ${moon.after}.`);
    else flag(`The Moon stayed in ${SIGNS[Math.floor(c.moonRange[0] / 30)]} all day, so its sign is certain. Its position could be anywhere from ${pos(c.moonRange[0])} to ${pos(c.moonRange[1])}.`);
    c.changes.filter(x => x.body !== 'Moon').forEach(x => flag(`${x.body === 'Sun' ? 'The Sun' : x.body} changed from ${x.before} to ${x.after} that day, at about ${clock(x.local)} local time.`));
  } else if (c.houses.system !== 'Placidus') flag('Placidus houses don\'t work this close to the pole, so this chart uses whole sign houses.');

  const rows = c.planets.map(p => [`${GLYPH[p.body]} ${p.body}`, pos(p.lon) + (p.retro ? ' \u211e' : ''), ...(time ? [p.house] : [])]);
  if (time) rows.push(['Ascendant', pos(c.houses.asc), ''], ['Midheaven', pos(c.houses.mc), '']);
  table('planets', ['Body', 'Position', ...(time ? ['House'] : [])], rows);
  if (c.planets.some(p => p.retro)) { const cap = $('planets').createCaption(); cap.className = 'muted'; cap.style.cssText = 'caption-side:bottom;text-align:left;padding-top:8px'; cap.textContent = '\u211e retrograde: appears to move backward against the stars'; }

  $('house-card').hidden = !time;
  if (time) { $('house-title').textContent = `Houses (${c.houses.system})`; table('houses', ['House', 'Starts at'], c.houses.cusps.map((x, i) => [i + 1, pos(x)])); }
  table('aspects', ['Aspect', 'Between', 'Off by'], c.aspects.map(a => [a.name, `${a.a} and ${a.b}${!time && (a.a === 'Moon' || a.b === 'Moon') ? ' (depends on birth time)' : ''}`, `${a.orb.toFixed(1)}\u00b0`]));
  drawWheel(c);
  showReading(Reading.reading(c), c);
  $('output').hidden = false;
  Sky.show(c.utc, place.tz);
  $('title').focus({ preventScroll: true });
  $('output').scrollIntoView();
}

function el(tag, text, cls) { const n = document.createElement(tag); n.textContent = text; if (cls) n.className = cls; return n; }
function planetReading(p, level) {
  const out = [el(level, `${GLYPH[p.body]} ${p.title}`), ...p.lines.map(t => el('p', t))];
  if (p.aspects.length) { const ul = document.createElement('ul'); ul.append(...p.aspects.map(a => el('li', a))); out.push(ul); }
  return out;
}
// Two or three plain sentences from the Sun, Moon and rising signs
function inShort(r, c) {
  const trait = i => Reading.symbol.sign(i)[1].split('described as ')[1].replace(/\.$/, ''), moved = b => (c.changes || []).find(x => x.body === b);
  const at = b => Math.floor(c.planets.find(p => p.body === b).lon / 30), where = b => (moved(b) ? `${moved(b).before} or ${moved(b).after}` : SIGNS[at(b)]);
  const rising = c.houses && Math.floor(c.houses.asc / 30), busy = r.summary.find(([t]) => t.startsWith('Busiest area: '));
  return [`Sun in ${where('Sun')}, Moon in ${where('Moon')}${c.houses ? `, ${SIGNS[rising]} rising` : ''}.`,
    moved('Sun') ? '' : `At heart you are said to be ${trait(at('Sun'))}.`, moved('Moon') ? '' : `Your feelings are said to be ${trait(at('Moon'))}.`,
    c.houses ? `First impressions: ${trait(rising)}.` : '', busy ? `The busiest area of your chart is ${busy[0].slice(14)}.` : ''].filter(Boolean).join(' ');
}
$('areas-all').onclick = () => { const all = [...$('areas').querySelectorAll('details')], open = all.some(d => !d.open); all.forEach(d => { d.open = open; }); $('areas-all').textContent = open ? 'Close all' : 'Open all'; };
function showReading(r, c) {
  $('in-short').textContent = inShort(r, c); $('areas-all').textContent = 'Open all';
  $('summary').replaceChildren(...r.summary.map(([t, d]) => { const w = document.createElement('div'); w.append(el('dt', t), el('dd', d)); return w; }));
  $('areas-title').textContent = r.houses ? 'The 12 houses: areas of your life' : 'Planet by planet';
  $('areas-note').textContent = (r.houses ? '' : 'The 12 life areas (money, home, career and so on) are skipped because they depend on the exact birth time. Links to the Moon are left out for the same reason. ')
    + 'Tap a heading to open it. Up to three of the closest links are explained for each planet. The Aspects table has them all.';
  $('areas').replaceChildren(...(r.houses || r.planets).map(x => {
    const a = document.createElement('article'); a.className = 'sky-panel area';
    const d = document.createElement('details'), head = document.createElement('summary'); d.append(head); a.append(d);
    if (!r.houses) { const [h, ...rest] = planetReading(x, 'h3'); head.append(h); d.append(...rest); return a; }
    head.append(el('h3', `${x.number}. ${x.name}`), el('span', `${x.sign}${x.planets.length ? ' \u00b7 ' + x.planets.map(p => p.body).join(', ') : ''}`, 'muted'));
    d.append(el('p', x.intro));
    if (x.empty) d.append(el('p', x.empty));
    x.planets.forEach(p => d.append(...planetReading(p, 'h4')));
    return a;
  }));
}

function svg(tag, attrs, text) {
  const n = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const k in attrs) if (k === 'style') n.style.cssText = attrs[k]; else n.setAttribute(k, attrs[k]);
  if (text !== undefined) n.textContent = text;
  return n;
}

function spread(planets, gap) {   // nudge crowded symbols apart around the ring
  const s = planets.map(p => ({ p, at: p.lon })).sort((a, b) => a.at - b.at);
  for (let k = 0; k < 200; k++) s.forEach((a, i) => {
    const b = s[(i + 1) % s.length], d = mod(b.at - a.at);
    if (d < gap) { a.at = mod(a.at - (gap - d) / 2); b.at = mod(b.at + (gap - d) / 2); }
  });
  return s;
}

let shownTip = null;
function hideTip() { if (shownTip) shownTip.classList.remove('on'); shownTip = null; $('tip').hidden = true; }
function showTip(g, x, y) {      // x and y are in page pixels, inside the wheel box
  if (g !== shownTip) {
    hideTip(); shownTip = g; g.classList.add('on');
    $('tip').replaceChildren(el('strong', g.dataset.tip), document.createTextNode(g.dataset.body));
    $('tip').hidden = false;
  }
  const box = $('wheel-box').getBoundingClientRect(), t = $('tip');
  t.style.left = Math.max(0, Math.min(box.width - t.offsetWidth, x - box.left - t.offsetWidth / 2)) + 'px';
  const above = y - box.top - t.offsetHeight - 16;
  t.style.top = (above + box.top > 4 ? above : y - box.top + 22) + 'px';
}
function wireTips(root) {
  const all = [...root.querySelectorAll('[data-tip]')], lines = all.filter(g => g.firstChild.tagName === 'line' && !g.querySelector('text'));
  const away = (g, e) => {       // pixels from the pointer to an aspect line
    const l = g.firstChild, m = l.getScreenCTM(), v = n => +l.getAttribute(n);
    const a = new DOMPoint(v('x1'), v('y1')).matrixTransform(m), b = new DOMPoint(v('x2'), v('y2')).matrixTransform(m);
    const dx = b.x - a.x, dy = b.y - a.y, t = Math.max(0, Math.min(1, ((e.clientX - a.x) * dx + (e.clientY - a.y) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(e.clientX - a.x - t * dx, e.clientY - a.y - t * dy);
  };
  const spots = all.filter(g => g.firstChild.tagName === 'circle');
  const near = (g, e) => Math.min(...[...g.querySelectorAll('circle')].map(o => { const r = o.getBoundingClientRect(); return Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2); }));
  const closest = (list, far, e) => list.reduce((x, y) => (far(y, e) < far(x, e) ? y : x));
  // Lines and bunched planets overlap, so take the nearest one rather than the top one
  const find = e => { const g = e.target.closest('[data-tip]'); return lines.includes(g) ? closest(lines, away, e) : spots.includes(g) ? closest(spots, near, e) : g; };
  const at = e => { const g = find(e); if (g) showTip(g, e.clientX, e.clientY); else hideTip(); };
  root.onpointermove = e => { if (e.pointerType === 'mouse') at(e); };
  root.onpointerleave = e => { if (e.pointerType === 'mouse') hideTip(); };
  root.onclick = at;
  root.onblur = hideTip;
  root.onkeydown = e => {
    if (e.key === 'Escape') return hideTip();
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const i = all.indexOf(shownTip), g = all[i < 0 ? (step > 0 ? 0 : all.length - 1) : (i + step + all.length) % all.length];
    const r = (g.querySelector('text') || g).getBoundingClientRect();
    showTip(g, r.left + r.width / 2, r.top);
  };
}
document.addEventListener('click', e => { if (!e.target.closest('#wheel')) hideTip(); });

function drawWheel(c) {
  const start = c.houses ? c.houses.asc : 0;   // ascendant on the left, or 0 Aries when the time is unknown
  const xy = (lon, r) => { const t = (180 + lon - start) * Math.PI / 180; return [320 + r * Math.cos(t), 320 - r * Math.sin(t)]; };
  hideTip();
  const root = svg('svg', { viewBox: '0 0 640 640', role: 'group', tabindex: 0, 'aria-label': 'Chart wheel. Use the arrow keys to step through the symbols. The same positions are listed in the tables.' });
  let into = root;
  const add = (...a) => into.appendChild(svg(...a));
  // Everything drawn by fn becomes one target for the pop-up
  const explain = ([title, body], fn) => { into = root.appendChild(svg('g', { 'data-tip': title, 'data-body': body })); fn(); into = root; };
  const HIT = { stroke: 'transparent', 'pointer-events': 'all' };
  const sector = (from, width, r1, r2) => {
    const pts = [], n = Math.ceil(width / 3);
    for (let i = 0; i <= n; i++) pts.push(xy(from + width * i / n, r1));
    for (let i = n; i >= 0; i--) pts.push(xy(from + width * i / n, r2));
    add('path', { class: 'area-hit', d: 'M' + pts.map(p => p.join(' ')).join('L') + 'Z', fill: 'transparent', 'pointer-events': 'all' });
  };
  const spot = (lon, r, size) => { const [cx, cy] = xy(lon, r); add('circle', { cx, cy, r: size, fill: 'transparent', 'pointer-events': 'all' }); };
  const line = (lon, r1, r2, attrs) => { const [x1, y1] = xy(lon, r1), [x2, y2] = xy(lon, r2); add('line', { x1, y1, x2, y2, ...attrs }); };
  const text = (lon, r, s, attrs) => { const [x, y] = xy(lon, r); add('text', { x, y, 'text-anchor': 'middle', 'dominant-baseline': 'central', ...attrs }, s); };
  [290, 246, 130].forEach(r => add('circle', { cx: 320, cy: 320, r, fill: 'none', stroke: '#484f58' }));
  for (let i = 0; i < 12; i++) {
    line(i * 30, 246, 290, { stroke: '#484f58' });
    explain(Reading.symbol.sign(i), () => { sector(i * 30, 30, 246, 290); text(i * 30 + 15, 268, SIGN_GLYPH[i], { fill: ELEMENT[i % 4], 'font-size': 26 }); });
  }
  for (let d = 0; d < 360; d += 5) line(d, 246, d % 10 ? 242 : 239, { stroke: '#8b949e' });
  if (c.houses) {
    c.houses.cusps.forEach((x, i) => {
      const width = mod(c.houses.cusps[(i + 1) % 12] - x);
      explain(Reading.symbol.house(i), () => { sector(x, width, 130, 246); text(x + width / 2, 145, i + 1, { fill: '#8b949e', 'font-size': 13 }); });
    });
    c.houses.cusps.forEach(x => {
      line(x, 130, 246, { stroke: '#30363d', 'pointer-events': 'none' });
    });
    [['ASC', c.houses.asc], ['DSC', c.houses.asc + 180], ['MC', c.houses.mc], ['IC', c.houses.mc + 180]].forEach(([s, x]) => {
      const [title, body] = Reading.symbol.angle[s];
      explain([title, `${body} Here at ${pos(x)}.`], () => {
        line(x, 130, 246, { stroke: '#e6edf3', 'stroke-width': 2 });
        line(x, 130, 246, { ...HIT, style: 'stroke-width:12' });
        spot(x, 304, 16);
        text(x, 304, s, { fill: '#e6edf3', 'font-size': 12, 'font-weight': 700 });
      });
    });
  }
  const at = Object.fromEntries(c.planets.map(p => [p.body, p.lon]));
  c.aspects.filter(a => a.name !== 'Conjunction').forEach(a => {
    const [x1, y1] = xy(at[a.a], 130), [x2, y2] = xy(at[a.b], 130), [stroke, dash] = LINE[a.name];
    explain(Reading.symbol.aspect(a), () => {
      add('line', { x1, y1, x2, y2, stroke, 'stroke-dasharray': dash, 'stroke-width': 1.4, opacity: 0.85 });
      add('line', { x1, y1, x2, y2, ...HIT, style: 'stroke-width:11' });
    });
  });
  spread(c.planets, 9).forEach(({ p, at: a }) => {
    line(p.lon, 246, 236, { stroke: '#e6edf3', 'stroke-width': 2, 'pointer-events': 'none' });
    const [x1, y1] = xy(p.lon, 236), [x2, y2] = xy(a, 226);
    add('line', { x1, y1, x2, y2, stroke: '#8b949e', 'pointer-events': 'none' });
    explain([p.body, `${Reading.symbol.planet(p)} Here at ${pos(p.lon)}${c.houses ? `, in house ${p.house}` : ' at noon'}.`], () => {
      spot(a, 210, 17); spot(a, 184, 10);
      text(a, 210, GLYPH[p.body], { fill: '#e6edf3', 'font-size': 25 });
      text(a, 182, Math.floor(p.lon % 30) + '\u00b0', { fill: '#c9d1d9', 'font-size': 12 });
    });
    if (p.retro) explain([`\u211e ${p.body} retrograde`, Reading.symbol.retro], () => { spot(a, 164, 9); text(a, 165, '\u211e', { fill: '#c9d1d9', 'font-size': 11 }); });
  });
  $('wheel').replaceChildren(root);
  wireTips(root);
  $('legend').replaceChildren(...Object.entries(LINE).filter(([n]) => n !== 'Conjunction').map(([n, [stroke, dash]]) => {
    const s = document.createElement('span'), k = svg('svg', { viewBox: '0 0 26 8', 'aria-hidden': 'true' });
    k.append(svg('line', { x1: 0, y1: 4, x2: 26, y2: 4, stroke, 'stroke-dasharray': dash, 'stroke-width': 2 }));
    s.append(k, n); return s;
  }));
}
