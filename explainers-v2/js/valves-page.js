/* Flanged valves: build one valve step by step and work it, or compare several on one operator command.
   One renderer draws every view: the stage in build mode, a panel per valve in compare mode. */
import { THREE, makeScene, flowDots, smooth, clamp01, M } from './valve-lib.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { VALVES } from './models/valves.js';
import { studioEnvironment, setupRenderer } from './materials.js';
import { createInspector } from './inspect.js';
import { addControls, HINT } from './controls.js';
import { MODELS, FAMILIES, CLASSIC } from './catalog.js';

const $ = (id) => document.getElementById(id);
const all = (q, root = document) => [...root.querySelectorAll(q)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const put = (node, v) => { if (node.textContent !== v) node.textContent = v; };
const press = (b, on) => { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); };
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FOV = 30, BUILD_RATE = 0.45;                                // steps a second at 1×
const entry = MODELS.find((m) => m.id === 'valves');

/* ---------- renderer and one scene per valve ---------- */
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: $('gl'), antialias: true, alpha: true }); } catch (e) {
  $('text').textContent = 'The 3D model could not start. This page needs WebGL: try a current browser with hardware acceleration on.';
  throw e;
}
setupRenderer(renderer);
renderer.autoClear = false;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const environment = studioEnvironment(renderer, FAMILIES.find((f) => f.key === entry.family).ground);
const v3 = new THREE.Vector3();
const byId = {};
for (const def of VALVES) {
  const scene = makeScene(environment), inst = def.build(), dots = flowDots('#a5dcff', 110, 5), last = def.steps.length - 1;
  scene.add(inst.root, dots.points);
  const v = byId[def.id] = { def, inst, scene, dots, last, pathKey: '' };
  poseAssembly(v, last);
  const bounds = new THREE.Box3().setFromObject(inst.root), size = bounds.getSize(new THREE.Vector3()), mid = bounds.getCenter(new THREE.Vector3());
  v.corners = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => new THREE.Vector3(k & 1 ? bounds.max.x : bounds.min.x, k & 2 ? bounds.max.y : bounds.min.y, k & 4 ? bounds.max.z : bounds.min.z));
  v.mid = mid;
  ground(v, bounds, size.length(), mid);
}
function ground(v, bounds, span, mid) {
  v.scene.traverse((o) => { if (o.isMesh && o.material.isMeshStandardMaterial) { o.castShadow = !o.material.transparent; o.receiveShadow = !o.material.transparent; } });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(span * 6, span * 6).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.3 }));
  floor.position.set(mid.x, bounds.min.y - 0.02, mid.z); floor.receiveShadow = true;
  const sun = v.scene.children.find((o) => o.isDirectionalLight), s = sun.shadow;
  sun.castShadow = true; sun.position.copy(mid).add(v3.set(0.3, 0.9, 0.5).multiplyScalar(span)); sun.target.position.copy(mid);
  v.scene.add(floor, sun.target);
  s.mapSize.set(1024, 1024); s.radius = 5; s.bias = -0.0005; s.normalBias = 0.02;
  Object.assign(s.camera, { left: -span * 0.7, right: span * 0.7, top: span * 0.7, bottom: -span * 0.7, near: 0.1, far: span * 2.4 });
}

/* ---------- state ---------- */
const state = {
  mode: 'assemble', valve: VALVES[0].id, theta: 0, tween: null, scrubbing: false, playing: !reduce, cycling: false, speed: 1,
  open: 0, fwd: true, seeThrough: true, labels: innerWidth > 700, cmp: VALVES.slice(0, 4).map((v) => v.id), cmpOpen: 0.6, cmpPlay: false,
};
const now = () => byId[state.valve];
const built = () => state.theta >= now().last - 1e-6;

/* ---------- posing ---------- */
function poseAssembly(v, s) {
  for (const { obj, keys: k } of v.inst.parts) {
    obj.visible = s >= k[0][0];
    const at = (e) => [...e[1], e[2] || 0, e[3] || 0];
    let p = at(k[k.length - 1]);
    for (let i = 0; i < k.length - 1; i++) {
      if (s >= k[i + 1][0]) continue;
      const u = smooth(k[i][0], k[i + 1][0], s), b = at(k[i + 1]);
      p = at(k[i]).map((a, j) => a + (b[j] - a) * u);
      break;
    }
    obj.position.set(p[0], p[1], p[2]);
    obj.rotation.y = -p[3] * Math.PI * 2 + p[4] * Math.PI / 180;
  }
}
function poseFlow(v, open, fwd, dt, show) {
  const f = v.inst.flow(open, fwd), key = f.paths.map((p) => p.map((q) => q.toArray().map((n) => n.toFixed(2)).join()).join(';')).join('|');
  if (key !== v.pathKey) { v.dots.setPaths(f.paths); v.pathKey = key; }
  const on = show && f.rate > 0.01 && f.paths.length > 0;
  v.dots.points.visible = on;
  if (on) v.dots.advance((fwd ? 1 : -1) * dt * 0.25 * (0.35 + 0.65 * f.rate));
}

/* ---------- views ---------- */
function makeView(el) {
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 200), controls = new OrbitControls(camera, el);
  controls.enableDamping = true; controls.dampingFactor = 0.08; controls.screenSpacePanning = true;
  return { el, camera, controls };
}
const main = makeView($('grab')), panels = {};
const inspector = createInspector({ kit: { get scene() { return now().scene; }, camera: main.camera, controls: main.controls } });
const free = { x: 0, y: 0, w: 1, h: 1 };
/** stand back just far enough for the finished valve to fill the space the text leaves free */
function fitMain(home) {
  const r = $('stage').getBoundingClientRect(), v = now(), { camera, controls } = main;
  if (r.width < 2 || r.height < 2) return;
  const narrow = innerWidth < 900, pad = narrow ? 4 : 28, x = narrow ? pad : $('side').getBoundingClientRect().right - r.left + 24;
  Object.assign(free, { x, y: pad, w: r.width - x - pad, h: r.height - pad * 2 });
  camera.aspect = r.width / r.height;
  camera.setViewOffset(r.width, r.height, -(x + free.w / 2 - r.width / 2), 0, r.width, r.height);
  if (home) {
    const dir = new THREE.Vector3(...(v.def.view.dir || [0.95, 0.5, 1.6])).normalize(), probe = camera.clone(); probe.clearViewOffset();
    let lo = 1, hi = 80;
    for (let k = 0; k < 24; k++) {
      const d = (lo + hi) / 2; probe.position.copy(v.mid).addScaledVector(dir, d); probe.lookAt(v.mid); probe.updateMatrixWorld();
      if (v.corners.every((p) => { v3.copy(p).project(probe); return v3.z < 1 && Math.abs(v3.x) * r.width <= free.w * 0.9 && Math.abs(v3.y) * r.height <= free.h * 0.94; })) hi = d; else lo = d;
    }
    controls.target.copy(v.mid); camera.position.copy(v.mid).addScaledVector(dir, hi);
    controls.minDistance = hi * 0.25; controls.maxDistance = hi * 2.5; controls.update();
  }
  camera.updateProjectionMatrix(); camera.updateMatrixWorld();
}

/* ---------- labels ---------- */
/* Each leader ends on a point of its own part that can be seen: the visible vertex nearest the hand-placed hint, in the starting view of the finished valve. */
const within = (o, root) => { for (; o; o = o.parent) if (o === root) return true; return false; };
function anchor(v) {
  poseAssembly(v, v.last); v.inst.operate(0, true); v.scene.updateMatrixWorld(true);
  const solid = [], ray = new THREE.Raycaster(), cam = main.camera;
  v.inst.root.traverse((o) => { if (o.isMesh && o.material !== M.glass) solid.push(o); });
  for (const l of v.inst.labels) {
    const base = l.obj.userData.inner || l.obj, hint = base.localToWorld(new THREE.Vector3(...l.p)), found = [];
    l.obj.traverse((o) => {
      if (!o.isMesh) return;
      const pos = o.geometry.attributes.position, skip = Math.max(1, Math.floor(pos.count / 160));
      for (let i = 0; i < pos.count; i += skip) found.push(new THREE.Vector3().fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld));
    });
    found.sort((a, b) => a.distanceToSquared(hint) - b.distanceToSquared(hint));
    const seen = found.find((c) => {
      const d = c.distanceTo(cam.position);
      ray.set(cam.position, v3.copy(c).sub(cam.position).normalize()); ray.far = d + 0.05;
      const hit = ray.intersectObjects(solid, false)[0];
      return !hit || (hit.distance >= d - 0.03 && within(hit.object, l.obj));
    });
    l.local = base.worldToLocal((seen || hint).clone());
    l.buried = !seen;                                             // hidden once assembled: label it only while it goes in
  }
}
const NS = 'http://www.w3.org/2000/svg';
let labels = [];
function buildLabels() {
  $('labels').innerHTML = ''; $('leaders').innerHTML = '';
  labels = now().inst.labels.map((l) => {
    const c = { l, name: l.name, parts: [l.obj], el: document.createElement('button'), line: document.createElementNS(NS, 'polyline'), dot: document.createElementNS(NS, 'circle') };
    c.start = Math.floor(now().inst.parts.find((q) => q.obj === l.obj)?.keys[0][0] ?? 0);
    c.el.className = 'label'; c.el.type = 'button'; c.el.textContent = l.name; c.dot.setAttribute('r', 2.6);
    $('labels').append(c.el); $('leaders').append(c.line, c.dot);
    c.el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') inspector.hot(c); });
    c.el.addEventListener('pointerleave', () => inspector.hot(null));
    c.el.addEventListener('click', () => inspector.show(c));
    return c;
  });
}
function placeLabels() {
  const step = Math.floor(state.theta), r = $('stage').getBoundingClientRect(), live = [];
  labels.forEach((c) => {
    const { l } = c; let on = state.labels && l.obj.visible && !!l.local && (!l.buried || step === c.start);
    if (on) {
      (l.obj.userData.inner || l.obj).localToWorld(v3.copy(l.local)).project(main.camera);
      c.ax = (v3.x * 0.5 + 0.5) * r.width; c.ay = (-v3.y * 0.5 + 0.5) * r.height;
      on = v3.z < 1 && c.ax > free.x && c.ax < free.x + free.w && c.ay > 0 && c.ay < r.height;
    }
    for (const n of [c.el, c.line, c.dot]) n.classList.toggle('live', on);
    if (on) live.push(c);
  });
  const xs = now().corners.map((p) => (v3.copy(p).project(main.camera).x * 0.5 + 0.5) * r.width), left = Math.min(...xs), far = Math.max(...xs);
  live.sort((a, b) => a.ax - b.ax);
  const half = Math.ceil(live.length / 2), gap = innerWidth < 700 ? 24 : 27;
  [live.slice(0, half), live.slice(half)].forEach((list, right) => {
    if (!list.length) return;
    list.sort((a, b) => a.ay - b.ay);
    const w = Math.max(...list.map((c) => c.w ||= c.el.offsetWidth));
    const col = right ? Math.min(free.x + free.w - w - 6, far + 10) : Math.max(free.x + w + 6, left - 10);
    let y = -Infinity;
    list.forEach((c) => { y = c.ly = Math.max(c.ay, y + gap, 16); });
    const over = y - (r.height - 16);
    if (over > 0) { list[list.length - 1].ly -= over; for (let k = list.length - 2; k >= 0; k--) list[k].ly = Math.min(list[k].ly, list[k + 1].ly - gap); }
    list.forEach((c) => {
      const bend = right ? col - 14 : col + 14, end = right ? col - 3 : col + 3;
      c.el.style.transform = `translate(${(right ? col : col - c.w).toFixed(1)}px, ${(c.ly - 12).toFixed(1)}px)`;
      c.line.setAttribute('points', `${c.ax.toFixed(1)},${c.ay.toFixed(1)} ${bend.toFixed(1)},${c.ly.toFixed(1)} ${end.toFixed(1)},${c.ly.toFixed(1)}`);
      c.dot.setAttribute('cx', c.ax.toFixed(1)); c.dot.setAttribute('cy', c.ay.toFixed(1));
    });
  });
}

/* ---------- build mode ---------- */
function setPlaying(p) { state.playing = p; if (!p) state.cycling = false; $('play').classList.toggle('paused', !p); $('play').setAttribute('aria-label', p ? 'Pause' : 'Play'); }
const goTo = (s) => { state.tween = { from: state.theta, to: Math.max(0, Math.min(now().last, s)), t: 0 }; setPlaying(false); };
// a step has settled just before the next one starts
const step = (dir) => { const k = Math.floor((state.tween?.to ?? state.theta) + 1e-6); goTo(dir > 0 ? (k + 1 >= now().last ? now().last : k + 1.95) : k - 0.05); };
function setValve(id) {
  inspector.hot(null);
  Object.assign(state, { valve: id, theta: 0, tween: null, open: 0, cycling: false }); setPlaying(!reduce);
  const { def, last } = now(), f = def.facts;
  $('ticks').innerHTML = def.steps.slice(1, -1).map((_, k) => `<i style="left:${(100 * (k + 1) / last).toFixed(2)}%"></i>`).join('');
  $('facts').innerHTML = [['Type', def.kind], ['Face-to-face', f.ftf], ['Operation', f.motion], ['Travel', f.travel], ['Flow', f.flow], ['Throttling', f.throttle], ['Weight', f.weight], ...(f.lt ? [['L&T data', f.lt]] : [])]
    .map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('');
  all('#valveList button').forEach((b) => press(b, b.dataset.v === id));
  fitMain(true); anchor(now()); buildLabels(); setFlow(true);
}
function updateText() {
  const v = now(), k = Math.min(v.last, Math.floor(state.theta + 1e-6)), done = built(), f = state.theta / v.last;
  put($('count'), `Step ${k + 1} of ${v.last + 1}`); put($('name'), v.def.steps[k].n); put($('text'), v.def.steps[k].t);
  $('operate').hidden = !done;
  if (done) { put($('opRead'), v.inst.readout(state.open, state.fwd)); range($('openRange'), $('openVal'), state.open); }
  $('line').style.setProperty('--p', `${(100 * f).toFixed(3)}%`);
  const now100 = String(Math.round(100 * f));
  if ($('line').getAttribute('aria-valuenow') !== now100) { $('line').setAttribute('aria-valuenow', now100); $('line').setAttribute('aria-valuetext', v.def.steps[k].n); }
}
function range(input, out, x) { const p = Math.round(100 * x); if (+input.value !== p) input.value = p; input.style.setProperty('--fill', `${p}%`); put(out, `${p} %`); }
function setFlow(fwd) { state.fwd = fwd; all('[data-flow]').forEach((b) => press(b, (b.dataset.flow === 'fwd') === fwd)); }

/* ---------- compare mode ---------- */
$('chips').innerHTML = $('valveList').innerHTML = VALVES.map((v) => `<button data-v="${v.id}" type="button">${esc(v.name.replace(/ valve$/i, ''))}</button>`).join('');
function buildCompare() {
  const ids = VALVES.map((v) => v.id).filter((id) => state.cmp.includes(id));
  all('#chips button').forEach((b) => press(b, ids.includes(b.dataset.v)));
  for (const k of Object.keys(panels)) { panels[k].controls.dispose(); delete panels[k]; }
  $('grid').innerHTML = ids.map((id) => `<section data-v="${id}"><h2>${esc(byId[id].def.name)}</h2><p class="how">${esc(byId[id].def.facts.motion.split(',')[0])}</p><div class="pview"></div><p class="pread"></p></section>`).join('');
  all('#grid section').forEach((s) => {
    const p = panels[s.dataset.v] = makeView(s.querySelector('.pview')); p.read = s.querySelector('.pread');
    p.controls.enableZoom = p.controls.enablePan = false;         // the page scrolls here
    p.controls.target.set(0, 2.6, 0); p.camera.position.set(0.95, 0.5, 1.6).normalize().multiplyScalar(15).add(p.controls.target); p.controls.update();
  });
  const rows = [['Face-to-face, NPS 4 Class 150', 'ftf'], ['Operation', 'motion'], ['Operator travel', 'travel'], ['Flow direction', 'flow'], ['Throttling', 'throttle'], ['Pressure drop, open', 'dp'], ['Shut-off', 'shutoff'], ['Weight, flanged', 'weight'], ['Typical use', 'use']];
  $('cmpTable').innerHTML = `<thead><tr><td></td>${ids.map((id) => `<th scope="col">${esc(byId[id].def.name)}</th>`).join('')}</tr></thead><tbody>${rows.map(([name, key]) => `<tr><th scope="row">${esc(name)}</th>${ids.map((id) => `<td>${esc(byId[id].def.facts[key])}</td>`).join('')}</tr>`).join('')}</tbody>`;
}
function setMode(m) {
  state.mode = document.body.dataset.mode = m; scrollTo(0, 0); inspector.hot(null);
  all('.bar [data-mode]').forEach((b) => press(b, b.dataset.mode === m));
  if (m === 'compare') buildCompare(); else { fitMain(true); anchor(now()); }
}

/* ---------- wiring ---------- */
all('#valveList button').forEach((b) => b.addEventListener('click', () => setValve(b.dataset.v)));
all('#chips button').forEach((b) => b.addEventListener('click', () => {
  const id = b.dataset.v, rest = state.cmp.filter((x) => x !== id);
  state.cmp = rest.length === state.cmp.length ? [...rest, id] : rest.length ? rest : [id];
  buildCompare();
}));
all('.bar [data-mode]').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));
all('[data-flow]').forEach((b) => b.addEventListener('click', () => setFlow(b.dataset.flow === 'fwd')));
all('#speed button').forEach((b) => { press(b, +b.dataset.s === 1); b.addEventListener('click', () => { state.speed = +b.dataset.s; all('#speed button').forEach((x) => press(x, x === b)); }); });
const togglePlay = () => { state.tween = null; const p = !state.playing; setPlaying(p); state.cycling = p && built(); };
$('play').addEventListener('click', togglePlay);
$('next').addEventListener('click', () => step(1));
$('prev').addEventListener('click', () => step(-1));
$('openRange').addEventListener('input', (e) => { setPlaying(false); state.open = e.target.value / 100; });
$('cmpOpen').addEventListener('input', (e) => { cycleAll(false); state.cmpOpen = e.target.value / 100; });
const cycleAll = (on) => { state.cmpPlay = on; $('cmpPlay').setAttribute('aria-pressed', on); $('cmpPlay').textContent = on ? 'Stop' : 'Open and shut'; };
$('cmpPlay').addEventListener('click', () => cycleAll(!state.cmpPlay));
$('bodyTog').addEventListener('click', () => {
  state.seeThrough = !state.seeThrough; press($('bodyTog'), state.seeThrough);
  M.glass.opacity = state.seeThrough ? 0.2 : 0.95; M.glass.depthWrite = !state.seeThrough; M.glass.needsUpdate = true;
});
$('labTog').addEventListener('click', () => { state.labels = !state.labels; press($('labTog'), state.labels); });
press($('labTog'), state.labels);
$('viewBtn').addEventListener('click', () => $('viewBtn').setAttribute('aria-expanded', $('layers').classList.toggle('open')));
const reset = () => fitMain(true);
$('reset').addEventListener('click', reset);
const i = MODELS.indexOf(entry), about = $('about');
about.innerHTML = `<button class="x" type="button" aria-label="Close">×</button><h2>How flanged valves go together</h2><p>${esc(entry.blurb)}</p>
  <h3>Sources</h3><p>${esc(entry.src)}.</p><h3>Controls</h3><dl>${[...HINT, ['Tap or click a label', 'see that part close up']].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
  <p class="small">For explanation only. Check any number against the current standard, the certified drawing and your own procedure before using it on a job.</p>
  <nav><a href="${MODELS[i - 1].id}.html">Previous: ${esc(MODELS[i - 1].name)}</a><a href="${MODELS[i + 1].id}.html">Next: ${esc(MODELS[i + 1].name)}</a><a href="${CLASSIC}">Open the original site</a></nav>`;
$('aboutBtn').addEventListener('click', () => about.showModal());
about.addEventListener('click', (e) => { if (e.target === about || e.target.closest('.x')) about.close(); });
const line = $('line');
let was = false;
const scrub = (e) => { const r = line.getBoundingClientRect(); state.theta = clamp01((e.clientX - r.left) / r.width) * now().last; };
line.addEventListener('pointerdown', (e) => { line.setPointerCapture(e.pointerId); was = state.playing && !state.cycling; setPlaying(false); state.tween = null; state.scrubbing = true; scrub(e); });
line.addEventListener('pointermove', (e) => { if (state.scrubbing) scrub(e); });
for (const t of ['pointerup', 'pointercancel']) line.addEventListener(t, () => { if (state.scrubbing) { state.scrubbing = false; if (was && !built()) setPlaying(true); } });
addEventListener('keydown', (e) => {
  if (state.mode !== 'assemble' || about.open || inspector.open || e.metaKey || e.ctrlKey || e.target.closest('input')) return;
  if (e.key === 'ArrowRight') step(1);
  if (e.key === 'ArrowLeft') step(-1);
  if (e.code === 'Space' && !e.target.closest('button, a')) { e.preventDefault(); togglePlay(); }
});
const ease = addControls({ state, get cycle() { return now().last + 0.01; }, steps: now().last, stage: $('grab'), reset, setPlaying });
const resize = () => { renderer.setSize(innerWidth, innerHeight, false); labels.forEach((c) => { c.w = 0; }); if (state.mode === 'assemble') fitMain(true); };
addEventListener('resize', resize);
document.fonts?.ready.then(resize);

/* ---------- loop ---------- */
function drawView(view, v, s, open, dt) {
  const r = view.el.getBoundingClientRect();
  if (r.width < 2 || r.height < 2 || r.bottom < 0 || r.top > innerHeight) return;
  renderer.setViewport(r.left, innerHeight - r.bottom, r.width, r.height); renderer.setScissor(r.left, innerHeight - r.bottom, r.width, r.height);
  if (view !== main) { view.camera.aspect = r.width / r.height; view.camera.updateProjectionMatrix(); }
  view.controls.update();
  poseAssembly(v, s); v.inst.operate(open, state.fwd); poseFlow(v, open, state.fwd, dt, s >= v.last - 1e-6);
  renderer.render(v.scene, view.camera);
}
let turn = 0;
function tick(dt) {
  renderer.setScissorTest(false); renderer.clear(); renderer.setScissorTest(true);
  if (state.mode === 'assemble') {
    const v = now();
    ease(dt);
    if (state.tween) {
      const w = state.tween; w.t = Math.min(1, w.t + dt / (reduce ? 0.01 : 0.7));
      state.theta = w.from + (w.to - w.from) * (0.5 - 0.5 * Math.cos(Math.PI * w.t)); if (w.t >= 1) state.tween = null;
    } else if (state.playing && !state.cycling) {
      state.theta = Math.min(v.last, state.theta + dt * BUILD_RATE * state.speed);
      if (built()) { state.cycling = true; turn = 0; }
    }
    if (state.cycling) { turn += dt * 0.7 * state.speed; state.open = 0.5 - 0.5 * Math.cos(turn); }
    if (!built()) state.open = 0;                                 // shut while it is being built
    drawView(main, v, state.theta, state.open, dt); placeLabels(); updateText(); inspector.frame();
  } else {
    if (state.cmpPlay) { turn += dt * 0.7; state.cmpOpen = 0.5 - 0.5 * Math.cos(turn); }
    range($('cmpOpen'), $('cmpVal'), state.cmpOpen);
    for (const id of Object.keys(panels)) { drawView(panels[id], byId[id], byId[id].last, state.cmpOpen, dt); put(panels[id].read, byId[id].inst.readout(state.cmpOpen, state.fwd)); }
  }
}
let last = performance.now();
function frame(t) { if (window.__app.stopped) return; const dt = Math.min(0.05, Math.max(0, (t - last) / 1000)); last = t; tick(dt); requestAnimationFrame(frame); }
window.__app = { state, tick, setValve, setMode, byId, labels: () => labels };

renderer.setSize(innerWidth, innerHeight, false);
const wanted = location.hash.slice(1);
setValve(byId[wanted] ? wanted : state.valve);
setMode(wanted === 'compare' ? 'compare' : 'assemble');
requestAnimationFrame(frame);
