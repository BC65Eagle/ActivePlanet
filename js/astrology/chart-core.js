// Chart math. Positions come from Astronomy Engine; angles, houses and aspects are worked out here.
const ChartCore = (function () {
  const A = typeof module !== 'undefined' ? require('./vendor/astronomy-engine-2.1.19.min.js') : Astronomy;
  const SIGNS = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
  const BODIES = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'];
  const ASPECTS = [
    { name: 'Conjunction', angle: 0, orb: 8 }, { name: 'Sextile', angle: 60, orb: 5 }, { name: 'Square', angle: 90, orb: 7 },
    { name: 'Trine', angle: 120, orb: 7 }, { name: 'Opposition', angle: 180, orb: 8 }];
  const HOUR = 3600e3, DAY = 24 * HOUR;
  const mod = x => ((x % 360) + 360) % 360;
  const diff = (a, b) => mod(a - b + 180) - 180;
  const sin = d => Math.sin(d * Math.PI / 180), cos = d => Math.cos(d * Math.PI / 180), tan = d => Math.tan(d * Math.PI / 180);
  const atan2 = (y, x) => mod(Math.atan2(y, x) * 180 / Math.PI);
  const asin = x => Math.asin(x) * 180 / Math.PI;

  // ---- time zones: the browser's own copy of the IANA history, no lookup online ----
  const fmts = {};
  function offsetAt(ms, tz) {               // milliseconds to add to UTC to get local time
    const fixed = /^UTC([+-])(\d\d):(\d\d)$/.exec(tz);
    if (fixed) return (fixed[1] === '-' ? -1 : 1) * (+fixed[2] * 60 + +fixed[3]) * 60e3;
    const f = fmts[tz] || (fmts[tz] = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }));
    const p = {};
    f.formatToParts(ms).forEach(x => { p[x.type] = +x.value; });
    return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(ms / 1000) * 1000;
  }
  // localMs is the wall-clock time written as if it were UTC
  function localToUtc(localMs, tz) {
    const before = offsetAt(localMs - DAY, tz), after = offsetAt(localMs + DAY, tz);
    const ok = [...new Set([before, after])].filter(o => offsetAt(localMs - o, tz) === o);
    if (ok.length === 2) return { utc: localMs - Math.max(...ok), offset: Math.max(...ok), problem: 'twice', other: Math.min(...ok) };
    if (ok.length === 1) return { utc: localMs - ok[0], offset: ok[0] };
    return { utc: localMs - before, offset: before, problem: 'skipped' };
  }
  function offsetText(o) {
    const s = Math.abs(Math.round(o / 1000)), p = n => String(n).padStart(2, '0');
    return 'UTC' + (o < 0 ? '\u2212' : '+') + Math.floor(s / 3600) + ':' + p(Math.floor(s / 60) % 60) + (s % 60 ? ':' + p(s % 60) : '');
  }

  // ---- positions ----
  function longitude(body, ms) {            // apparent, geocentric, tropical (true equinox of date)
    return mod(A.Ecliptic(A.GeoVector(body, new Date(ms), true)).elon);
  }
  function position(body, ms) {
    const lon = longitude(body, ms);
    return { body, lon, retro: diff(longitude(body, ms + 6 * HOUR), longitude(body, ms - 6 * HOUR)) < 0 };
  }

  // ---- ascendant, midheaven, houses ----
  function houses(ms, lat, lonEast) {
    const t = A.MakeTime(new Date(ms)), e = A.e_tilt(t).tobl;
    const R = mod(A.SiderealTime(t) * 15 + lonEast);           // right ascension on the meridian
    const mc = atan2(sin(R), cos(R) * cos(e));
    const asc = atan2(cos(R), -(sin(R) * cos(e) + tan(lat) * sin(e)));
    if (Math.abs(lat) >= 90 - e) {                              // Placidus is undefined inside the polar circles
      const first = Math.floor(asc / 30) * 30;
      return { system: 'Whole sign', asc, mc, cusps: Array.from({ length: 12 }, (_, i) => mod(first + 30 * i)) };
    }
    // Placidus: the cusp is the ecliptic degree that has covered 1/3 or 2/3 of its own day (or night) arc
    const cusp = raOf => {
      let ra = R, ad = 0;
      for (let i = 0; i < 100; i++) {
        ra = raOf(ad);
        ad = asin(tan(lat) * tan(e) * sin(ra));
      }
      return atan2(sin(ra), cos(ra) * cos(e));
    };
    const c11 = cusp(ad => R + (90 + ad) / 3), c12 = cusp(ad => R + 2 * (90 + ad) / 3);
    const c2 = cusp(ad => R + 180 - 2 * (90 - ad) / 3), c3 = cusp(ad => R + 180 - (90 - ad) / 3);
    const half = [asc, c2, c3, mod(mc + 180), mod(c11 + 180), mod(c12 + 180)];
    return { system: 'Placidus', asc, mc, cusps: half.concat(half.map(x => mod(x + 180))) };
  }
  function houseOf(lon, cusps) {
    return 1 + cusps.findIndex((c, i) => mod(lon - c) < mod(cusps[(i + 1) % 12] - c));
  }

  function aspects(planets) {
    const out = [];
    planets.forEach((a, i) => planets.slice(i + 1).forEach(b => {
      const sep = Math.abs(diff(a.lon, b.lon));
      const hit = ASPECTS.find(x => Math.abs(sep - x.angle) <= x.orb);
      if (hit) out.push({ a: a.body, b: b.body, name: hit.name, orb: Math.abs(sep - hit.angle) });
    }));
    return out.sort((x, y) => x.orb - y.orb);
  }

  const sign = lon => Math.floor(mod(lon) / 30);

  // Bodies that change sign between two moments, with the time of the change
  function signChanges(from, to) {
    return BODIES.filter(b => sign(longitude(b, from)) !== sign(longitude(b, to))).map(body => {
      const s0 = sign(longitude(body, from));
      let lo = from, hi = to;
      while (hi - lo > 1000) { const m = (lo + hi) / 2; if (sign(longitude(body, m)) === s0) lo = m; else hi = m; }
      return { body, before: SIGNS[s0], after: SIGNS[sign(longitude(body, to))], at: hi };
    });
  }

  // date 'YYYY-MM-DD', time 'HH:MM' or null when unknown
  function chart({ date, time, lat, lon, tz }) {
    const [y, m, d] = date.split('-').map(Number);
    const [hh, mm] = (time || '12:00').split(':').map(Number);
    const midnight = Date.UTC(y, m - 1, d);
    const when = localToUtc(midnight + hh * HOUR + mm * 60e3, tz);
    const c = { ...when, planets: BODIES.map(b => position(b, when.utc)) };
    c.aspects = aspects(c.planets);
    if (time) {
      c.houses = houses(when.utc, lat, lon);
      c.planets.forEach(p => { p.house = houseOf(p.lon, c.houses.cusps); });
    } else {
      const from = localToUtc(midnight, tz).utc, to = localToUtc(midnight + DAY, tz).utc;
      c.changes = signChanges(from, to).map(x => ({ ...x, local: x.at + offsetAt(x.at, tz) }));
      c.moonRange = [longitude('Moon', from), longitude('Moon', to)];
    }
    return c;
  }

  function fmt(lon) {
    const total = Math.floor(mod(lon) * 60 + 1e-6), deg = Math.floor(total / 60);
    return { sign: SIGNS[Math.floor(deg / 30) % 12], signIndex: Math.floor(deg / 30) % 12, text: `${deg % 30}\u00b0${String(total % 60).padStart(2, '0')}\u2032` };
  }

  return { SIGNS, BODIES, ASPECTS, chart, fmt, mod, diff, offsetAt, offsetText, localToUtc, houses };
})();
if (typeof module !== 'undefined') module.exports = ChartCore;
