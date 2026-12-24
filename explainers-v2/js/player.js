/* The page around one model: text on the left, the model in the middle, one timeline along the bottom.
   A model file (js/models/<id>.js) supplies geometry, motion and words; everything else is here. */
import { makeKit, THREE, D2R, mod, clamp01 } from './kit.js';
import { addControls, HINT } from './controls.js';
import { createInspector } from './inspect.js';
import { MODELS, FAMILIES, CLASSIC } from './catalog.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const plain = (html) => html.replace(/<[^>]+>/g, '');
const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };
const sentence = (s) => { const t = s.split(' · ')[0].toLowerCase(); return t[0].toUpperCase() + t.slice(1); };
// where this page frames a model differently from its own default view
const FRAMING = {
  aes: { near: 0.8 }, aeu: { near: 0.8 }, akt: { near: 0.84 }, deu: { target: [0.25, 0, 0], near: 0.74 }, rtj: { near: 0.86 }, gaskets: { near: 0.72 },
  tubejoint: { target: [0, -0.3, 1], near: 0.95 }, fintubes: { near: 0.9 }, constant: { near: 0.92 },
};
// labels that point at a spot (a bolt circle, a gap, a sub-assembly) rather than at one solid: clicking moves in on the spot instead
const SPOTS = {
  aes: [2, 3, 7, 9], aeu: [2, 3, 10], akt: [1, 2, 9, 10], axl: [1, 2, 4, 7, 9], airfin: [1, 4, 7, 8, 9, 10, 11], tubejoint: [1, 2, 3], rtj: [1, 2, 4, 8, 10],
  hottap: [4], constant: [4, 7], gaskets: [1, 2, 3, 5, 9, 10], lr13000: [1, 3, 9, 11, 16], ptc210ds: [3, 4, 8, 12, 13, 15], cc2800: [7, 8, 9, 10, 17, 20],
};
const SPEEDS = [[4, '¼×'], [2, '½×'], [1, '1×'], [0.5, '2×']];

export function createPlayer(mech, id) {
  const entry = MODELS.find((m) => m.id === id), family = FAMILIES.find((f) => f.key === entry.family);
  const CYCLE = mech.cycle, P = mech.phases, D = mech.driver, V = { ...mech.view, ...(FRAMING[id] || {}) };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pace = !/pace/i.test(D.inputLabel);                       // a real quantity (line temperature), not a crew speed
  const G = mech.gauge && !/ASSEMBLED|MAX SERVICE/.test(mech.gauge.label) ? mech.gauge : null;
  const PL = mech.plot && !/^Parts in place/.test(mech.plot.label) ? mech.plot : null;
  const LAYERS = [...(mech.layers || []).filter((l) => l.key !== 'real'), { key: 'callouts', label: 'Labels', on: innerWidth > 700 }, { key: 'orbit', label: 'Auto-rotate', on: false }];

  /* ---------- page ---------- */
  buildPage();
  const stage = $('stage'), side = $('side');

  /* ---------- state ---------- */
  const layers = { real: true };
  LAYERS.forEach((l) => { layers[l.key] = l.on !== false; });
  const state = {
    theta: mech.start ?? 0, playing: !reduce, input: D.input, rate: D.start ?? D.target(D.input),
    slow: mech.speed ?? 2, focus: 0, tween: null, scrubbing: false, phi: [0], layers, mech: {},
  };
  const bounds = () => (mech.bounds ? mech.bounds(state) : P.map((_, k) => (k * CYCLE) / P.length));
  const phaseOf = (phi, b = bounds()) => { let k = 0; for (let j = 0; j < b.length; j++) if (phi >= b[j]) k = j; return k; };
  // optional time warp: the timeline and playback run on the shown scale, the model on the inner one
  const W = mech.timeWarp;
  const warp = (v, i, o) => { if (!W) return v; for (let k = 1; k < W.length; k++) if (v <= W[k][i] || k === W.length - 1) { const a = W[k - 1], b = W[k]; return a[o] + (b[o] - a[o]) * (v - a[i]) / ((b[i] - a[i]) || 1); } return v; };
  const toInner = (u) => warp(u, 0, 1), toShown = (p) => warp(p, 1, 0);
  const phiOf = () => toInner(mod(state.theta, CYCLE));
  const api = { state, phaseOf, phiOf, bounds, cycle: CYCLE };

  /* ---------- 3D ---------- */
  const kit = makeKit($('gl'), { ground: family.ground });
  const { renderer, scene, camera, controls, sun } = kit;
  const HOME = new THREE.Vector3(...V.target), DIR = new THREE.Vector3(...V.dir).normalize();
  controls.target.copy(HOME);
  controls.minDistance = (V.minDist ?? 5) * 0.4; controls.maxDistance = V.maxDist ?? 40;
  camera.far = Math.max(200, controls.maxDistance * 2);
  controls.enablePan = true; controls.screenSpacePanning = true; controls.zoomSpeed = 1.2;
  const model = mech.build(kit, api);
  if (model.root && !model.root.parent) scene.add(model.root);
  state.phi[0] = phiOf();
  model.pose(state.theta, 0, state);
  castShadows();

  function castShadows() {
    scene.traverse((o) => {
      if (!o.isMesh || !o.material.isMeshStandardMaterial) return;
      o.castShadow = !o.material.transparent; o.receiveShadow = !o.material.transparent;
    });
    if (entry.family === 'lifts') return;                         // the lift scenes bring their own ground and sun
    const [lo, hi] = V.box, size = Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]);
    const mid = new THREE.Vector3((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(size * 8, size * 8).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.32 }));
    floor.position.set(mid.x, lo[1] - size * 0.004, mid.z); floor.receiveShadow = true; floor.userData.floor = true;
    scene.add(floor);
    sun.castShadow = true; sun.position.copy(mid).add(new THREE.Vector3(0.45, 1.25, 0.7).multiplyScalar(size)); sun.target.position.copy(mid); scene.add(sun.target);
    const s = sun.shadow; s.mapSize.set(2048, 2048); s.radius = 5;
    Object.assign(s.camera, { left: -size * 0.85, right: size * 0.85, top: size * 0.85, bottom: -size * 0.85, near: size * 0.1, far: size * 3.4 });
    s.bias = -0.0005; s.normalBias = size * 0.0025;
  }
  renderer.shadowMap.autoUpdate = false;
  let shadowUntil = 0, shadowKey = NaN;
  const wakeShadows = (ms = 1800) => { shadowUntil = performance.now() + ms; };

  /* ---------- transport ---------- */
  const playBtn = $('play');
  function setPlaying(p) { state.playing = p; playBtn.classList.toggle('paused', !p); playBtn.setAttribute('aria-label', p ? 'Pause' : 'Play'); }
  function jumpTo(phiTarget, dir = 0) {
    let d = mod(toShown(phiTarget) - mod(state.theta, CYCLE), CYCLE);
    if (dir < 0 && d > 0) d -= CYCLE;
    else if (dir === 0) { const direct = toShown(phiTarget) - mod(state.theta, CYCLE); d = direct; }   // a chosen point: never run through the loop
    state.tween = { from: state.theta, to: state.theta + d, t: 0, dur: reduce ? 0.01 : 0.5 + (Math.abs(d) / CYCLE) * 0.9 };
    setPlaying(false);
  }
  // arrows move one build step at a time: phase starts plus the model's own step marks
  const stops = () => [...new Set([...bounds(), ...(mech.chart?.markers || []).map((m) => (typeof m.at === 'function' ? m.at(state) : m.at))])].sort((a, b) => a - b);
  const EPS = CYCLE / 720;
  function step(dir) {
    const s = stops(), now = state.tween ? toInner(mod(state.tween.to, CYCLE)) : state.phi[0];
    if (dir > 0) { const n = s.find((x) => x > now + EPS * 1.5); jumpTo(n === undefined ? CYCLE - 0.01 : n + EPS); }
    else { const n = [...s].reverse().find((x) => x < now - EPS * 2.5); jumpTo((n ?? 0) + EPS); }
  }
  const togglePlay = () => { state.tween = null; if (!state.playing && mech.holdAtEnd && state.theta >= CYCLE - 0.02) state.theta = 0; setPlaying(!state.playing); };
  setPlaying(state.playing);
  playBtn.addEventListener('click', togglePlay);
  $('next').addEventListener('click', () => step(1));
  $('prev').addEventListener('click', () => step(-1));
  document.querySelectorAll('#speed button').forEach((b) => b.addEventListener('click', () => {
    state.slow = +b.dataset.s;
    document.querySelectorAll('#speed button').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
  }));
  (mech.actions || []).forEach((a, k) => $(`act${k}`)?.addEventListener('click', () => { a.run(state, api); wakeShadows(); }));
  if (pace) {
    const r = $('drive');
    const set = () => { state.input = r.value / 100; $('driveVal').textContent = D.inputFormat ? D.inputFormat(state.input) : `${r.value} %`; r.style.setProperty('--fill', `${r.value}%`); drawPlot(); };
    r.addEventListener('input', set); queueMicrotask(set);
  }

  /* ---------- show / hide ---------- */
  const applyLayers = () => {
    for (const l of mech.layers || []) model.setLayer?.(l.key, layers[l.key]);
    stage.classList.toggle('bare', !layers.callouts);
    controls.autoRotate = layers.orbit;
    wakeShadows();
  };
  document.querySelectorAll('.tog').forEach((b) => b.addEventListener('click', () => {
    const k = b.dataset.layer; layers[k] = !layers[k];
    b.classList.toggle('on', layers[k]); b.setAttribute('aria-pressed', layers[k]); applyLayers();
  }));
  applyLayers();
  $('viewBtn').addEventListener('click', () => { const o = $('layers').classList.toggle('open'); $('viewBtn').setAttribute('aria-expanded', o); });
  const full = (on) => { document.body.classList.toggle('full', on); $('full').textContent = on ? 'Show text' : 'Model only'; $('full').setAttribute('aria-pressed', on); layout(); };
  $('full').addEventListener('click', () => full(!document.body.classList.contains('full')));
  const about = $('about');
  $('aboutBtn').addEventListener('click', () => about.showModal());
  about.addEventListener('click', (e) => { if (e.target === about || e.target.closest('.x')) about.close(); });
  addEventListener('keydown', (e) => {
    if (e.target.closest('input') || about.open || inspector.open || e.metaKey || e.ctrlKey) return;
    if (e.code === 'Space' && !e.target.closest('button, a')) { e.preventDefault(); togglePlay(); }
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'h' || e.key === 'H') full(!document.body.classList.contains('full'));
  });

  /* ---------- text ---------- */
  const rows = (model.readouts || []).filter((r) => r.label !== 'Step' && r.label !== 'Now' && !(G && r.label === sentence(G.label)));
  const nowOf = (model.readouts || []).find((r) => r.label === 'Now');
  const rowEls = rows.map((r) => { const d = el(`<div><dt>${esc(r.label)}</dt><dd></dd></div>`); $('facts').append(d); return d.lastChild; });
  const visible = P.filter((p) => !p.hidden).length;
  $('now').hidden = !nowOf;
  let shown = -1;
  const put = (node, v) => { if (node && node.textContent !== v) node.textContent = v; };
  function updateText() {
    const phi = state.phi[0], s = phaseOf(phi);
    if (s !== shown) {
      shown = s; const p = P[s];
      const n = s + 1 - P.slice(0, s).filter((q) => q.hidden).length;
      put($('count'), p.hidden ? 'Before the build' : `Stage ${n} of ${visible}`);
      put($('name'), p.name); put($('text'), p.text);
      side.scrollTop = 0;
      segs.forEach((g, k) => g.classList.toggle('on', k === s));
    }
    const ctx = { phi, i: 0, s: state, phase: s, api };
    if (nowOf) { const v = nowOf.value(ctx); put($('now'), typeof v === 'string' ? v : v.text); }
    rows.forEach((r, k) => { const v = r.value(ctx); put(rowEls[k], typeof v === 'string' ? v : v.text); rowEls[k].className = (typeof v === 'object' && v.cls) || ''; });
    if (G) {
      const v = G.value(state);
      put($('gVal'), String(G.readout ? G.readout(v) : Math.round(v)));
      $('gBar').style.width = `${(100 * clamp01(v / G.max)).toFixed(2)}%`;
      put($('gPct'), `${Math.round(100 * v / G.max)} % of ${G.max} ${G.unit}`);
      $('gauge').classList.toggle('hot', G.red != null && v >= G.red);
    }
  }

  /* ---------- timeline ---------- */
  const line = $('line'), segs = [...document.querySelectorAll('#segs span')];
  function sizeSegs() {
    const b = bounds();
    segs.forEach((g, k) => { const a = toShown(b[k]), z = toShown(b[k + 1] ?? CYCLE); g.style.left = `${100 * a / CYCLE}%`; g.style.width = `${100 * (z - a) / CYCLE}%`; });
    $('ticks').innerHTML = stops().slice(1).map((a) => `<i style="left:${(100 * toShown(a) / CYCLE).toFixed(2)}%"></i>`).join('');
  }
  sizeSegs();
  function drawPlot() {
    if (!PL) return;
    const N = 480, pts = []; let max = PL.yMin ?? 1;
    for (let k = 0; k <= N; k++) { const y = PL.y(Math.min(CYCLE - 0.01, k / N * CYCLE), state); pts.push(y); max = Math.max(max, y); }
    const d = pts.map((y, k) => `${k ? 'L' : 'M'}${(1000 * k / N).toFixed(1)} ${(40 - 38 * y / max).toFixed(2)}`).join('');
    $('plot').innerHTML = `<path class="area" d="${d}L1000 40L0 40Z"/><path class="curve" d="${d}"/>`;
  }
  drawPlot();
  const scrub = (e) => { const r = line.getBoundingClientRect(); state.theta = clamp01((e.clientX - r.left) / r.width) * (CYCLE - 0.01); };
  let was = false;
  line.addEventListener('pointerdown', (e) => { line.setPointerCapture(e.pointerId); was = state.playing; setPlaying(false); state.tween = null; state.scrubbing = true; scrub(e); });
  line.addEventListener('pointermove', (e) => { if (state.scrubbing) scrub(e); });
  const drop = () => { if (state.scrubbing) { state.scrubbing = false; if (was) setPlaying(true); } };
  line.addEventListener('pointerup', drop); line.addEventListener('pointercancel', drop);
  function updateLine() {
    const f = mod(state.theta, CYCLE) / CYCLE;
    line.style.setProperty('--p', `${(100 * f).toFixed(3)}%`);
    const v = Math.round(100 * f);
    if (line.getAttribute('aria-valuenow') !== String(v)) { line.setAttribute('aria-valuenow', v); line.setAttribute('aria-valuetext', `${v} %, ${P[phaseOf(state.phi[0])].name}`); }
  }

  /* ---------- labels ---------- */
  const NS = 'http://www.w3.org/2000/svg';
  const LABELS = model.callouts || [];
  const inspector = createInspector({ kit });
  LABELS.forEach((c) => {
    c.close = SPOTS[id]?.includes(c.n);
    c.el = el(`<button class="label" type="button">${esc(c.name)}</button>`);
    c.line = document.createElementNS(NS, 'polyline'); c.dot = document.createElementNS(NS, 'circle'); c.dot.setAttribute('r', 2.6);
    $('labels').append(c.el); $('leaders').append(c.line, c.dot);
    c.el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') inspector.hot(c, state); });
    c.el.addEventListener('pointerleave', () => inspector.hot(null));
    c.el.addEventListener('click', () => {
      if (!c.close) return inspector.show(c, state);
      inspector.hot(null); setPlaying(false); c.at(v3, state);
      flyTo(v3, camera.position.clone().sub(controls.target).normalize(), Math.max(fit * 0.36, controls.minDistance));
    });
  });
  const box = []; for (const x of [V.box[0][0], V.box[1][0]]) for (const y of [V.box[0][1], V.box[1][1]]) for (const z of [V.box[0][2], V.box[1][2]]) box.push(new THREE.Vector3(x, y, z));
  const v3 = new THREE.Vector3();
  const show = (c, on) => { c.el.classList.toggle('live', on); c.line.classList.toggle('live', on); c.dot.classList.toggle('live', on); };
  function placeLabels() {
    if (!layers.callouts) return;
    const compact = vw < 700, live = [];
    LABELS.forEach((c) => {
      if (compact && mech.compactCallouts && !mech.compactCallouts.includes(c.n)) return show(c, false);
      c.at(v3, state); v3.project(camera);
      const x = (v3.x * 0.5 + 0.5) * vw, y = (-v3.y * 0.5 + 0.5) * vh;
      if (v3.z >= 1 || x < free.x - 20 || x > free.x + free.w + 20 || y < free.y - 20 || y > free.y + free.h + 20) return show(c, false);
      c.ax = x; c.ay = y; live.push(c);
    });
    let minX = Infinity, maxX = -Infinity;
    box.forEach((p) => { v3.copy(p).project(camera); const x = (v3.x * 0.5 + 0.5) * vw; minX = Math.min(minX, x); maxX = Math.max(maxX, x); });
    live.sort((a, b) => a.ax - b.ax);
    const half = Math.ceil(live.length / 2), gap = compact ? 24 : 27;
    [live.slice(0, half), live.slice(half)].forEach((list, right) => {
      if (!list.length) return;
      const w = Math.max(...list.map((c) => c.w || (c.w = c.el.offsetWidth)));
      const col = right ? Math.min(free.x + free.w - w - 6, maxX + (compact ? 0 : 30)) : Math.max(free.x + w + 6, minX - (compact ? 0 : 30));
      list.sort((a, b) => a.ay - b.ay);
      let y = -Infinity;
      list.forEach((c) => { c.ly = Math.max(c.ay, y + gap, free.y + 14); y = c.ly; });
      const over = y - (free.y + free.h - 14);
      if (over > 0) { list[list.length - 1].ly -= over; for (let k = list.length - 2; k >= 0; k--) list[k].ly = Math.min(list[k].ly, list[k + 1].ly - gap); }
      list.forEach((c) => {
        c.el.style.transform = `translate(${(right ? col : col - c.w).toFixed(1)}px, ${(c.ly - 12).toFixed(1)}px)`;
        const e = right ? col - 14 : col + 14, x1 = right ? col - 3 : col + 3;
        c.line.setAttribute('points', `${c.ax.toFixed(1)},${c.ay.toFixed(1)} ${e.toFixed(1)},${c.ly.toFixed(1)} ${x1.toFixed(1)},${c.ly.toFixed(1)}`);
        c.dot.setAttribute('cx', c.ax.toFixed(1)); c.dot.setAttribute('cy', c.ay.toFixed(1));
        show(c, true);
      });
    });
  }

  /* ---------- layout: keep the model centred in the space the text leaves free ---------- */
  let vw = 1, vh = 1, fit = 10, lastFit = 0;
  const free = { x: 0, y: 0, w: 1, h: 1 };
  function layout() {
    const r = stage.getBoundingClientRect(); vw = r.width; vh = r.height;
    if (vw < 2 || vh < 2) return;
    renderer.setSize(vw, vh, false); camera.aspect = vw / vh;
    const narrow = innerWidth < 900, isFull = document.body.classList.contains('full');
    const detail = $('detail'); (narrow ? side : stage).append(detail);
    const pad = narrow ? 4 : 28;
    let x = pad, y = pad, w = vw - pad * 2, h = vh - pad * 2;
    if (!narrow && !isFull) { const s = side.getBoundingClientRect(); x = s.right - r.left + 24; w = vw - x - pad; }
    if (!narrow && detail.offsetWidth > 420) h -= detail.offsetHeight + 8;            // a wide section drawing gets its own strip
    Object.assign(free, { x, y, w, h });
    camera.setViewOffset(vw, vh, -(x + w / 2 - vw / 2), -(y + h / 2 - vh / 2), vw, vh);
    // stand back just far enough for the model's own box to fill the free space
    const probe = camera.clone(); probe.clearViewOffset(); let lo = 0.1, hi = controls.maxDistance;
    const fw = narrow ? 0.96 : 0.84, fh = narrow ? 0.86 : 0.8;
    for (let k = 0; k < 24; k++) {
      const d = (lo + hi) / 2; probe.position.copy(HOME).addScaledVector(DIR, d); probe.lookAt(HOME); probe.updateMatrixWorld(); probe.updateProjectionMatrix();
      const ok = box.every((p) => { v3.copy(p).project(probe); return v3.z < 1 && Math.abs(v3.x) * vw <= w * fw && Math.abs(v3.y) * vh <= h * fh; });
      if (ok) hi = d; else lo = d;
    }
    fit = Math.max(hi * (V.near ?? 1), controls.minDistance);
    if (lastFit) { v3.copy(camera.position).sub(controls.target).multiplyScalar(fit / lastFit); camera.position.copy(controls.target).add(v3); }
    else camera.position.copy(HOME).addScaledVector(DIR, fit);
    lastFit = fit; LABELS.forEach((c) => { c.w = 0; });
    camera.updateProjectionMatrix(); wakeShadows();
  }
  let move = null;
  function flyTo(target, dir, dist) { move = { t: 0, a: controls.target.clone(), b: target.clone(), p: camera.position.clone(), q: target.clone().addScaledVector(dir, dist) }; }
  const reset = () => flyTo(HOME, DIR, fit);
  $('reset').addEventListener('click', reset);
  controls.addEventListener('start', () => { move = null; });
  layout();
  addEventListener('resize', layout);
  document.fonts?.ready.then(layout);

  const ease = mech.id === 'gaskets' ? () => {} : addControls({ state, cycle: CYCLE, steps: stops().length, stage: $('gl'), reset, setPlaying });

  /* ---------- loop ---------- */
  let last = performance.now();
  function tick(dt) {
    ease(dt);
    state.rate += (D.target(state.input) - state.rate) * (1 - Math.exp(-dt * (D.inertia ?? 1.4)));
    if (state.tween) {
      const w = state.tween; w.t += dt / w.dur;
      state.theta = w.from + (w.to - w.from) * (w.t >= 1 ? 1 : 0.5 - 0.5 * Math.cos(Math.PI * w.t));
      if (w.t >= 1) { state.tween = null; state.theta = mod(state.theta, CYCLE); }
    } else if (state.playing) {
      state.theta += D.degPerSec(state.rate) / state.slow * dt;
      if (state.theta >= CYCLE - 0.01) { if (mech.holdAtEnd) { state.theta = CYCLE - 0.01; setPlaying(false); } else state.theta = 0; }
    }
    state.phi[0] = phiOf();
    model.pose(state.theta, dt, state);
    if (move) {
      move.t = Math.min(1, move.t + dt / (reduce ? 0.01 : 0.7)); const k = 1 - Math.pow(1 - move.t, 3);
      controls.target.lerpVectors(move.a, move.b, k); camera.position.lerpVectors(move.p, move.q, k);
      if (move.t >= 1) move = null;
    }
    controls.update();
  }
  function draw() {
    if (state.theta !== shadowKey || performance.now() < shadowUntil) { renderer.shadowMap.needsUpdate = true; shadowKey = state.theta; }
    renderer.render(scene, camera);
  }
  let stopped = false;
  function frame(now) {
    if (stopped) return;
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
    tick(dt); draw(); placeLabels(); updateText(); updateLine(); inspector.frame();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  document.body.classList.add('ready');

  window.__sheet = {                                              // the model files' own buttons call this
    state, model, mech, kit, api, jumpTo, setPlaying, layout, toInner, toShown, inspector, LABELS,
    /** for tests and pictures: stop the clock, pose, draw once */
    still(phi, dt = 0) { stopped = true; state.playing = false; state.tween = null; state.theta = toShown(phi); tick(0); for (let k = 0; k < 40; k++) model.pose(state.theta, 0.1, state); tick(dt); shadowUntil = Infinity; draw(); placeLabels(); updateText(); updateLine(); },
    /** transparent picture of the model alone */
    picture(w, h, phi, zoom = 1, dir = V.dir) {
      stopped = true; state.theta = toShown(phi); state.phi[0] = phiOf(); for (let k = 0; k < 40; k++) model.pose(state.theta, 0.1, state);
      renderer.setPixelRatio(1); renderer.setSize(w, h, false); camera.clearViewOffset(); camera.aspect = w / h;
      const t = Math.tan(camera.fov * D2R / 2);
      camera.position.copy(HOME).addScaledVector(new THREE.Vector3(...dir).normalize(), V.radius / Math.min(t, t * camera.aspect) / zoom); camera.lookAt(HOME); camera.updateProjectionMatrix();
      renderer.shadowMap.needsUpdate = true; renderer.render(scene, camera);
      return renderer.domElement.toDataURL('image/png');
    },
  };
  return window.__sheet;

  function buildPage() {
    const list = MODELS, i = list.indexOf(entry), prev = list[(i - 1 + list.length) % list.length], next = list[(i + 1) % list.length];
    document.title = entry.name;
    document.body.dataset.model = id;
    $('app').innerHTML = `
      <header class="bar">
        <a class="home" href="index.html" aria-label="All models"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg><span>All models</span></a>
        <h1>${esc(entry.name)}</h1>
        <div class="tools${LAYERS.length > 4 ? ' many' : ''}">
          <button id="viewBtn" class="btn" type="button" aria-expanded="false" aria-controls="layers">Show</button>
          <div id="layers" role="group" aria-label="Show">${LAYERS.map((l) => `<button class="tog${l.on !== false ? ' on' : ''}" type="button" data-layer="${l.key}" aria-pressed="${l.on !== false}">${esc(l.label)}</button>`).join('')}</div>
          <button id="reset" class="btn" type="button">Reset view</button>
          <button id="full" class="btn" type="button" aria-pressed="false" title="Keyboard: H">Model only</button>
          <button id="aboutBtn" class="btn" type="button">About</button>
        </div>
      </header>
      <div class="stage" id="stage"><canvas id="gl" role="img" aria-label="${esc(mech.meta.alt || entry.name)}"></canvas><svg id="leaders" aria-hidden="true"></svg><div id="labels"></div><div id="detail"></div></div>
      <section class="side" id="side">
        <div id="words"><p id="count"></p><h2 id="name"></h2><p id="now"></p><p id="text"></p></div>
        ${G ? `<div id="gauge"><p><b id="gVal"></b> <span>${esc(G.unit)}</span></p><div class="meter"><i id="gBar"></i></div><p class="of"><span>${esc(sentence(G.label))}</span><span id="gPct"></span></p></div>` : ''}
        ${pace ? `<div id="pace"><label for="drive">${esc(D.inputLabel)} <b id="driveVal"></b></label><input id="drive" type="range" min="0" max="100" value="${Math.round(D.input * 100)}">${D.inputHint ? `<p>${esc(D.inputHint)}</p>` : ''}</div>` : ''}
        <dl id="facts"></dl>
        ${(mech.actions || []).length ? `<div class="acts">${mech.actions.map((a, k) => `<button class="btn" id="act${k}" type="button">${esc(a.label)}</button>`).join('')}</div>` : ''}
        <div id="extra"></div>
      </section>
      <footer class="dock">
        <div class="transport">
          <button id="prev" type="button" aria-label="Back one step"><svg viewBox="0 0 24 24"><path d="M7 5v14M19 5l-9 7 9 7z"/></svg></button>
          <button id="play" type="button"><svg class="pa" viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg><svg class="pl" viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z"/></svg></button>
          <button id="next" type="button" aria-label="Forward one step"><svg viewBox="0 0 24 24"><path d="M17 5v14M5 5l9 7-9 7z"/></svg></button>
        </div>
        <div class="time">
          ${PL ? `<div class="plot"><span>${esc(PL.label)}</span><svg id="plot" viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden="true"></svg></div>` : ''}
          <div id="line" role="slider" tabindex="0" aria-label="Progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div class="rail"><div class="done"></div><div id="ticks"></div></div><div class="head"></div><div id="segs">${P.map((p) => `<span${p.hidden ? ' class="quiet"' : ''}>${esc(p.hidden ? '' : P.length > 5 ? (p.list || p.name) : p.name)}</span>`).join('')}</div></div>
        </div>
        <div id="speed" role="group" aria-label="Speed">${SPEEDS.map(([s, l]) => `<button type="button" data-s="${s}"${s === (mech.speed ?? 2) ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"'}>${l}</button>`).join('')}</div>
      </footer>
      <dialog id="about"><button class="x" type="button" aria-label="Close">×</button>
        <h2>${plain(mech.meta.title)}</h2><p>${esc(mech.meta.lede)}</p>
        <h3>Sources</h3><p>${esc(entry.src)}.</p>
        <h3>Controls</h3><dl>${HINT.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}<div><dt>Tap or click a label</dt><dd>see that part close up</dd></div></dl>
        <p class="small">For explanation only. Check any number against the current standard, the certified drawing and your own procedure before using it on a job.</p>
        <nav><a href="${prev.id}.html">Previous: ${esc(prev.name)}</a><a href="${next.id}.html">Next: ${esc(next.name)}</a><a href="${CLASSIC}">Open the original site</a></nav>
      </dialog>`;
  }
}
