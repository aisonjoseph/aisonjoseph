/* The live model at the top of the home page. If WebGL is missing, the still picture stays. */
const $ = (id) => document.getElementById(id);
const hero = document.querySelector('.hero'), view = document.querySelector('.view'), slider = $('build');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const START = 0.34, SECONDS = 48;                                // first position on the slider; time for a full build

async function start() {
  const [{ makeKit, THREE }, { default: mech }] = await Promise.all([import('./kit.js'), import('./models/deu.js')]);
  const kit = makeKit($('gl'), { ground: '#16464a' }), { renderer, scene, camera, controls, sun } = kit;
  const C = mech.cycle, [[, ], [shown, inner]] = mech.timeWarp;
  const toInner = (u) => (u < shown ? u * inner / shown : inner + (u - shown) * (C - inner) / (C - shown));
  const layers = Object.fromEntries(mech.layers.map((l) => [l.key, l.on !== false]));
  const state = { theta: START * C, phi: [0], input: mech.driver.input, rate: 1, slow: 2, focus: 0, layers, mech: {}, playing: !reduce };
  const phaseOf = (phi) => mech.phases.reduce((k, _, j) => (phi >= bounds()[j] ? j : k), 0), bounds = () => (mech.bounds ? mech.bounds(state) : mech.phases.map((_, k) => k * C / mech.phases.length));
  const model = mech.build(kit, { state, phaseOf, bounds, cycle: C, phiOf: () => state.phi[0] });
  if (model.root && !model.root.parent) scene.add(model.root);
  for (const l of mech.layers) model.setLayer?.(l.key, layers[l.key]);

  const [lo, hi] = mech.view.box, size = Math.max(...hi.map((h, k) => h - lo[k])), mid = new THREE.Vector3(...hi).add(new THREE.Vector3(...lo)).multiplyScalar(0.5);
  scene.traverse((o) => { if (o.isMesh && o.material.isMeshStandardMaterial) { o.castShadow = !o.material.transparent; o.receiveShadow = !o.material.transparent; } });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(size * 8, size * 8).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.32 }));
  floor.position.set(mid.x, lo[1] - size * 0.004, mid.z); floor.receiveShadow = true; scene.add(floor, sun.target);
  sun.castShadow = true; sun.position.copy(mid).add(new THREE.Vector3(0.45, 1.25, 0.7).multiplyScalar(size)); sun.target.position.copy(mid);
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.bias = -0.0005; sun.shadow.normalBias = size * 0.0025;
  Object.assign(sun.shadow.camera, { left: -size * 0.85, right: size * 0.85, top: size * 0.85, bottom: -size * 0.85, near: size * 0.1, far: size * 3.4 });

  controls.enableZoom = false; controls.minPolarAngle = 0.7; controls.maxPolarAngle = 1.5;   // the page scrolls over the model
  const HOME = new THREE.Vector3(0.25, 0, 0), DIR = new THREE.Vector3(...mech.view.dir).normalize(), at = new THREE.Vector3();
  controls.target.copy(HOME); camera.position.copy(HOME).addScaledVector(DIR, 10);
  function size3d() {
    const w = view.clientWidth, h = view.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    const half = Math.tan(camera.fov * Math.PI / 360), wide = 3.55, tall = 1.75;
    at.copy(camera.position).sub(HOME).setLength(Math.max(tall / half, wide / (half * camera.aspect)) + 1);
    camera.position.copy(HOME).add(at); camera.updateProjectionMatrix();
  }
  size3d(); new ResizeObserver(size3d).observe(view);

  const play = $('play'), stage = $('stage');
  const setPlaying = (p) => { state.playing = p; play.classList.toggle('paused', !p); play.setAttribute('aria-label', p ? 'Pause' : 'Play'); };
  setPlaying(state.playing);
  play.addEventListener('click', () => { if (!state.playing && state.theta >= C - 0.05) state.theta = 0; setPlaying(!state.playing); });
  slider.addEventListener('input', () => { setPlaying(false); state.theta = slider.value / 1000 * (C - 0.01); });
  document.querySelector('.drive').hidden = false; hero.classList.add('live');

  let last = performance.now(), visible = true;
  function frame(now) {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
    if (state.playing) { state.theta += dt * C / SECONDS; if (state.theta >= C - 0.01) { state.theta = C - 0.01; setPlaying(false); } }
    state.phi[0] = toInner(state.theta); model.pose(state.theta, dt, state);
    controls.update(); renderer.render(scene, camera);
    const f = state.theta / C, name = mech.phases[phaseOf(state.phi[0])].name;
    if (document.activeElement !== slider || state.playing) slider.value = Math.round(1000 * f);
    slider.style.setProperty('--fill', `${(100 * f).toFixed(2)}%`);
    if (stage.textContent !== name) { stage.textContent = name; slider.setAttribute('aria-valuetext', name); }
    if (visible) requestAnimationFrame(frame);
  }
  new IntersectionObserver(([e]) => { const was = visible; visible = e.isIntersecting; if (visible && !was) { last = performance.now(); requestAnimationFrame(frame); } }).observe(view);
  requestAnimationFrame(frame);
}
start().catch((e) => console.error(e));
