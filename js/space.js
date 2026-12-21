// The 3D space behind the whole page: one flat grid that stretches out to the horizon forever.
// At the top of the page you hover high above it, looking down. Scrolling brings you down,
// and the camera tilts up as you sink, until at the bottom of the page you stand on the grid looking at the horizon.
// The grid is drawn by a shader on a single big plane (no line objects), so it is infinite and cheap.
// Purely decoration: if WebGL or the library is missing, the page keeps its plain dark background.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.min.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// theme colours straight from the CSS variables, so a theme change in style.css also recolours the grid
const css = name => new THREE.Color(getComputedStyle(document.documentElement).getPropertyValue(name).trim());
const BG = css('--bg'), ACC = css('--acc'), H2 = css('--h2'), H3 = css('--h3');

const canvas = document.createElement('canvas');
canvas.id = 'space';
canvas.setAttribute('aria-hidden', 'true');
Object.assign(canvas.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', zIndex: '-1', pointerEvents: 'none' });

let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'low-power', stencil: false, depth: false }); }
catch { renderer = null; }

if (renderer) {
  document.body.prepend(canvas);
  document.documentElement.classList.add('has-space');
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.setClearColor(BG);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, 1, .1, 2e5);

  // ---------- the ground: an endless grid on the plane y = 0 ----------
  // The line spacing adapts to the height you're at (like zooming a map), fading smoothly between sizes,
  // so the grid looks just as detailed from 2 metres up as from 2 kilometres up.
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    new THREE.ShaderMaterial({
      transparent: false, depthWrite: false, depthTest: false,
      uniforms: { uCam: { value: new THREE.Vector3() }, uBg: { value: BG }, uMinor: { value: H2 }, uMajor: { value: ACC }, uAxis: { value: H3 } },
      vertexShader: `
        varying vec3 vW;
        void main(){ vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `
        uniform vec3 uCam, uBg, uMinor, uMajor, uAxis;
        varying vec3 vW;
        // 1 on a grid line of spacing s, 0 between lines; lines stay about one pixel wide at any distance
        float line(vec2 p, float s){
          vec2 c = p / s, d = fwidth(c);
          vec2 g = abs(fract(c - .5) - .5) / max(d, 1e-6);
          float l = 1. - min(min(g.x, g.y), 1.);
          return l * (1. - smoothstep(.15, .6, max(d.x, d.y))); // too dense to draw? fade it out instead of shimmering
        }
        void main(){
          vec2 p = vW.xz;
          float h = max(uCam.y, .5);
          float lv = log(h * .5) / log(10.);          // which spacing suits this height
          float f = fract(lv), s = pow(10., floor(lv));
          float minor = line(p, s) * (1. - f);          // finest lines fade out as you rise
          float mid = line(p, s * 10.);
          float major = line(p, s * 100.) ;
          vec3 col = uBg;
          col = mix(col, uMinor, minor * .45);
          col = mix(col, uMinor, mid * mix(.8, .55, f));
          col = mix(col, uMajor, major * .9);
          // the two axes through the origin, like a coordinate system
          vec2 ax = abs(p) / max(fwidth(p) * 1.5, 1e-6);
          col = mix(col, uAxis, (1. - min(min(ax.x, ax.y), 1.)) * .9);
          // haze toward the horizon: far away the grid melts into the background
          float dist = length(vW - uCam);
          float haze = 1. - exp(-dist / (h * 10. + 40.));
          gl_FragColor = vec4(mix(col, uBg, haze), 1.);
          #include <colorspace_fragment>
        }`
    })
  );
  scene.add(ground);

  // ---------- scroll -> height and tilt ----------
  const TOP = 900, BOTTOM = 1.7;       // camera height at the top / bottom of the page (BOTTOM ≈ eye height)
  const PITCH_TOP = -84, PITCH_BOTTOM = -9; // degrees: looking almost straight down -> looking at the horizon
  let maxScroll = 1, dirty = true, ticking = false;
  const resize = () => {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
    maxScroll = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    dirty = true;
  };

  // the view leans a little toward the mouse
  let px = 0, py = 0;
  addEventListener('pointermove', e => { px = e.clientX / innerWidth * 2 - 1; py = e.clientY / innerHeight * 2 - 1; }, { passive: true });

  let prog = 0, lx = 0, ly = 0, spin = 0, last = 0, drawn = 0;
  const SPIN = .04; // radians per second: one slow full turn about every 2.6 minutes
  // the slow turn pauses while the 3D viewer is open, the tab is hidden, or the visitor prefers less motion
  const spinning = () => !reduce && !document.hidden && !document.documentElement.classList.contains('viewing');
  const ease = t => t * t * (3 - 2 * t);
  const draw = () => {
    const t = Math.min(1, Math.max(0, prog));
    const h = TOP * Math.pow(BOTTOM / TOP, t);  // even feel of descent at every height
    const pitch = THREE.MathUtils.degToRad(PITCH_TOP + (PITCH_BOTTOM - PITCH_TOP) * ease(t) - ly * 2);
    const yaw = Math.PI / 4 + spin + lx * .06;   // look along the diagonal of the grid, slowly turning
    camera.position.set(0, h, 0);
    camera.rotation.set(pitch, yaw, 0, 'YXZ');
    const reach = (h * 10 + 40) * 14; // past this distance the haze has hidden the grid completely
    ground.scale.set(reach, 1, reach);
    ground.material.uniforms.uCam.value.copy(camera.position);
    renderer.render(scene, camera);
  };
  // redraws while you scroll or move the mouse, and about 24 times a second for the slow turn (plenty for such a slow movement)
  const frame = now => {
    const dt = last ? Math.min(.1, (now - last) / 1000) : 0; last = now;
    const goal = scrollY / maxScroll;
    prog += (goal - prog) * (reduce ? 1 : .08);
    if (!reduce) { lx += (px - lx) * .06; ly += (py - ly) * .06; }
    const frozen = document.documentElement.classList.contains('viewing');
    const moving = !frozen && (Math.abs(goal - prog) > 1e-5 || (!reduce && (Math.abs(px - lx) > 1e-3 || Math.abs(py - ly) > 1e-3)));
    const turn = spinning();
    if (turn) spin += dt * SPIN;
    if (moving || (dirty && !frozen) || (turn && now - drawn > 40)) { draw(); dirty = false; drawn = now; }
    if (moving || turn) requestAnimationFrame(frame); else { ticking = false; last = 0; }
  };
  const kick = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };

  resize();
  prog = scrollY / maxScroll;
  addEventListener('resize', () => { resize(); kick(); });
  new ResizeObserver(() => { resize(); kick(); }).observe(document.body);
  addEventListener('scroll', kick, { passive: true });
  if (!reduce) addEventListener('pointermove', kick, { passive: true });
  document.addEventListener('visibilitychange', kick);
  new MutationObserver(kick).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  draw();
  kick();
}
