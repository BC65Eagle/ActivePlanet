// Spinning Earth for every canvas.globe that isn't already 3D, built from NASA imagery: Blue Marble for the day side, Black Marble city lights for the night side.
// The centre longitude moves west over time so land drifts left to right like the real Earth. The sun stays put while the Earth turns, so cities light up as they roll into night. No libraries.
// Maps: images/earth-day.jpg and images/earth-lights.jpg (made by tools/make_globe_maps.py). Still image when reduced motion is on.
(function () {
  var base = new URL('../images/', document.currentScript.src).href;
  Array.prototype.forEach.call(document.querySelectorAll('canvas.globe:not(.is-3d)'), function (canvas) { spin(canvas, base); });

function spin(canvas, base) {
  if (!canvas.getContext) return;
  var ctx = canvas.getContext('2d');

  var TURN_SECONDS = 50;                       // one full turn
  var START_LON = -20;                         // first view: the Americas lit up at night, Europe and Africa in daylight
  var TILT = 0;                                // no sideways lean: north straight up, so the Earth turns level left to right
  var PITCH = 12 * Math.PI / 180;              // north pole tips a little toward the viewer
  var SUN = norm([0.72, 0.28, 0.42]);          // light from the right and a little in front: about two thirds lit, a night band with city lights on the left
  var GLOW = [255, 178, 92], CORE = [255, 244, 222];  // amber sodium glow, white-hot city centres

  var day, lights, TW, TH, LW, LH;
  var N, out, idx, u0, row, lrow, dayW, nightW, rim, edge;
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function norm(v) { var l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; }

  function pixels(img) {
    var c = document.createElement('canvas');
    c.width = img.width; c.height = img.height;
    var g = c.getContext('2d');
    g.drawImage(img, 0, 0);
    return g.getImageData(0, 0, c.width, c.height).data;
  }

  function load(src) {
    if (window.localMap) return window.localMap(src, true);   // opened straight from the folder (js/local-preview.js)
    return new Promise(function (ok, fail) {
      var img = new Image();
      img.onload = function () { ok(img); };
      img.onerror = fail;
      img.src = base + src;
    });
  }

  // Work out, once per size, which map row and column each screen pixel shows and how much sun it gets
  function setup() {
    N = Math.min(Math.round(canvas.clientWidth * Math.min(window.devicePixelRatio || 1, 2)), 560);
    canvas.width = canvas.height = N;
    out = ctx.createImageData(N, N);
    var R = N / 2, list = [];
    var cr = Math.cos(TILT), sr = Math.sin(TILT), cp = Math.cos(PITCH), sp = Math.sin(PITCH);
    for (var py = 0; py < N; py++) {
      for (var px = 0; px < N; px++) {
        var x = (px + 0.5 - R) / R, y = (R - py - 0.5) / R, d2 = x * x + y * y;
        if (d2 >= 1) continue;
        var z = Math.sqrt(1 - d2);
        // Undo the lean (roll) and the tip (pitch) to get the point in Earth coordinates
        var x1 = x * cr + y * sr, y1 = -x * sr + y * cr;
        var ey = y1 * cp + z * sp, ez = -y1 * sp + z * cp;
        var lat = Math.asin(Math.max(-1, Math.min(1, ey))), lon = Math.atan2(x1, ez);
        var sun = x * SUN[0] + y * SUN[1] + z * SUN[2];
        var dayAmt = Math.min(1, Math.max(0, (sun + 0.12) / 0.3));   // soft dusk line
        var v = 0.5 - lat / Math.PI;
        list.push([py * N + px, lon / (2 * Math.PI) + 0.5,
          Math.min(TH - 1, Math.floor(v * TH)), Math.min(LH - 1, Math.floor(v * LH)),
          dayAmt * (0.35 + 0.75 * Math.max(0, sun)), 1 - dayAmt,
          Math.pow(1 - z, 3), Math.min(1, (1 - Math.sqrt(d2)) * R * 1.5)]);
      }
    }
    var n = list.length;
    idx = new Uint32Array(n); u0 = new Float32Array(n); row = new Uint32Array(n); lrow = new Uint32Array(n);
    dayW = new Float32Array(n); nightW = new Float32Array(n); rim = new Float32Array(n); edge = new Float32Array(n);
    for (var i = 0; i < n; i++) {
      var p = list[i];
      idx[i] = p[0]; u0[i] = p[1]; row[i] = p[2]; lrow[i] = p[3]; dayW[i] = p[4]; nightW[i] = p[5]; rim[i] = p[6]; edge[i] = p[7];
    }
  }

  function draw(lon) {
    var o = out.data, shift = lon / 360;
    for (var i = 0; i < idx.length; i++) {
      var f = (u0[i] + shift) % 1; if (f < 0) f += 1;
      var t = (row[i] * TW + ((f * TW) | 0)) * 4, k = idx[i] * 4;
      var nw = nightW[i], dw = dayW[i], h = rim[i];
      // City lights: dim towns stay small amber points, bright cities burn to white at the centre
      var l = lights[(lrow[i] * LW + ((f * LW) | 0)) * 4] / 255 * nw;
      var glow = Math.min(1, l * 3.2), core = l > 0.3 ? Math.min(1, (l - 0.3) * 2.2) : 0;
      // Day colour, faint blue continents on the night side, the lights, and a blue haze at the edge
      var r = day[t] * dw + day[t] * 0.05 * nw + GLOW[0] * glow + (CORE[0] - GLOW[0]) * core;
      var g = day[t + 1] * dw + day[t + 1] * 0.07 * nw + GLOW[1] * glow + (CORE[1] - GLOW[1]) * core;
      var b = day[t + 2] * dw + day[t + 2] * 0.14 * nw + GLOW[2] * glow + (CORE[2] - GLOW[2]) * core;
      var haze = h * (0.25 + 0.75 * (1 - nw));
      o[k] = r * (1 - haze) + 110 * haze;
      o[k + 1] = g * (1 - haze) + 175 * haze;
      o[k + 2] = b * (1 - haze) + 255 * haze;
      o[k + 3] = 255 * edge[i];
    }
    ctx.putImageData(out, 0, 0);
  }

  Promise.all([load('earth-day.jpg'), load('earth-lights.jpg')]).then(function (imgs) {
    day = pixels(imgs[0]); TW = imgs[0].width; TH = imgs[0].height;
    lights = pixels(imgs[1]); LW = imgs[1].width; LH = imgs[1].height;
    canvas.hidden = false;
    setup();

    var lon = START_LON, last = 0, visible = true, frame = null;
    function tick(now) {
      frame = null;
      if (now - last >= 33) {                    // about 30 fps is smooth enough and easy on phones
        if (last) lon -= (Math.min(now - last, 100) / 1000) * 360 / TURN_SECONDS;
        last = now;
        draw(lon);
      }
      if (visible) frame = requestAnimationFrame(tick);
    }
    function play() { if (!still && visible && !frame && !document.hidden) { last = 0; frame = requestAnimationFrame(tick); } }

    draw(lon);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { visible = e[0].isIntersecting; play(); }).observe(canvas);
    }
    document.addEventListener('visibilitychange', play);
    window.addEventListener('resize', function () {
      var size = Math.min(Math.round(canvas.clientWidth * Math.min(window.devicePixelRatio || 1, 2)), 560);
      if (size !== N) { setup(); draw(lon); }
    });
    play();
  }).catch(function () { canvas.hidden = true; });
}
})();
