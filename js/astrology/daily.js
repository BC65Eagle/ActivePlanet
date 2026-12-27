// Today's reading for the 12 signs, from today's real planet positions, plus the step on to Flying Star.
(function () {
  const $ = id => document.getElementById(id), M = DailyMeanings, SIGNS = ChartCore.SIGNS, AREAS = Reading.tables.HOUSES;
  const make = (tag, text, cls) => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; };
  const the = b => (b === 'Sun' || b === 'Moon' ? 'the ' + b : b), cap = s => s[0].toUpperCase() + s.slice(1);

  const now = new Date(), pad = n => String(n).padStart(2, '0');
  const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const sky = ChartCore.chart({ date, time: null, lat: 0, lon: 0, tz: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC' });   // drawn for noon
  const by = Object.fromEntries(sky.planets.map(p => [p.body, p])), signOf = body => Math.floor(by[body].lon / 30);
  const longDate = now.toLocaleDateString('en-CA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const SLOW = ['Uranus', 'Neptune', 'Pluto'];
  const links = sky.aspects.filter(a => !(SLOW.includes(a.a) && SLOW.includes(a.b)));

  function readingFor(sign) {
    const house = body => ((signOf(body) - sign + 12) % 12), area = body => AREAS[house(body)][1];     // whole signs counted from the reader's sign
    const ruler = M.ruler[sign], link = links.find(a => a.a === ruler || a.b === ruler) || links[0];
    const short = `Said to be a day that feels ${M.moonMood[signOf('Moon')]}, with the focus on ${area('Moon')}. The bigger theme this month is ${area('Sun')}.`;
    const lines = [['Mood today', `The Moon is in ${SIGNS[signOf('Moon')]}, so the mood of the day is said to be ${M.moonMood[signOf('Moon')]}. ${M.moon[house('Moon')]}`], ['This month', M.sun[house('Sun')]]];
    if (ruler !== 'Sun' && ruler !== 'Moon') lines.push([`Your ruling planet: ${ruler}`, `${ruler} is in ${SIGNS[signOf(ruler)]}, which is said to send your ${M.planet[ruler]} toward ${area(ruler)}.${by[ruler].retro ? ' ' + M.retro : ''}`]);
    if (link) {
      const where = house(link.a) === house(link.b) ? `Look for it in ${area(link.a)}.` : `Look for it between ${area(link.a)} on one side and ${area(link.b)} on the other.`;
      lines.push(['Planets in contact', `${cap(the(link.a))} and ${the(link.b)} are ${M.aspect[link.name]} (${link.name.toLowerCase()}), linking ${M.planet[link.a]} with ${M.planet[link.b]}. ${where}`]);
    }
    return { short, lines };
  }

  function card(sign) {
    const a = make('article', '', 'sky-panel area'), r = readingFor(sign), box = make('div', '', 'in-short');
    box.append(make('h4', 'Summary'), make('p', r.short));
    a.append(make('h3', `${M.glyphs[sign]}\uFE0E ${SIGNS[sign]}`), make('p', M.dates[sign], 'muted'), box, ...r.lines.flatMap(([h, t]) => [make('h4', h), make('p', t)]));
    return a;
  }
  let all = false, chosen = signOf('Sun');
  function draw() {
    $('daily-cards').replaceChildren(...(all ? SIGNS.map((_, i) => i) : [chosen]).map(card));
    $('daily-cards').classList.toggle('one', !all);
    [...$('daily-signs').children].forEach((b, i) => b.setAttribute('aria-pressed', String(!all && i === chosen)));
    $('daily-all').textContent = all ? 'Show one sign' : 'Show all 12 signs';
  }
  $('daily-signs').append(...SIGNS.map((s, i) => { const b = make('button', `${M.glyphs[i]}\uFE0E ${s}`); b.type = 'button'; b.onclick = () => { all = false; chosen = i; draw(); }; return b; }));
  $('daily-all').onclick = () => { all = !all; draw(); };
  $('daily-date').textContent = longDate;
  const moved = sky.changes.find(x => x.body === 'Moon');
  $('daily-moon').textContent = moved ? `The Moon changes sign today, from ${moved.before} to ${moved.after}. This reading uses its place at noon.` : '';
  draw();

  // How it works: today's signs beside the constellations the planets are really in
  const real = RealSky.at(sky.utc), off = real.filter(r => !r.same).length;
  RealSky.table($('daily-sky'), `Noon, ${longDate}`, ['Body', 'Astrology sign', 'Real constellation'], real.map(r => [r.body, r.sign, r.constellation]));
  $('daily-count').textContent = `Today ${off} of ${real.length} are in front of a different constellation than their sign says.`;

  // Step 2: on to Flying Star, handing over the details inside this tab only
  $('next-year').max = now.getFullYear();
  $('next-form').onsubmit = e => {
    e.preventDefault();
    const year = $('next-year').value;
    if (year && !$('next-year').checkValidity()) { $('next-error').textContent = `Enter a year from 1864 to ${now.getFullYear()}.`; return; }
    try { sessionStorage.setItem('ap-flying-star', JSON.stringify({ birth: TypedFields.readDate($('date').value), facing: $('next-facing').value, year })); } catch (err) { /* storage blocked: the next page simply opens empty */ }
    location.href = 'flying-star.html';
  };
})();
