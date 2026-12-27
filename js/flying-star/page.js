// Behaviour of flying-star.html. Maths is in core.js and wording is in meanings.js.
(function () {
  const $ = id => document.getElementById(id), F = FlyingStar, M = StarMeanings;
  const make = (tag, text, cls) => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; };
  const pad = n => String(n).padStart(2, '0'), now = new Date();
  const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const thisYear = F.solar(Date.parse(today + 'T12:00Z')).year, period = F.periodOf(thisYear);
  const longDate = ms => new Date(ms).toLocaleDateString('en-CA', { timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric' });
  const GRID = ['SE', 'S', 'SW', 'E', 'C', 'W', 'NE', 'N', 'NW'];          // south at the top, as the charts are traditionally drawn
  const spanOf = year => `February 4, ${year} to February 3, ${year + 1}`;

  // ---------- Nine Star Ki ----------
  function starEntry(label, star, text) {
    const d = make('div'), s = M.stars[star];
    d.append(make('dt', `${label}: ${s.name}, ${s.element}`), make('dd', text || s.person));
    return d;
  }
  function yearGrid(node, year, star) {
    const g = F.fly(F.yearStar(year), 1);
    node.replaceChildren(...GRID.map(p => { const c = make('div', '', 'cell' + (g[p] === star ? ' mine' : '')); c.append(make('span', F.NAMES[p], 'dir'), make('strong', String(g[p]))); if (g[p] === star) c.append(make('span', 'You', 'you')); return c; }));
    node.setAttribute('aria-label', `Star square for ${year}. Your star ${star} is in the ${F.NAMES[F.placeIn(star, year).palace].toLowerCase()}.`);
  }
  // The month chart: this calendar year, or next year once December arrives
  function showMonths(star) {
    const year = now.getFullYear() + (now.getMonth() === 11 ? 1 : 0), list = F.months(year), JAPAN = { timeZone: 'Asia/Tokyo' };
    const tiles = list.map((m, i) => { const palace = F.palaceOf(star, m.centre), y = year + (i === 12 ? 1 : 0), name = new Date(Date.UTC(y, i % 12, 15)).toLocaleDateString('en-CA', { timeZone: 'UTC', month: 'long' });
      return { ...m, palace, ...M.months[palace], name, full: i % 12 ? name : `${name} ${y}`, year: y, current: now >= m.start && (i === 12 ? false : now < list[i + 1].start) }; });
    const all = kind => { const a = tiles.filter(t => t.kind === kind).map(t => t.full); return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }, many = kind => tiles.filter(t => t.kind === kind).length > 1;
    $('month-title').textContent = `Number ${star}, month by month: ${year}`;
    $('month-short').textContent = `Best month${many('best') ? 's' : ''}: ${all('best')}. Start things in ${all('start')}. Your month${many('own') ? 's are' : ' is'} ${all('own')}.`;
    $('month-grid').replaceChildren(...tiles.map(t => {
      const li = make('li', '', `month ${t.kind}${t.current ? ' now' : ''}`), big = make('strong', t.palace), head = make('span', t.name.slice(0, 3) + (t.index % 12 ? '' : ` ${t.year}`), 'month-name');
      big.setAttribute('aria-label', F.NAMES[t.palace]);
      li.append(head, make('span', `from ${new Date(t.start).toLocaleDateString('en-GB', { ...JAPAN, day: 'numeric', month: 'short' })}`, 'month-from'), big, make('span', t.label, 'month-label'));
      if (t.note) li.append(make('span', t.note, 'month-note')); if (t.current) li.append(make('span', 'Now', 'month-now'));
      return li;
    }));
  }
  const birth = TypedFields.date($('ki-date'), $('ki-date-help'));
  $('ki-form').oninput = () => { $('ki-output').hidden = true; $('ki-error').textContent = ''; };
  function showPerson() {
    const date = birth.value();
    $('ki-error').textContent = '';
    if (!date || date < '1900-01-01' || date > today) { $('ki-error').textContent = 'Enter the birth date as year, month, day, for example 1971-12-25. It can be from 1900 up to today.'; return false; }
    const p = F.person(date);
    $('ki-title').textContent = `Nine Star Ki: your star is ${M.stars[p.year].name}`;
    $('ki-stars').replaceChildren(starEntry('Main star, from the year', p.year), starEntry('Month star, said to show your inner side', p.month));
    const flags = [];
    if (p.solarYear !== +date.slice(0, 4)) flags.push(`The star year starts about February 4, so this birth date counts as ${p.solarYear}.`);
    if (p.yearEdge) flags.push('This birth date is right at the turn of the star year. The time of birth decides which year applies, so read the neighbouring star too.');
    else if (p.monthEdge) flags.push('This birth date is right at the turn of a star month, so the month star could be one either side.');
    $('ki-flags').replaceChildren(...flags.map(t => make('p', t, 'flag')));
    $('ki-years').replaceChildren(...[thisYear, thisYear + 1].map(y => {
      const [where, text] = M.places[F.placeIn(p.year, y).home], box = make('div'), grid = make('div', '', 'lo-shu small');
      grid.setAttribute('role', 'img'); yearGrid(grid, y, p.year);
      box.append(make('h3', `${y}: ${where}`), make('p', spanOf(y), 'muted'), grid, make('p', text));
      return box;
    }));
    const brief = y => { const [where, text] = M.places[F.placeIn(p.year, y).home]; return `${y}: ${text.split('. ')[0].toLowerCase()} (${where.split(',')[0].toLowerCase()}).`; };
    $('ki-short').textContent = `${M.stars[p.year].person.split('. ')[0].replace('Described as', 'Said to be')}. ${brief(thisYear)} ${brief(thisYear + 1)}`;
    showMonths(p.year);
    const y0 = thisYear - 8, back = F.placeIn(p.year, y0);
    $('ki-check').textContent = `Test it yourself: the pattern repeats every nine years, so ${thisYear + 1} has the same square as ${y0}, when your star was also in ${back.palace === 'C' ? 'the centre' : 'the ' + F.NAMES[back.palace].toLowerCase()}. Does that description fit your ${y0}? Would the other eight have fitted just as well?`;

    // The contrast: same star, different sky
    const earlier = new Date(p.noon); earlier.setUTCFullYear(earlier.getUTCFullYear() - 9);
    const mine = RealSky.at(p.noon), other = RealSky.at(+earlier), moved = mine.filter((r, i) => r.constellation !== other[i].constellation).length;
    RealSky.table($('ki-sky'), 'Constellation behind each body at noon, universal time', ['Body', longDate(p.noon), `Nine years earlier, ${longDate(+earlier)}`], mine.map((r, i) => [r.body, r.constellation, other[i].constellation]));
    $('ki-contrast').textContent = `Both dates give the same main star, ${p.year}, yet ${moved} of ${mine.length} bodies were in a different constellation. The star number follows the calendar, not the planets.`;
    Zodiac.show(date);
    $('ki-output').hidden = false;
    return true;
  }
  $('ki-form').onsubmit = e => { e.preventDefault(); if (showPerson()) $('ki-output').scrollIntoView(); };

  // ---------- compass dials ----------
  const NS = 'http://www.w3.org/2000/svg';
  const svg = (tag, attrs, text) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); if (text) n.textContent = text; return n; };
  const at = (deg, r) => { const t = (deg - 90) * Math.PI / 180; return [100 + r * Math.cos(t), 100 + r * Math.sin(t)]; };
  function card(node) {                                      // the compass card: ring, 24 segment lines and 8 names
    const g = node.appendChild(svg('g', {}));
    g.append(svg('circle', { cx: 100, cy: 100, r: 92, class: 'ring' }));
    for (let d = 7.5; d < 360; d += 15) { const [x1, y1] = at(d, 92), [x2, y2] = at(d, (d - 7.5) % 45 === 15 ? 78 : 85); g.append(svg('line', { x1, y1, x2, y2, class: 'tick' })); }
    F.DIRS.forEach((n, i) => { const [x, y] = at(i * 45, 66); g.append(svg('text', { x, y, class: 'point' + (n === 'N' ? ' north' : ''), transform: node.id === 'compass' ? '' : `rotate(${i * 45} ${x} ${y})` }, n)); });
    return g;
  }
  const norm = deg => ((Math.round(deg) % 360) + 360) % 360, apart = (x, y) => Math.abs(((x - y + 540) % 360) - 180);
  const average = list => { const sum = f => list.reduce((t, d) => t + f(d * Math.PI / 180), 0); return Math.atan2(sum(Math.sin), sum(Math.cos)) * 180 / Math.PI; };
  const say = deg => `${norm(deg)}\u00b0 ${F.NAMES[F.segment(norm(deg)).palace].toLowerCase()}`;

  // Set by hand, in the form
  const dial = $('compass'), needle = svg('path', { d: 'M100 26 L110 104 L100 96 L90 104 Z', class: 'needle' });
  let chosen = false;                                        // false while the form still shows its starting value
  card(dial); dial.append(needle);
  function setFacing(deg, from) {
    deg = norm(deg); chosen = from !== 'start';
    if (from !== 'number') $('facing').value = deg;
    $('facing-slide').value = deg;
    needle.setAttribute('transform', `rotate(${deg} 100 100)`);
    const seg = F.segment(deg);
    $('facing-name').textContent = `Facing ${F.NAMES[seg.palace].toLowerCase()}, ${deg}\u00b0 (segment ${seg.code})`;
    $('home-output').hidden = true;
  }
  $('facing-slide').oninput = () => setFacing(+$('facing-slide').value);
  $('facing').oninput = () => { if ($('facing').value !== '' && $('facing').checkValidity()) setFacing(+$('facing').value, 'number'); else $('home-output').hidden = true; };
  dial.onclick = e => { const r = dial.getBoundingClientRect(); setFacing(Math.atan2(e.clientX - r.left - r.width / 2, r.top + r.height / 2 - e.clientY) * 180 / Math.PI); };
  $('facing-buttons').append(...F.DIRS.map((n, i) => { const b = make('button', F.NAMES[n]); b.type = 'button'; b.onclick = () => setFacing(i * 45); return b; }));

  // Live, from the phone
  const rose = card($('live-compass')), EVENT = 'ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation';
  $('live-compass').append(svg('path', { d: 'M100 2 L109 22 L91 22 Z', class: 'needle' }));
  let live = false, heard = false, recent = [], heading = null, steady = null, guess = null, saved = [];
  function onTurn(e) {
    const turn = (screen.orientation && screen.orientation.angle) || 0;
    const deg = typeof e.webkitCompassHeading === 'number' ? e.webkitCompassHeading + turn : e.absolute && e.alpha !== null ? 360 - e.alpha + turn : null;
    if (deg === null) return;
    heard = true;
    recent = [...recent, deg].slice(-12);                    // steady the needle by averaging the last few readings
    heading = norm(average(recent));
    rose.setAttribute('transform', `rotate(${-heading} 100 100)`);
    $('live-reading').textContent = say(heading);
    const tilted = Math.abs(e.beta || 0) > 25 || Math.abs(e.gamma || 0) > 25;
    if (!tilted) steady = heading;
    const rough = typeof e.webkitCompassAccuracy === 'number' && (e.webkitCompassAccuracy < 0 || e.webkitCompassAccuracy > 20);
    $('save-reading').hidden = false; $('save-reading').disabled = tilted;
    const help = tilted ? 'Hold the phone flat, like a tray.' : rough ? 'The compass needs a moment. Move the phone in a slow figure eight, then try again.' : 'Point the top edge straight away from the home, then save.';
    if ($('phone-help').textContent !== help) $('phone-help').textContent = help;
  }
  function stopPhone(text) {
    live = false; window.removeEventListener(EVENT, onTurn);
    $('phone').textContent = 'Start compass'; $('save-reading').hidden = true; $('phone-help').textContent = text;
  }
  $('phone').onclick = async () => {
    if (live) {                                              // stopping without saving still keeps the last flat reading
      const keep = !saved.length && steady !== null;
      stopPhone(keep ? 'Stopped. Your last reading was saved.' : 'Stopped.');
      if (keep) saveReading(steady);
      return;
    }
    if (!('DeviceOrientationEvent' in window)) return stopPhone('This browser has no compass. Open activeplanet.ca/flying-star.html on your phone, or set the direction by hand below.');
    try {
      if (typeof DeviceOrientationEvent.requestPermission === 'function' && await DeviceOrientationEvent.requestPermission() !== 'granted') return stopPhone('Compass access was not allowed. Reload the page to be asked again, or set the direction by hand below.');
    } catch (err) { return stopPhone('This browser did not allow the compass. Set the direction by hand below.'); }
    live = true; heard = false; recent = []; steady = null;
    if (!saved.length) guess = chosen ? +$('facing').value : null;
    $('phone').textContent = 'Stop'; $('phone-help').textContent = 'Waiting for the compass\u2026';
    window.addEventListener(EVENT, onTurn);
    $('live-compass').scrollIntoView({ block: 'center' });
    setTimeout(() => { if (live && !heard) stopPhone('No compass found. It needs a phone with a compass, and the live website rather than a file on a computer. You can also use your phone\'s own compass app and type the number in below.'); }, 4000);
  };
  // Every saved reading goes straight into the home form, unless the readings disagree
  const spreadOf = () => { const mean = average(saved); return Math.max(...saved.map(d => apart(d, mean))); };
  function showReadings() {
    $('readings').replaceChildren(...saved.map(d => make('li', say(d))));
    const agree = saved.length > 0 && spreadOf() <= 8;
    $('clear-readings').hidden = !saved.length; $('use-reading').hidden = !agree;
    if (!saved.length) { $('reading-result').textContent = ''; return; }
    const mean = norm(average(saved));
    if (!agree) { $('reading-result').textContent = 'These readings disagree, which usually means metal nearby, so the last one was not put in the form. Move further away, press Start over and try again.'; return; }
    const more = ['', ' Take two more to be sure.', ' They agree so far. One more to be sure.'][saved.length] || ' Your readings agree.';
    const against = guess === null ? '' : F.segment(guess).code === F.segment(mean).code ? ` That gives the same chart as the direction you had (${say(guess)}).` : ` You had ${say(guess)}, which is a different segment, so your chart may change.`;
    $('reading-result').replaceChildren(make('strong', `Your home faces about ${say(mean)}. Filled in on the home form.`), more + against);
    $('use-reading').textContent = $('move-year').value ? 'See my home reading' : 'Next: the year you moved in';
  }
  function saveReading(deg) {
    saved = [...saved, deg].slice(-5);
    if (spreadOf() <= 8) { setFacing(average(saved)); if ($('move-year').value) showHome(); }
    showReadings();
  }
  $('save-reading').onclick = () => saveReading(heading);
  $('clear-readings').onclick = () => { saved = []; showReadings(); };
  $('use-reading').onclick = () => {
    if (live) stopPhone('Stopped.');
    if ($('move-year').value && showHome()) return $('home-output').scrollIntoView();
    $('move-year').focus({ preventScroll: true }); $('move-year').scrollIntoView({ block: 'center' });
  };

  // ---------- Flying Star ----------
  $('move-year').max = thisYear + 1;
  $('move-year').oninput = () => { $('home-output').hidden = true; $('home-error').textContent = ''; };
  const badge = star => { const l = M.luck[F.luck(star, period)]; return make('span', l.label, 'badge ' + (l.good > 0 ? 'good' : l.good < -1 ? 'avoid' : 'plain')); };
  function showHome() {
    $('home-error').textContent = '';
    const year = +$('move-year').value, deg = +$('facing').value;
    if ($('facing').value === '' || !$('facing').checkValidity()) { $('home-error').textContent = 'Enter the direction as a whole number from 0 to 359.'; return false; }
    if (!$('move-year').value || !$('move-year').checkValidity()) { $('home-error').textContent = `Enter the year you moved in, from 1864 to ${thisYear + 1}.`; return false; }
    const h = F.home(F.periodOf(year), deg), annual = F.fly(F.yearStar(thisYear), 1), start = F.periodStart(year);
    $('home-title').textContent = `Period ${h.period} home facing ${F.NAMES[h.facing.palace].toLowerCase()}`;
    $('home-details').textContent = `Facing ${deg}\u00b0 (${h.facing.code}), backing onto ${F.NAMES[h.sitting.palace].toLowerCase()} (${h.sitting.code}). Moved in ${year}, in Period ${h.period} (${start} to ${start + 19}).`;
    const [pName, pText] = M.patterns[h.pattern];
    $('home-pattern').replaceChildren(make('strong', pName + '. '), pText);
    const flags = [];
    if (h.facing.nearEdge) flags.push('This direction is within 1.5\u00b0 of the line between two segments, where a small compass error changes the chart. Measure again, and try a few degrees either side.');
    if (year === start) flags.push(`Periods turn over about February 4. If you moved in during January ${year}, enter ${year - 1} instead.`);
    $('home-flags').replaceChildren(...flags.map(t => make('p', t, 'flag')));

    $('home-grid').replaceChildren(...GRID.map(p => {
      const c = make('div', '', 'cell' + (p === h.facing.palace ? ' front' : p === h.sitting.palace ? ' back' : '')), row = make('div', '', 'pair');
      row.append(make('span', String(h.mountain[p]), 'mountain'), make('strong', String(h.base[p])), make('span', String(h.water[p]), 'water'));
      c.append(make('span', F.NAMES[p], 'dir'), row, make('span', `${thisYear}: ${annual[p]}`, 'annual'));
      if (p === h.facing.palace) c.append(make('span', 'Front', 'you')); if (p === h.sitting.palace) c.append(make('span', 'Back', 'you'));
      return c;
    }));
    $('home-grid').setAttribute('aria-label', 'Flying Star chart with south at the top. The same numbers are listed square by square below.');

    const good = s => M.luck[F.luck(s, period)].good > 0;
    const useOf = p => { const m = h.mountain[p], w = h.water[p]; return m === 5 || w === 5 ? 'avoid' : good(m) && good(w) ? 'both' : good(w) ? 'water' : good(m) ? 'mountain' : 'none'; };
    const spot = p => F.NAMES[p].toLowerCase() + (p === h.facing.palace ? ' (front)' : p === h.sitting.palace ? ' (back)' : ''), where = star => (p => (p === 'C' ? 'the centre' : 'the ' + spot(p)))(GRID.find(p => annual[p] === star));
    const areas = use => GRID.filter(p => useOf(p) === use).map(spot).join(', ');
    $('home-short').replaceChildren(...[['Best all round', areas('both')], ['Good for doors, movement and work', areas('water')], ['Good for sleep and rest', areas('mountain')], ['Leave quiet', areas('avoid')], ['Little effect, use as storage', areas('none')],
      [`This year, ${thisYear}`, `The lucky ${period} visits ${where(period)}. The 5 visits ${where(5)}, so tradition leaves that area undisturbed.`]].filter(r => r[1]).map(([t, d]) => { const w = make('div'); w.append(make('dt', t), make('dd', d[0].toUpperCase() + d.slice(1))); return w; }));

    $('home-squares').replaceChildren(...GRID.map(p => {
      const m = h.mountain[p], w = h.water[p], a = annual[p], [name, text] = M.pairs[`${Math.min(m, w)}${Math.max(m, w)}`];
      const card = make('article', '', 'sky-panel area'), side = p === h.facing.palace ? ' (front)' : p === h.sitting.palace ? ' (back)' : '';
      const line = (label, s) => { const q = make('p'); q.append(`${label} ${M.stars[s].name}: ${M.stars[s].home}. `, badge(s)); return q; };
      card.append(make('h3', F.NAMES[p] + side), make('p', `${name} (${m} and ${w})`, 'muted'), make('p', text), make('h4', 'The two stars'), line('Back star', m), line('Front star', w), make('h4', 'How to use it'), make('p', M.use[useOf(p)]), make('p', `${thisYear} visitor: ${M.stars[a].name}, linked with ${M.stars[a].home}.`, 'muted'));
      return card;
    }));
    $('home-output').hidden = false;
    return true;
  }
  $('home-form').onsubmit = e => { e.preventDefault(); if (live) stopPhone('Stopped.'); if (showHome()) $('home-output').scrollIntoView(); };

  const noon = Date.parse(today + 'T12:00Z');
  RealSky.table($('home-sky'), `Real sky today, ${longDate(noon)}`, ['Body', 'Constellation behind it', 'Used in the reading?'], RealSky.at(noon).map(r => [r.body, r.constellation, r.body === 'Sun' ? 'Only to date the year' : 'No']));
  const P = s => `${s} (${M.stars[s].element})`, next = n => (period + n - 1) % 9 + 1;
  $('period-now').textContent = `We are in Period ${period} (${F.periodStart(thisYear)} to ${F.periodStart(thisYear) + 19}). Its lucky stars are ${P(period)}, now in season, then ${P(next(1))} and ${P(next(2))}, which are on their way in, though many teachers still treat ${next(2)} with care. ${P(next(8))} has just gone out but is still thought gentle, and 5 is the one to leave alone.`;

  // ---------- details handed over from the Astrology page: read once, then erased ----------
  setFacing(180, 'start');
  let given = null;
  try { given = JSON.parse(sessionStorage.getItem('ap-flying-star')); sessionStorage.removeItem('ap-flying-star'); } catch (err) { /* storage blocked: start empty */ }
  if (given) {
    if (given.birth) { birth.set(given.birth); showPerson(); }
    if (given.facing) setFacing(+given.facing);
    if (given.year) { $('move-year').value = given.year; if (given.facing) showHome(); }
  }
})();
