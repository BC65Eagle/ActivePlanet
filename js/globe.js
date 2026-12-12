// Spinning holographic Earth. No libraries; continents are rough [lon, lat] outlines filled on a canvas.
(function () {
  var canvas = document.getElementById('globe');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');

  var LAND = [
    // North America
    [[-168,66],[-162,70],[-140,70],[-125,72],[-95,72],[-80,73],[-65,62],[-55,52],[-66,45],[-70,42],[-76,35],[-81,31],[-80,25],[-82,28],[-84,30],[-90,29],[-97,26],[-97,21],[-92,18],[-87,21],[-88,15],[-83,9],[-79,8],[-85,11],[-92,15],[-105,20],[-110,24],[-112,30],[-117,33],[-121,36],[-124,40],[-124,47],[-130,55],[-140,60],[-152,59],[-158,57],[-165,60]],
    // Arctic Canada, Baffin, Greenland, Iceland
    [[-90,74],[-75,80],[-62,82],[-80,83],[-100,80],[-120,77],[-115,73]],
    [[-80,73],[-62,67],[-65,63],[-75,64],[-85,70]],
    [[-73,78],[-60,82],[-30,83],[-20,80],[-20,72],[-30,68],[-42,60],[-50,64],[-55,70],[-60,76]],
    [[-24,64],[-22,66],[-15,66.5],[-13,65],[-18,63.5]],
    // Cuba
    [[-85,22],[-80,23],[-74,20],[-78,20]],
    // South America
    [[-80,9],[-72,12],[-62,11],[-52,5],[-50,0],[-35,-5],[-35,-9],[-39,-15],[-41,-22],[-48,-26],[-53,-34],[-58,-38],[-65,-41],[-66,-47],[-69,-52],[-74,-53],[-75,-45],[-73,-37],[-71,-28],[-70,-18],[-76,-14],[-81,-6],[-80,0],[-78,7]],
    // Eurasia
    [[-9,37],[-9,43],[-2,43.5],[-4.5,48],[2,51],[5,53],[8,54],[8,57],[10,59],[5,59],[5,62],[13,66],[18,70],[25,71],[31,70],[40,67],[44,68],[54,69],[60,69],[68,72],[73,72],[80,73],[88,75],[100,78],[107,77],[113,74],[128,72],[140,72],[150,71],[160,70],[170,70],[180,68],[180,65],[178,62],[172,60],[163,59],[160,54],[156,51],[155,57],[160,61],[155,62],[143,59],[137,54],[140,52],[141,48],[135,43],[130,42],[129,36],[126,35],[126,38],[122,40],[121,37],[119,35],[122,31],[121,28],[117,23],[110,21],[108,21],[106,18],[109,13],[107,10],[105,9],[103,10],[101,13],[99,10],[101,6],[103,4],[104,1.5],[101,2],[98,8],[98,16],[94,17],[94,20],[92,22],[88,22],[86,20],[80,15],[80,10],[77,8],[75,12],[73,17],[72,21],[69,22],[66,25],[61,25],[57,25],[56,27],[52,28],[49,30],[48,29],[50,26],[51,24],[54,24],[56,26],[58,23],[59,22],[57,19],[52,16],[45,13],[43,13],[42,16],[39,21],[37,25],[35,28],[34,28],[34,31],[35,33],[36,36],[32,36],[28,36.5],[27,38],[26,40],[24,40.5],[23,39],[22,37],[21,38],[20,40],[19,42],[16,43.5],[14,45],[12,45],[12.5,44],[16,41.5],[18,40],[16,38],[15.6,38],[12,41],[10,43.5],[8,44],[5,43],[3,43],[3,42],[0,40],[0,38.5],[-2,37],[-5,36],[-6,36.5]],
    // UK, Ireland
    [[-5,50],[1,51],[2,53],[-2,56],[-3,58.5],[-6,58],[-5,55],[-3,54],[-5,52]],
    [[-10,52],[-6,52],[-6,55],[-8,55]],
    // Africa, Madagascar
    [[-6,36],[10,37],[11,33],[20,31],[25,32],[32,31],[34,28],[33,28],[35,24],[38,18],[43,12],[51,12],[51,10],[45,2],[40,-3],[39,-7],[40,-11],[41,-15],[35,-20],[35,-24],[33,-26],[32,-29],[27,-33],[20,-35],[18,-32],[15,-27],[12,-17],[14,-10],[12,-5],[9,-1],[9,4],[6,4],[1,6],[-5,5],[-8,4],[-13,8],[-17,13],[-17,21],[-13,27],[-10,30],[-9,33]],
    [[44,-25],[47,-25],[50,-15],[49,-12],[44,-17]],
    // Japan, Philippines, Indonesia, New Guinea
    [[130,31],[134,34],[140,35],[141,41],[145,44],[142,46],[140,42],[136,37],[132,35],[130,33]],
    [[120,18],[122,18],[126,7],[124,6],[120,14]],
    [[95,5],[98,4],[106,-6],[104,-6],[100,-2]],
    [[109,1],[111,-3],[116,-4],[118,1],[117,7],[115,5]],
    [[105,-6],[114,-7],[114,-8.5],[106,-7.5]],
    [[131,-1],[138,-2],[147,-6],[150,-10],[142,-9],[138,-8],[132,-4]],
    // Australia, New Zealand
    [[114,-22],[114,-26],[115,-34],[118,-35],[124,-33],[131,-31],[135,-35],[138,-35],[140,-38],[146,-39],[150,-37],[153,-32],[153,-25],[150,-22],[146,-19],[145,-15],[142,-11],[141,-17],[136,-15],[137,-12],[131,-11],[127,-14],[122,-18]],
    [[172,-34],[178,-38],[176,-41],[172,-41],[167,-46],[171,-44],[174,-41],[174,-37]]
  ];
  // Inland waters cut out of the land shapes: Hudson Bay, Black Sea, Caspian Sea
  var WATER = [
    [[-95,59],[-87,55],[-80,52],[-77,60],[-78,63],[-88,64],[-94,61]],
    [[28,41.5],[28,45],[33,46],[38,47],[41,42],[36,41.5]],
    [[47,45],[53,47],[54,40],[52,37],[49,38],[47,42]]
  ];

  // Antarctica as a band around the south pole
  LAND.push([[-180,-72],[-90,-72],[0,-72],[90,-72],[180,-72],[180,-90],[-180,-90]]);

  // Split long edges so outlines bend with the sphere; store each point as [cos lat, sin lat, lon]
  function densify(poly) {
    var out = [];
    for (var i = 0; i < poly.length; i++) {
      var a = poly[i], b = poly[(i + 1) % poly.length];
      var steps = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) / 3));
      for (var s = 0; s < steps; s++) {
        var lon = a[0] + (b[0] - a[0]) * s / steps, lat = a[1] + (b[1] - a[1]) * s / steps;
        var phi = lat * Math.PI / 180;
        out.push([Math.cos(phi), Math.sin(phi), lon * Math.PI / 180]);
      }
    }
    return out;
  }
  var landShapes = LAND.map(densify), waterShapes = WATER.map(densify);

  var tilt = 0.32, cosT = Math.cos(tilt), sinT = Math.sin(tilt);
  var size = 0, dpr = 1;

  function resize() {
    var cssSize = canvas.clientWidth;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    size = Math.round(cssSize * dpr);
    canvas.width = canvas.height = size;
  }

  // Trace a shape; points on the far side are pushed onto the rim so the fill stops at the edge
  function trace(shape, rot, c, R) {
    var seen = false;
    ctx.beginPath();
    for (var i = 0; i < shape.length; i++) {
      var p = shape[i], lam = p[2] + rot;
      var x = p[0] * Math.sin(lam), z = p[0] * Math.cos(lam);
      var y2 = p[1] * cosT - z * sinT, z2 = p[1] * sinT + z * cosT;
      if (z2 > 0) seen = true;
      else { var k = 1 / (Math.sqrt(x * x + y2 * y2) || 1); x *= k; y2 *= k; }
      if (i) ctx.lineTo(c + x * R, c - y2 * R); else ctx.moveTo(c + x * R, c - y2 * R);
    }
    ctx.closePath();
    return seen;
  }

  function draw(rot) {
    var c = size / 2, R = size * 0.40;
    ctx.clearRect(0, 0, size, size);

    // Bright blue halo
    var halo = ctx.createRadialGradient(c, c, R * 0.92, c, c, R * 1.24);
    halo.addColorStop(0, 'rgba(80,190,255,0.85)');
    halo.addColorStop(0.35, 'rgba(60,160,255,0.35)');
    halo.addColorStop(1, 'rgba(40,140,255,0)');
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(c, c, R * 1.24, 0, Math.PI * 2); ctx.fill();

    // Dark navy ocean
    var sea = ctx.createRadialGradient(c - R * 0.3, c - R * 0.35, R * 0.05, c, c, R);
    sea.addColorStop(0, '#16365f');
    sea.addColorStop(0.7, '#0b1f3a');
    sea.addColorStop(1, '#061226');
    ctx.save();
    ctx.beginPath(); ctx.arc(c, c, R, 0, Math.PI * 2); ctx.fillStyle = sea; ctx.fill();
    ctx.clip();

    // Icy continents with a light blue edge
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(1, R * 0.012);
    ctx.strokeStyle = 'rgba(140,215,255,0.9)';
    var ice = ctx.createRadialGradient(c - R * 0.3, c - R * 0.35, 0, c, c, R);
    ice.addColorStop(0, '#f2fbff');
    ice.addColorStop(1, '#a9d8f5');
    ctx.fillStyle = ice;
    for (var i = 0; i < landShapes.length; i++) {
      if (trace(landShapes[i], rot, c, R)) { ctx.fill(); ctx.stroke(); }
    }
    ctx.fillStyle = sea;
    for (var w = 0; w < waterShapes.length; w++) {
      if (trace(waterShapes[w], rot, c, R)) { ctx.fill(); ctx.stroke(); }
    }

    // Blue glow just inside the edge
    var rim = ctx.createRadialGradient(c, c, R * 0.72, c, c, R);
    rim.addColorStop(0, 'rgba(60,170,255,0)');
    rim.addColorStop(1, 'rgba(90,200,255,0.55)');
    ctx.fillStyle = rim;
    ctx.fillRect(0, 0, size, size);
    ctx.restore();

    // Crisp bright rim
    ctx.strokeStyle = 'rgba(160,225,255,0.95)';
    ctx.lineWidth = Math.max(1, R * 0.015);
    ctx.beginPath(); ctx.arc(c, c, R, 0, Math.PI * 2); ctx.stroke();
  }

  var motion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var SPEED = (Math.PI * 2) / 40000; // one turn every 40 seconds
  var rot = -1.6, last = 0, frame = 0, visible = true;

  function tick(t) {
    if (last) rot += (t - last) * SPEED;
    last = t;
    draw(rot);
    frame = requestAnimationFrame(tick);
  }
  function start() {
    if (frame || !visible || (motion && motion.matches)) return;
    last = 0;
    frame = requestAnimationFrame(tick);
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
  }

  canvas.hidden = false;
  resize();
  draw(rot);
  start();

  window.addEventListener('resize', function () { resize(); draw(rot); });
  if (motion) {
    var onChange = function () { if (motion.matches) stop(); else start(); };
    if (motion.addEventListener) motion.addEventListener('change', onChange);
    else if (motion.addListener) motion.addListener(onChange);
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible) start(); else stop();
    }).observe(canvas);
  }
})();
