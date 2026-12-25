// Starfield behind every .banner: thousands of stars of different brightness and colour, a faint Milky Way band
// with dust, and a few bright stars with a soft glow. Drawn once (and again on resize) on a canvas; no images to load.
// The plain CSS dots in style.css stay as the fallback, and are hidden once this has drawn.
(function () {
  if (location.protocol === 'file:') {         // opened straight from the folder: the globes need a helper there (tools/make_local_preview.py)
    var helper = document.createElement('script');
    helper.src = new URL('local-preview.js', document.currentScript.src).href;
    document.body.appendChild(helper);
  }
  var banners = document.querySelectorAll('.banner');
  if (!banners.length) return;

  // Star colours by temperature: blue-white, white, pale yellow, orange
  var TINTS = [[190, 210, 255], [225, 232, 255], [255, 255, 255], [255, 244, 225], [255, 222, 180], [255, 196, 150]];
  var TINT_ODDS = [0.14, 0.26, 0.28, 0.18, 0.1, 0.04];

  function rng(seed) {                         // same sky every time
    return function () {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }
  function gauss(r) { return (r() + r() + r() + r() - 2) * 0.87; }
  function tint(r) {
    var x = r(), i = 0;
    while (i < TINTS.length - 1 && x > TINT_ODDS[i]) { x -= TINT_ODDS[i]; i++; }
    return TINTS[i];
  }

  function star(g, x, y, size, alpha, c) {
    g.fillStyle = 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + alpha.toFixed(3) + ')';
    if (size < 1.2) { g.fillRect(x, y, size, size); return; }
    g.beginPath(); g.arc(x, y, size / 2, 0, Math.PI * 2); g.fill();
  }

  function paint(banner, index) {
    var canvas = banner.querySelector('canvas.stars');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.className = 'stars';
      canvas.setAttribute('aria-hidden', 'true');
      banner.insertBefore(canvas, banner.firstChild);
    }
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = banner.clientWidth, h = banner.clientHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    var g = canvas.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    var r = rng(20261213 + index * 7919);

    // Milky Way: a soft diagonal band from lower left to upper right
    var ax = -0.1 * w, ay = 0.95 * h, bx = 1.1 * w, by = 0.05 * h;
    var dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy), nx = -dy / len, ny = dx / len;
    var width = Math.max(90, Math.min(w, h) * 0.22);
    g.globalCompositeOperation = 'lighter';
    for (var i = 0; i < 26; i++) {
      var t = r(), off = gauss(r) * width * 0.35;
      var cx = ax + dx * t + nx * off, cy = ay + dy * t + ny * off, rad = width * (0.5 + r() * 0.8);
      var hue = r() < 0.7 ? '120,140,200' : (r() < 0.5 ? '150,110,190' : '90,160,170');
      var grad = g.createRadialGradient(cx, cy, 0, cx, cy, rad);
      grad.addColorStop(0, 'rgba(' + hue + ',0.07)');
      grad.addColorStop(1, 'rgba(' + hue + ',0)');
      g.fillStyle = grad;
      g.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
    }
    // Dust lane: darker patches along the middle of the band
    g.globalCompositeOperation = 'source-over';
    for (i = 0; i < 14; i++) {
      t = r(); off = gauss(r) * width * 0.12;
      cx = ax + dx * t + nx * off; cy = ay + dy * t + ny * off; rad = width * (0.25 + r() * 0.35);
      grad = g.createRadialGradient(cx, cy, 0, cx, cy, rad);
      grad.addColorStop(0, 'rgba(2,6,15,0.35)');
      grad.addColorStop(1, 'rgba(2,6,15,0)');
      g.fillStyle = grad;
      g.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
    }

    // Faint dust of tiny stars packed into the band
    var area = w * h, c;
    for (i = 0; i < area / 260; i++) {
      t = r(); off = gauss(r) * width * 0.45;
      star(g, ax + dx * t + nx * off, ay + dy * t + ny * off, 0.6 + r() * 0.5, 0.15 + r() * 0.35, tint(r));
    }
    // Field stars everywhere: most are faint, a few are bright
    for (i = 0; i < area / 900; i++) {
      var m = Math.pow(r(), 5);
      star(g, r() * w, r() * h, 0.6 + m * 1.9, 0.25 + m * 0.75 + r() * 0.15, tint(r));
    }
    // A handful of bright stars with a halo and faint spikes
    for (i = 0; i < Math.max(4, area / 90000); i++) {
      var x = r() * w, y = r() * h, s = 1.4 + r() * 1.2;
      c = tint(r);
      var col = c[0] + ',' + c[1] + ',' + c[2];
      grad = g.createRadialGradient(x, y, 0, x, y, s * 6);
      grad.addColorStop(0, 'rgba(' + col + ',0.55)');
      grad.addColorStop(0.25, 'rgba(' + col + ',0.12)');
      grad.addColorStop(1, 'rgba(' + col + ',0)');
      g.fillStyle = grad;
      g.fillRect(x - s * 6, y - s * 6, s * 12, s * 12);
      g.strokeStyle = 'rgba(' + col + ',0.22)';
      g.lineWidth = 0.6;
      g.beginPath();
      g.moveTo(x - s * 7, y); g.lineTo(x + s * 7, y);
      g.moveTo(x, y - s * 7); g.lineTo(x, y + s * 7);
      g.stroke();
      star(g, x, y, s, 1, [255, 255, 255]);
    }
    banner.classList.add('has-stars');
  }

  // Draw now, and again whenever a banner changes size (window resize, or the globe appearing)
  var sizes = [], timer;
  function check() {
    for (var i = 0; i < banners.length; i++) {
      var key = banners[i].clientWidth + 'x' + banners[i].clientHeight;
      if (sizes[i] !== key) { sizes[i] = key; paint(banners[i], i); }
    }
  }
  check();
  if ('ResizeObserver' in window) {
    var watch = new ResizeObserver(function () { clearTimeout(timer); timer = setTimeout(check, 150); });
    for (var b = 0; b < banners.length; b++) watch.observe(banners[b]);
  }
})();
