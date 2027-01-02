// Slope and area on the curve y = x squared (Mathematics page). Nothing is stored or sent.
(function () {
  const $ = id => document.getElementById(id), svg = $('math-graph');
  if (!svg) return;
  const X = x => 50 + x * 170, Y = y => 370 - y * 35, put = (tag, attrs, text) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (text !== undefined) e.textContent = text; svg.appendChild(e); };
  const line = (x1, y1, x2, y2, c) => put('line', { x1: X(x1), y1: Y(y1), x2: X(x2), y2: Y(y2), class: c }), n2 = v => String(Math.round(v * 100) / 100).replace('-', '−');
  function draw() {
    const a = +$('math-x').value, n = +$('math-n').value, w = 3 / n; let sum = 0;
    svg.replaceChildren();
    for (let i = 0; i < n; i++) { const h = (i * w) ** 2; sum += h * w; put('rect', { x: X(i * w), y: Y(h), width: w * 170, height: h * 35, class: 'strip' }); }
    line(0, 0, 3.3, 0, 'axis'); line(0, 0, 0, 10, 'axis');
    for (const x of [1, 2, 3]) put('text', { x: X(x), y: Y(0) + 20, 'text-anchor': 'middle' }, x);
    for (const y of [3, 6, 9]) put('text', { x: X(0) - 10, y: Y(y) + 5, 'text-anchor': 'end' }, y);
    put('path', { d: 'M' + Array.from({ length: 64 }, (_, i) => X(i / 20) + ' ' + Y((i / 20) ** 2)).join('L'), class: 'curve' });
    // the touching line, y = 2a(x - a) + a², kept inside the picture
    const at = x => 2 * a * (x - a) + a * a, lo = a ? Math.max(0, a / 2) : 0, hi = a ? Math.min(3.4, (10 + a * a) / (2 * a)) : 3.4;
    line(lo, at(lo), hi, at(hi), 'touch'); put('circle', { cx: X(a), cy: Y(a * a), r: 8, class: 'spot' });
    $('math-slope').textContent = `At x = ${n2(a)}, the height is ${n2(a * a)} and the slope is ${n2(2 * a)}. The slope is always twice x.`;
    $('math-area').textContent = `${n} strip${n > 1 ? 's' : ''} under the curve from 0 to 3 add${n > 1 ? '' : 's'} up to ${n2(sum)}. The true area is exactly 9.`;
  }
  $('math-x').addEventListener('input', draw); $('math-n').addEventListener('input', draw);
  $('math-panel').hidden = false; draw();
})();
