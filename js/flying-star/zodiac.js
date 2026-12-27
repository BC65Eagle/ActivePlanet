// Chinese zodiac: finds Lunar New Year from the real Sun and Moon, then the animal and element. Wording is in zodiac-meanings.js.
const Zodiac = (function () {
  const DAY = 86400e3, mod = (x, n) => ((x % n) + n) % n, ELEMENTS = ['Wood', 'Fire', 'Earth', 'Metal', 'Water'];
  const dayOf = (ms, tz) => Math.floor((ms + tz * 3600e3) / DAY), startOf = (day, tz) => day * DAY - tz * 3600e3;    // local calendar days
  const sector = (day, tz) => Math.floor(Astronomy.SunPosition(new Date(startOf(day, tz))).elon / 30);
  const cache = {};

  // The month holding the winter solstice is always month 11. If 13 months fit before the next one, the first
  // month in which the Sun enters no new 30 degree sector is a repeat. New Year is the start of month 1.
  function newYear(year, tz) {
    const key = year + '/' + tz;
    if (cache[key]) return cache[key];
    const solstice = y => Astronomy.Seasons(y).dec_solstice.date.getTime();
    const first = dayOf(solstice(year - 1), tz), last = dayOf(solstice(year), tz), moons = [];
    for (let t = solstice(year - 1) - 32 * DAY; moons.length < 16;) { const ms = Astronomy.SearchMoonPhase(0, new Date(t), 40).date.getTime(); moons.push({ ms, day: dayOf(ms, tz) }); t = ms + DAY; }
    const a = moons.filter(m => m.day <= first).length - 1, b = moons.filter(m => m.day <= last).length - 1;
    let start = a + 2;
    if (b - a === 13) {
      let leap = a + 1;
      while (sector(moons[leap].day, tz) !== sector(moons[leap + 1].day, tz)) leap++;
      if (leap <= a + 2) start = a + 3;
    }
    return cache[key] = moons[start];
  }
  const iso = day => new Date(day * DAY).toISOString().slice(0, 10);
  // China used Beijing's local time (7:45:40 ahead) until 1929. Vietnam moved to its own time zone, and so its own calendar, in 1968
  const zone = (year, viet) => (year < 1929 ? 7 + 45 / 60 + 40 / 3600 : viet && year >= 1968 ? 7 : 8);
  const starts = (year, viet) => iso(newYear(year, zone(year, viet)).day);
  function yearOf(date, viet) { const y = +date.slice(0, 4); return date < starts(y, viet) ? y - 1 : y; }
  const sign = year => ({ animal: mod(year - 4, 12), element: Math.floor(mod(year - 4, 10) / 2), yang: year % 2 === 0 });
  function tie(a, b) {
    if (a === b) return 'same';
    if (mod(a - b, 12) === 6) return 'clash';
    if (mod(a - b, 4) === 0) return 'trine';
    return { 1: 'friend', 7: 'harm' }[(a + b) % 12] || 'neutral';
  }
  const meets = (mine, year) => ['same', 'youFeed', 'youControl', 'controlsYou', 'feedsYou'][mod(year - mine, 5)];

  // ---------- display ----------
  const $ = id => document.getElementById(id), M = ZodiacMeanings;
  const make = (tag, text, cls) => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; };
  const nice = (day, opts) => new Date(day + 'T12:00Z').toLocaleDateString('en-CA', { timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric', ...opts });
  const an = word => (/^[AEIOU]/.test(word) ? 'an ' : 'a ') + word;
  const todayHere = () => { const now = new Date(); return new Date(now.getTime() - now.getTimezoneOffset() * 60e3).toISOString().slice(0, 10); };
  let viet = false, date = '';
  const animal = i => ({ ...M.animals[i], ...(viet && M.vietnamese[i]) });
  const others = (mine, kind) => M.animals.map((_, i) => i).filter(i => i !== mine && tie(mine, i) === kind).map(i => animal(i).name);
  const row = (label, text) => { const d = make('div'); d.append(make('dt', label), make('dd', text)); return d; };

  function draw() {
    const year = yearOf(date, viet), s = sign(year), me = animal(s.animal), el = ELEMENTS[s.element], began = starts(year, viet);
    const festival = viet ? 'T\u1ebft (Vietnamese New Year)' : 'Lunar New Year';
    [...$('zodiac-kind').children].forEach((b, i) => b.setAttribute('aria-pressed', String((i === 1) === viet)));
    $('zodiac-icon').textContent = me.icon;
    $('zodiac-title').textContent = `You are ${an(el)} ${me.name}`;
    $('zodiac-dates').textContent = `The ${el} ${me.name} year ran from ${nice(began)} to the day before ${nice(starts(year + 1, viet))}. The same animal and element come together only once in 60 years.`;

    const flags = [], calendar = +date.slice(0, 4);
    if (year !== calendar) flags.push(`${festival} fell on ${nice(starts(calendar, viet), { year: undefined })} in ${calendar}, after this birth date, so it belongs to the ${year} year. Charts that go by January 1 get this wrong.`);
    if ([began, starts(year + 1, viet)].some(d => Math.abs(Date.parse(date) - Date.parse(d)) <= DAY)) flags.push('This birth date is right at the turn of the year. The time and place of birth could change the animal, so read the neighbouring one too.');
    const rival = yearOf(date, !viet);
    if (rival !== year) flags.push(`The two calendars disagree here. The ${viet ? 'Chinese' : 'Vietnamese'} one puts this date in the ${rival} year.`);
    $('zodiac-flags').replaceChildren(...flags.map(t => make('p', t, 'flag')));

    $('zodiac-about').replaceChildren(
      row('Character', me.nature), row('Strengths', `Said to be ${me.strengths}.`), row('Watch for', `Tradition warns about ${me.care}.`), row('Work', me.work), row('Love and friendship', me.love),
      row(`Your element, ${el}`, `${M.elements[el]} ${M.polarity[s.yang ? 'yang' : 'yin']}`));
    const thisSign = [0, 1].map(n => { const y = yearOf(todayHere(), viet) + n; return `${y} is said to be ${M.year[tie(s.animal, sign(y).animal)][0].replace(/^An? /, m => m.toLowerCase()).replace(/^Your/, 'your')}`; });
    $('zodiac-short').textContent = `Said to be ${me.strengths}. Best matches: ${[...others(s.animal, 'friend'), ...others(s.animal, 'trine')].join(', ')}. ${thisSign.join(', and ')}.`;
    $('zodiac-pairs').replaceChildren(
      row('Closest match', `The ${others(s.animal, 'friend')[0]}, called your secret friend.`), row('Easy company', `The ${others(s.animal, 'trine').join(' and the ')}, who complete your group of three.`),
      row('Takes more effort', `The ${others(s.animal, 'clash')[0]}, your opposite, and the ${others(s.animal, 'harm')[0]}.`));

    const current = yearOf(todayHere(), viet);
    $('zodiac-years').replaceChildren(...[current, current + 1].map(y => {
      const t = sign(y), a = animal(t.animal), [name, text] = M.year[tie(s.animal, t.animal)], box = make('div');
      box.append(make('h3', `${y}, ${ELEMENTS[t.element]} ${a.name}: ${name.toLowerCase()}`), make('p', `Starts ${nice(starts(y, viet))}`, 'muted'), make('p', text), make('p', M.meets[meets(s.element, t.element)]), make('p', `For everyone, ${an(a.name)} year is said to be about ${a.theme}.`));
      return box;
    }));

    // The contrast: a real calendar, but a counted animal
    const born = Date.parse(date + 'T12:00Z'), before = new Date(born); before.setUTCFullYear(before.getUTCFullYear() - 12);
    const jupiter = ms => RealSky.at(ms).find(r => r.body === 'Jupiter').constellation, tz = zone(year, viet), moon = newYear(year, tz).ms, sun = RealSky.at(moon)[0];
    const clock = new Date(moon + tz * 3600e3).toLocaleString('en-CA', { timeZone: 'UTC', month: 'long', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
    RealSky.table($('zodiac-sky'), 'What the reading uses, and what was in the sky', ['Part of the reading', 'Real sky'], [
      ['Start of your zodiac year', `New Moon on ${clock} (${viet && tz === 7 ? 'Vietnam' : 'China'} time)`],
      ['Season it started in', `Sun in front of ${sun.constellation}`],
      ['Your animal, one of 12', `Jupiter in front of ${jupiter(born)} when you were born`],
      ['The same animal, 12 years earlier', `Jupiter in front of ${jupiter(+before)}`]]);
  }
  $('zodiac-kind').append(...['Chinese', 'Vietnamese'].map((label, i) => { const b = make('button', label); b.type = 'button'; b.onclick = () => { viet = i === 1; draw(); }; return b; }));
  function show(birth) { date = birth; draw(); }
  return { show, starts, yearOf, sign, tie, meets, ELEMENTS };
})();
