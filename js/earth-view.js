// The Earth as a globe or a flat map, drawn with WebGL, with lines and names on a second canvas on top. Used by js/plates.js, js/volcanoes.js and js/borders.js.
// js/plates-data.js holds the land and where each piece of it was every 10 million years. Everything is worked out in the browser; nothing is stored or sent.
// Expects the page to have #sky, #plate-names, #sky-in, #sky-out, #sky-reset and the sky-view radio buttons. Gives back null when WebGL isn't available.
window.EarthView = function () {
  const D = window.PLATES, $ = id => document.getElementById(id), canvas = $('sky'), names = $('plate-names');
  const gl = D && canvas && canvas.getContext('webgl', { antialias: false, alpha: false });
  if (!gl) return null;
  const N = D.turns.length, RAD = Math.PI / 180;
  const KEY = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const PLACES = [['North America', -100, 45], ['Greenland', -42, 72], ['South America', -58, -12], ['Africa', 20, 5], ['Europe', 25, 52], ['Siberia', 95, 62], ['China', 110, 30], ['India', 78, 20], ['Arabia', 45, 23], ['Madagascar', 46.5, -20], ['Australia', 134, -25], ['Antarctica', 60, -78]];

  // ---- turning the data into pictures ----
  function unpack(text, size) {
    const out = new Uint8Array(size); let at = 0;
    for (const run of text.split(',')) if (run) { const n = run.length > 1 ? parseInt(run.slice(1), 36) : 1; out.fill(KEY.indexOf(run[0]), at, at + n); at += n; }
    return out;
  }
  const W = 2048, H = 1024, mask = unpack(D.mask, W * H), land = unpack(D.land, W * H / 4), rgb = new Uint8Array(land.length * 3);
  land.forEach((c, i) => { if (c) rgb.set(D.palette[c - 1], i * 3); });
  const pieceAt = (lon, lat) => mask[Math.floor((90 - lat) / 180 * H) * W + Math.floor((lon + 180) / 360 * W)] - 1;
  const unit = (lon, lat) => [Math.cos(lat * RAD) * Math.cos(lon * RAD), Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD)];
  const anchors = PLACES.map(p => ({ name: p[0], piece: pieceAt(p[1], p[2]), at: unit(p[1], p[2]) })).filter(p => p.piece >= 0);

  const VERT = 'attribute vec2 a; void main() { gl_Position = vec4(a, 0., 1.); }';
  const FRAG = `precision highp float;
    uniform vec2 middle; uniform float radius, flatMap, lon0, tint; uniform mat3 view, turns[${N}]; uniform sampler2D mask, land, over;
    const float PI = 3.14159265;
    vec3 hue(float k) { return .5 + .5 * cos(6.2832 * (k * .618 + vec3(0., .33, .67))); }
    void main() {
      vec2 s = (gl_FragCoord.xy - middle) / radius; vec3 p; float shade = 1.;
      if (flatMap > .5) {
        if (abs(s.y) > .5 || abs(s.x) > 1.) { gl_FragColor = vec4(.02, .05, .115, 1.); return; }
        float lo = s.x * PI + lon0, la = s.y * PI; p = vec3(cos(la) * cos(lo), cos(la) * sin(lo), sin(la));
      } else {
        float d = length(s);
        if (d > 1.) { gl_FragColor = vec4(vec3(.02, .05, .115) + vec3(.25, .55, .95) * .7 * exp(-(d - 1.) * 16.), 1.); return; }
        float z = sqrt(1. - d * d); p = view * vec3(s, z); shade = (.5 + .55 * z) * min(1., (1. - d) * radius * .5 + .5);
      }
      vec3 c = mix(vec3(.07, .24, .43), vec3(.10, .33, .54), 1. - abs(p.z));
      for (int k = 0; k < ${N}; k++) {
        vec3 q = p * turns[k]; vec2 uv = vec2(atan(q.y, q.x) / (2. * PI) + .5, .5 - asin(clamp(q.z, -1., 1.)) / PI);
        if (abs(texture2D(mask, uv).r * 255. - float(k + 1)) < .5) { c = texture2D(land, uv).rgb; if (tint > .5) c = mix(c, hue(float(k)), .6); vec4 o = texture2D(over, uv); c = c * (1. - o.a) + o.rgb; break; }
      }
      gl_FragColor = vec4(c * shade, 1.);
    }`;
  const slots = [], prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s); }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  function picture(slot, format, w, h, data, filter, edge) {
    gl.activeTexture(gl.TEXTURE0 + slot); gl.bindTexture(gl.TEXTURE_2D, slots[slot] = slots[slot] || gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, format, w, h, 0, format, gl.UNSIGNED_BYTE, data);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, edge || gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }
  picture(0, gl.LUMINANCE, W, H, mask, gl.NEAREST); picture(1, gl.RGB, W / 2, H / 2, rgb, gl.LINEAR);
  const u = n => gl.getUniformLocation(prog, n), U = { middle: u('middle'), radius: u('radius'), flat: u('flatMap'), lon0: u('lon0'), tint: u('tint'), view: u('view'), turns: u('turns[0]'), mask: u('mask'), land: u('land') };
  gl.uniform1i(U.mask, 0); gl.uniform1i(U.land, 1); gl.uniform1i(u('over'), 2);
  const over = (w, h, data) => { picture(2, gl.RGBA, w, h, data, gl.LINEAR, gl.CLAMP_TO_EDGE); };
  over(1, 1, new Uint8Array(4));

  // ---- where each piece is at a given time: blend the two nearest 10-million-year steps ----
  const turns = new Float32Array(N * 9);
  function setTurns(age) {
    const f = Math.min(age / D.step, D.turns[0].length - 1), i = Math.min(Math.floor(f), D.turns[0].length - 2), t = f - i;
    D.turns.forEach((steps, k) => {
      const p = steps[i], q = steps[i + 1]; let dot = p[0] * q[0] + p[1] * q[1] + p[2] * q[2] + p[3] * q[3]; const sign = dot < 0 ? -1 : 1; dot = Math.min(1, dot * sign);
      const ang = Math.acos(dot), m = ang < 1e-4 ? 1 - t : Math.sin((1 - t) * ang) / Math.sin(ang), n = (ang < 1e-4 ? t : Math.sin(t * ang) / Math.sin(ang)) * sign;
      let [w, x, y, z] = p.map((v, j) => v * m + q[j] * n); const l = Math.hypot(w, x, y, z); w /= l; x /= l; y /= l; z /= l;
      turns.set([1 - 2 * (y * y + z * z), 2 * (x * y + w * z), 2 * (x * z - w * y), 2 * (x * y - w * z), 1 - 2 * (x * x + z * z), 2 * (y * z + w * x), 2 * (x * z + w * y), 2 * (y * z - w * x), 1 - 2 * (x * x + y * y)], k * 9);
    });
  }

  // ---- drawing ----
  const pen = names.getContext('2d'), wrap = x => ((x + 540) % 360 + 360) % 360 - 180;
  const view = { canvas, cam: null, start: { lon: 15, lat: 15, zoom: 1 }, flat: false, age: 0, tint: false, paint: null, tap: null, oldest: (D.turns[0].length - 1) * D.step, unit, wrap };
  let queued = false, used = [], W0 = 0, H0 = 0, radius = 1, up, fwd, right;
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  // Where a point on the Earth lands on the picture, or null when it is round the back
  view.project = v => {
    if (view.flat) return [W0 / 2 + wrap(Math.atan2(v[1], v[0]) / RAD - view.cam.lon) / 180 * radius, H0 / 2 - Math.asin(Math.max(-1, Math.min(1, v[2]))) / Math.PI * radius, 1];
    const z = dot(v, fwd); return z < 0.05 ? null : [W0 / 2 + dot(v, right) * radius, H0 / 2 - dot(v, up) * radius, z];
  };
  // Colours laid over the land, as see-through RGBA (already multiplied by alpha) covering the whole flat map
  view.overlay = (w, h, data) => { over(w, h, data); redraw(); };
  // The longitude and latitude under a point on the picture, or null off the Earth
  view.place = (x, y) => {
    const a = (x - W0 / 2) / radius, b = (H0 / 2 - y) / radius;
    if (view.flat) return Math.abs(a) > 1 || Math.abs(b) > .5 ? null : [wrap(a * 180 + view.cam.lon), b * 180];
    const z = Math.sqrt(1 - a * a - b * b); if (!(z > 0)) return null;
    const p = [0, 1, 2].map(i => right[i] * a + up[i] * b + fwd[i] * z); return [Math.atan2(p[1], p[0]) / RAD, Math.asin(p[2]) / RAD];
  };
  // A name with a dark edge, skipped if it would cover one already drawn
  view.label = (text, x, y, colour) => {
    const half = pen.measureText(text).width / 2 + 3; if (view.flat) x = Math.max(half, Math.min(W0 - half, x));
    if (used.some(b => Math.abs(b[0] - x) < b[2] + half && Math.abs(b[1] - y) < 15)) return;
    used.push([x, y, half]); pen.fillStyle = colour || '#fff'; pen.strokeStyle = 'rgba(5,13,29,.85)'; pen.lineWidth = 4; pen.strokeText(text, x, y); pen.fillText(text, x, y);
  };
  view.labelPlaces = () => anchors.forEach(p => {
    const o = p.piece * 9, at = view.project([0, 1, 2].map(r => turns[o + r] * p.at[0] + turns[o + 3 + r] * p.at[1] + turns[o + 6 + r] * p.at[2]));
    if (at && at[2] > 0.2) view.label(p.name, at[0], at[1]);
  });
  function draw() {
    queued = false;
    const dpr = Math.min(window.devicePixelRatio || 1, 2), w = W0 = canvas.clientWidth, h = H0 = canvas.clientHeight, cam = view.cam;
    for (const c of [canvas, names]) if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
    radius = view.flat ? Math.min(w / 2, h) : Math.min(w, h) * .46 * cam.zoom; up = unit(cam.lon, cam.lat + 90); fwd = unit(cam.lon, cam.lat); right = [-Math.sin(cam.lon * RAD), Math.cos(cam.lon * RAD), 0];
    setTurns(view.age);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(U.middle, canvas.width / 2, canvas.height / 2); gl.uniform1f(U.radius, radius * dpr); gl.uniform1f(U.flat, view.flat ? 1 : 0); gl.uniform1f(U.lon0, cam.lon * RAD); gl.uniform1f(U.tint, view.tint ? 1 : 0);
    gl.uniformMatrix3fv(U.view, false, [...right, ...up, ...fwd]); gl.uniformMatrix3fv(U.turns, false, turns);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    pen.setTransform(dpr, 0, 0, dpr, 0, 0); pen.clearRect(0, 0, w, h); used = [];
    pen.font = `600 ${w < 500 ? 11 : 13}px system-ui, sans-serif`; pen.textAlign = 'center'; pen.textBaseline = 'middle'; pen.lineJoin = 'round';
    if (view.paint) view.paint(pen, w, h);
  }
  const redraw = view.redraw = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };

  // ---- turning, zooming and switching views ----
  const zoom = f => { view.cam.zoom = Math.max(1, Math.min(4, view.cam.zoom * f)); redraw(); };
  const turnBy = (x, y) => { view.cam.lon = wrap(view.cam.lon + x); view.cam.lat = Math.max(-90, Math.min(90, view.cam.lat + y)); if (view.moved) view.moved(); redraw(); };
  view.reset = () => { view.cam = { ...view.start }; if (view.moved) view.moved(); redraw(); };
  document.getElementsByName('sky-view').forEach(r => r.addEventListener('change', () => { view.flat = r.value === 'flat' && r.checked; canvas.parentNode.classList.toggle('flat', view.flat); $('sky-in').disabled = $('sky-out').disabled = view.flat; redraw(); }));
  $('sky-in').addEventListener('click', () => zoom(1.3)); $('sky-out').addEventListener('click', () => zoom(1 / 1.3)); $('sky-reset').addEventListener('click', view.reset);
  let held = null, far = 0;
  canvas.addEventListener('pointerdown', e => { held = [e.clientX, e.clientY]; far = 0; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    if (!held) return;
    const dx = held[0] - e.clientX, dy = e.clientY - held[1], k = view.flat ? 180 / Math.min(canvas.clientWidth / 2, canvas.clientHeight) : 62 / (Math.min(canvas.clientWidth, canvas.clientHeight) * .46 * view.cam.zoom);
    far += Math.abs(dx) + Math.abs(dy); if (far < 6) return;
    turnBy(dx * k, view.flat ? 0 : dy * k); held = [e.clientX, e.clientY];
  });
  canvas.addEventListener('pointerup', e => { if (held && far < 6 && view.tap) { const b = canvas.getBoundingClientRect(); view.tap(e.clientX - b.left, e.clientY - b.top); } held = null; });
  canvas.addEventListener('pointercancel', () => { held = null; });
  canvas.addEventListener('keydown', e => { const k = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, 8], ArrowDown: [0, -8] }[e.key]; if (k) turnBy(...k); else if (!view.flat && (e.key === '+' || e.key === '=')) zoom(1.3); else if (!view.flat && e.key === '-') zoom(1 / 1.3); else return; e.preventDefault(); });
  canvas.addEventListener('wheel', e => { if (view.flat || document.activeElement !== canvas) return; e.preventDefault(); zoom(e.deltaY < 0 ? 1.1 : 1 / 1.1); }, { passive: false });
  view.cam = { ...view.start };
  new ResizeObserver(redraw).observe(canvas);
  return view;
};
