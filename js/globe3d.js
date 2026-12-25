// Spinning Earth for every canvas.globe (banners, and the small Astronomy globe on the home page), drawn with WebGL (Three.js) and a custom day/night shader.
// Day: NASA Blue Marble with soft sunlight, ocean shine and clouds. Night: NASA Black Marble city lights.
// The sun stays fixed (light from the right, about two thirds of the globe lit) while the Earth turns level, west to east, north up.
// A slightly larger back-side sphere with a Fresnel rim gives the blue atmosphere glow.
// Where WebGL or Three.js isn't available, js/globe.js (the 2D canvas globe) runs instead.
const canvases = [...document.querySelectorAll('canvas.globe')];
const here = import.meta.url;

let fellBack = false;
function fallback() {              // globe.js handles every canvas that isn't already 3D, so load it once
  if (fellBack) return;
  fellBack = true;
  const s = document.createElement('script');
  s.src = new URL('globe.js' + new URL(here).search, here).href;
  document.body.appendChild(s);
}

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch (e) { return false; }
}

if (canvases.length) {
  if (!hasWebGL()) fallback();
  else canvases.forEach((c) => start(c).catch(fallback));
}

async function start(canvas) {
  const THREE = await import('./vendor/three/three.module.min.js');

  const TURN_SECONDS = 50;                 // one full turn
  const CLOUD_DRIFT = 0.012;               // clouds turn a little faster than the ground (turns per turn)
  const START_LON = -20;                   // first view: the Americas lit up at night, Europe and Africa in daylight
  const PITCH = 12 * Math.PI / 180;        // north pole tips a little toward the viewer; no sideways lean
  const SUN = new THREE.Vector3(0.72, 0.28, 0.42).normalize();   // fixed in view: from the right and a little in front
  const FRAME = 1.3;                       // canvas is 1.3x the globe so the glow has room
  const ATMOS = 1.1;                       // atmosphere sphere radius (Earth = 1)

  const loader = new THREE.TextureLoader();
  const img = (name) => new URL('../images/' + name, here).href;
  const load = (name, srgb) => loader.loadAsync(img(name)).then((t) => {
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  });
  const [dayMap, nightMap, cloudMap] = await Promise.all([
    load('earth-day.jpg', true), load('earth-lights.jpg', false), load('earth-clouds.jpg', false)
  ]);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setClearColor(0x000000, 0);
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  [dayMap, nightMap, cloudMap].forEach((t) => { t.anisotropy = Math.min(8, maxAniso); });

  // Camera distance chosen so the Earth fills 1/FRAME of the canvas
  const FOV = 30;
  const half = Math.atan(Math.tan(FOV * Math.PI / 360) / FRAME);
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);
  camera.position.set(0, 0, 1 / Math.sin(half));
  camera.lookAt(0, 0, 0);

  const scene = new THREE.Scene();
  const tilt = new THREE.Group();
  tilt.rotation.x = PITCH;
  scene.add(tilt);

  const earthMat = new THREE.ShaderMaterial({
    uniforms: {
      dayMap: { value: dayMap }, nightMap: { value: nightMap }, cloudMap: { value: cloudMap },
      sunDir: { value: SUN }, cloudShift: { value: 0 }
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        vUv = uv;
        vec4 world = modelMatrix * vec4(position, 1.0);
        vNormal = normalize(mat3(modelMatrix) * normal);
        vView = normalize(cameraPosition - world.xyz);
        gl_Position = projectionMatrix * viewMatrix * world;
      }`,
    fragmentShader: `
      uniform sampler2D dayMap;
      uniform sampler2D nightMap;
      uniform sampler2D cloudMap;
      uniform vec3 sunDir;
      uniform float cloudShift;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        vec3 n = normalize(vNormal);
        vec3 v = normalize(vView);
        float s = dot(n, sunDir);

        // Day/night mix: smooth edge at the terminator
        float dayAmt = smoothstep(-0.10, 0.16, s);
        // Soft shading on the day side (wrapped light, so it never goes flat black before the terminator)
        float shade = clamp((s + 0.3) / 1.3, 0.0, 1.0);
        shade = 0.3 + 0.85 * shade;

        vec3 day = texture2D(dayMap, vUv).rgb;
        float cloud = texture2D(cloudMap, vec2(fract(vUv.x + cloudShift), vUv.y)).r;
        cloud = smoothstep(0.12, 0.85, cloud);

        // Ocean shine: water is where the map is blue and dark; a tight highlight from the sun
        float water = smoothstep(0.005, 0.03, day.b - day.r) * (1.0 - smoothstep(0.05, 0.15, day.g));
        vec3 h = normalize(sunDir + v);
        float spec = pow(max(dot(n, h), 0.0), 60.0) * water * (1.0 - cloud) * dayAmt;

        vec3 lit = day * shade;
        lit = mix(lit, vec3(shade), cloud * 0.75);
        lit += vec3(1.0, 0.92, 0.78) * spec * 0.9;

        // Night: faint blue continents and city lights (amber glow, white-hot cores), dimmed under cloud
        float l = texture2D(nightMap, vUv).r;
        vec3 lights = vec3(1.0, 0.55, 0.22) * min(1.0, l * 2.6) + vec3(1.0, 0.9, 0.75) * smoothstep(0.3, 0.85, l) * 1.4;
        vec3 night = day * vec3(0.015, 0.025, 0.06) + lights * (1.0 - cloud * 0.75) + vec3(0.01, 0.012, 0.02) * cloud;

        vec3 color = mix(night, lit, dayAmt);

        // Blue haze toward the rim, stronger on the sunny side
        float rim = pow(1.0 - max(dot(n, v), 0.0), 4.0);
        color = mix(color, vec3(0.3, 0.55, 1.0) * (0.2 + 0.8 * dayAmt), rim * (0.15 + 0.4 * dayAmt));

        gl_FragColor = vec4(color, 1.0);
        #include <colorspace_fragment>
      }`
  });
  const earth = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), earthMat);
  tilt.add(earth);

  // Atmosphere: back faces of a slightly larger sphere, brightest just outside the Earth's edge and fading outward
  const atmoMat = new THREE.ShaderMaterial({
    uniforms: { sunDir: { value: SUN } },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vView;
      varying vec3 vPos;
      void main() {
        vec4 world = modelMatrix * vec4(position, 1.0);
        vNormal = normalize(mat3(modelMatrix) * normal);
        vView = normalize(cameraPosition - world.xyz);
        vPos = normalize(world.xyz);
        gl_Position = projectionMatrix * viewMatrix * world;
      }`,
    fragmentShader: `
      uniform vec3 sunDir;
      varying vec3 vNormal;
      varying vec3 vView;
      varying vec3 vPos;
      void main() {
        // Back faces point away from the viewer: 0 at the outer edge, rising toward the Earth's limb
        // 0.4166 is the value at the Earth's edge for a 1.1 sphere; the high power makes the glow fade quickly into space
        float d = clamp(-dot(normalize(vNormal), normalize(vView)), 0.0, 1.0);
        float fresnel = pow(min(d / 0.4166, 1.0), 6.0);
        float sun = smoothstep(-0.5, 0.7, dot(vPos, sunDir));
        vec3 color = mix(vec3(0.08, 0.18, 0.5), vec3(0.4, 0.7, 1.0), sun);
        // Premultiplied: colour and alpha both scale with the glow, so where it fades out the starfield shows through
        float a = fresnel * (0.15 + 1.1 * sun);
        gl_FragColor = vec4(color * a, min(a, 1.0));
        #include <colorspace_fragment>
      }`,
    side: THREE.BackSide,
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneFactor,
    transparent: true,
    depthWrite: false
  });
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(ATMOS, 96, 64), atmoMat));

  // Facing longitude L means turning the sphere by -(L + 90) degrees (Three.js puts longitude -90 toward the camera)
  let lon = START_LON;
  function place() {
    earth.rotation.y = -(lon + 90) * Math.PI / 180;
    earthMat.uniforms.cloudShift.value = ((START_LON - lon) / 360 * CLOUD_DRIFT) % 1;
  }

  function size() {
    const w = canvas.clientWidth;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, w, false);
  }

  canvas.classList.add('is-3d');
  canvas.hidden = false;
  size();
  place();
  renderer.render(scene, camera);

  const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let visible = true, last = 0;
  function frame(now) {
    if (last) lon -= (Math.min(now - last, 100) / 1000) * 360 / TURN_SECONDS;
    last = now;
    place();
    renderer.render(scene, camera);
  }
  function play() {
    if (!still && visible && !document.hidden) { last = 0; renderer.setAnimationLoop(frame); }
    else renderer.setAnimationLoop(null);
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((e) => { visible = e[0].isIntersecting; play(); }).observe(canvas);
  }
  document.addEventListener('visibilitychange', play);
  let lastW = canvas.clientWidth;
  window.addEventListener('resize', () => {
    if (canvas.clientWidth === lastW) return;
    lastW = canvas.clientWidth;
    size();
    renderer.render(scene, camera);
  });
  play();
}
