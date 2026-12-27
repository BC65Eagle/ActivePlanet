// The real sky for a date: which constellation each body is in front of, next to its astrology sign.
// Used by the "How it works" boxes on the Astrology and Flying Star pages.
const RealSky = (function () {
  const BODIES = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'];
  const SIGNS = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
  const SAME = { Scorpius: 'Scorpio', Capricornus: 'Capricorn' };        // astronomers and astrologers spell two of them differently

  function at(ms) {
    return BODIES.map(body => {
      const v = Astronomy.GeoVector(body, new Date(ms), true), eq = Astronomy.EquatorFromVector(v);
      const lon = Astronomy.Ecliptic(v).elon, sign = SIGNS[Math.floor((((lon % 360) + 360) % 360) / 30)];
      const constellation = Astronomy.Constellation(eq.ra, eq.dec).name;
      return { body, sign, constellation, same: (SAME[constellation] || constellation) === sign };
    });
  }
  function table(node, caption, head, rows) {
    node.replaceChildren();
    node.createCaption().textContent = caption;
    const hr = node.createTHead().insertRow(), b = node.createTBody();
    head.forEach(h => { const th = document.createElement('th'); th.scope = 'col'; th.textContent = h; hr.append(th); });
    rows.forEach(r => { const tr = b.insertRow(); r.forEach(c => { tr.insertCell().textContent = c; }); });
  }
  return { at, table };
})();
