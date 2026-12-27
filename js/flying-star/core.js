// Star arithmetic for Flying Star (a home) and Nine Star Ki (a person). Wording is in meanings.js.
// The only thing taken from the sky is the Sun's position, which marks where the solar year and months begin.
const FlyingStar = (function () {
  const DAY = 86400e3;
  const mod = (x, n) => ((x % n) + n) % n;
  const wrap = n => mod(n - 1, 9) + 1;                       // keep a star between 1 and 9
  const PATH = ['C', 'NW', 'W', 'NE', 'S', 'N', 'SW', 'E', 'SE'];   // the order the stars move around the Lo Shu square
  const HOME = { C: 5, N: 1, NE: 8, E: 3, SE: 4, S: 9, SW: 2, W: 7, NW: 6 };
  const DIRS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const NAMES = { C: 'Centre', N: 'North', NE: 'Northeast', E: 'East', SE: 'Southeast', S: 'South', SW: 'Southwest', W: 'West', NW: 'Northwest' };

  function fly(centre, step) { return Object.fromEntries(PATH.map((p, i) => [p, wrap(centre + step * i)])); }

  // ---- the 24 directions of 15 degrees each ----
  function segment(deg) {
    const i = Math.floor(mod(deg + 22.5, 360) / 15), into = mod(deg + 22.5, 15);
    return { palace: DIRS[Math.floor(i / 3)], third: i % 3 + 1, code: DIRS[Math.floor(i / 3)] + (i % 3 + 1), nearEdge: Math.min(into, 15 - into) < 1.5 };
  }
  // Odd stars go forward from the first third of their direction and backward from the others; even stars the reverse
  function step(star, seg) {
    const n = star === 5 ? HOME[seg.palace] : star;          // the 5 has no direction of its own, so it follows the palace it is in
    return (n % 2 === 1) === (seg.third === 1) ? 1 : -1;
  }

  const periodOf = year => mod(Math.floor((year - 1864) / 20), 9) + 1;     // 1864 began a Period 1
  const periodStart = year => 1864 + 20 * Math.floor((year - 1864) / 20);

  function home(period, facingDeg) {
    const facing = segment(facingDeg), sitting = segment(facingDeg + 180), base = fly(period, 1);
    const mountain = fly(base[sitting.palace], step(base[sitting.palace], sitting));
    const water = fly(base[facing.palace], step(base[facing.palace], facing));
    const m = mountain[facing.palace] === period ? 'front' : 'back', w = water[facing.palace] === period ? 'front' : 'back';
    return { period, facing, sitting, base, mountain, water, pattern: m === w ? m : m === 'back' ? 'good' : 'reversed' };
  }

  // ---- solar years and months: the year turns when the Sun reaches 315 degrees, about February 4 ----
  const sunAt = ms => Astronomy.SunPosition(new Date(ms)).elon;
  function solar(ms) {
    const d = new Date(ms), lon = sunAt(ms), early = d.getUTCMonth() < 2 && lon < 315 && lon > 200;
    return { year: d.getUTCFullYear() - (early ? 1 : 0), month: Math.floor(mod(lon - 315, 360) / 30) };
  }
  const yearStar = year => mod(2017 - year, 9) + 1;          // 2017 was a 1, and the numbers count down
  const monthStar = (star, month) => wrap([5, 8, 2][star % 3] - month);    // first month: 8 for years 1 4 7, 2 for 2 5 8, 5 for 3 6 9
  function person(date) {                                    // 'YYYY-MM-DD'
    const noon = Date.parse(date + 'T12:00Z'), s = solar(noon), a = solar(noon - DAY), b = solar(noon + DAY);
    const year = yearStar(s.year);
    return { noon, solarYear: s.year, year, month: monthStar(year, s.month),
      yearEdge: a.year !== b.year, monthEdge: a.month !== b.month };
  }
  const placeIn = (star, year) => { const g = fly(yearStar(year), 1), p = PATH.find(k => g[k] === star); return { palace: p, home: HOME[p] }; };

  // January to the next January: when each star month starts, and the star in the centre of its square
  function months(year) {
    return Array.from({ length: 13 }, (_, k) => {
      const month = k ? k - 1 : 11, lon = (315 + 30 * month) % 360;
      return { index: k, start: Astronomy.SearchSunLongitude(lon, new Date(Date.UTC(year, k, 1)), 12).date.getTime(), centre: monthStar(yearStar(k ? year : year - 1), month) };
    });
  }
  const palaceOf = (star, centre) => { const g = fly(centre, 1); return PATH.find(p => g[p] === star); };

  function luck(star, period) {
    if (star === period) return 'current';
    if (star === 5) return 'five';
    if (star === wrap(period + 1)) return 'next';
    if (star === wrap(period + 2)) return 'later';
    if (star === wrap(period - 1)) return 'past';
    return 'out';
  }
  return { PATH, DIRS, NAMES, HOME, fly, segment, periodOf, periodStart, home, solar, yearStar, monthStar, person, placeIn, months, palaceOf, luck };
})();
