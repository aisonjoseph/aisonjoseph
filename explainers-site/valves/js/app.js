/* =========================================================================
   Valve page app: one renderer, several scissored viewports.
   Modes: 'assemble' (one valve, step through its assembly, then operate)
          'compare'  (several valves side by side on one operator command)
   window.__app exposes the controls for scripted checks.
   ========================================================================= */
import { THREE, makeScene, outlineMat, flowDots, smooth, clamp01, HUES, M } from './lib.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { VALVES } from './valves.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- renderer ----------
const canvas = $('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setClearColor(0x000000, 0);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.autoClear = false;

// ---------- valves: one scene each ----------
const byId = {};
for (const def of VALVES) {
  const scene = makeScene();
  const inst = def.build();
  scene.add(inst.root);
  const dots = flowDots(HUES.blue, 110, 5);
  scene.add(dots.points);
  const last = def.steps.length - 1;
  byId[def.id] = { def, inst, scene, dots, last, pathKey: '' };
}

// ---------- state ----------
const state = {
  mode: 'assemble', valve: VALVES[0].id, s: 0, playing: !reduce, open: 0, fwd: true, opPlay: false,
  body: 'glass', labels: true,
  cmp: VALVES.slice(0, 4).map((v) => v.id), cmpOpen: 0.6, cmpPlay: false,
};

// ---------- posing ----------
const tmpV = new THREE.Vector3();
function poseAssembly(v, s) {
  for (const p of v.inst.parts) {
    const k = p.keys;
    p.obj.visible = s >= k[0][0];
    let off = k[k.length - 1][1], spin = k[k.length - 1][2] || 0, ry = k[k.length - 1][3] || 0;
    for (let i = 0; i < k.length - 1; i++) {
      if (s < k[i + 1][0]) {
        const u = smooth(k[i][0], k[i + 1][0], s);
        off = k[i][1].map((a, j) => a + (k[i + 1][1][j] - a) * u);
        spin = (k[i][2] || 0) + ((k[i + 1][2] || 0) - (k[i][2] || 0)) * u;
        ry = (k[i][3] || 0) + ((k[i + 1][3] || 0) - (k[i][3] || 0)) * u;
        break;
      }
    }
    p.obj.position.set(off[0], off[1], off[2]);
    p.obj.rotation.y = -spin * Math.PI * 2 + ry * Math.PI / 180;
  }
}
function poseFlow(v, open, fwd, dt, show) {
  const f = v.inst.flow(open, fwd);
  const key = f.paths.length ? f.paths.map((p) => p.map((q) => q.toArray().map((n) => n.toFixed(2)).join(',')).join(';')).join('|') : '';
  if (key !== v.pathKey) { v.dots.setPaths(f.paths); v.pathKey = key; }
  const on = show && f.rate > 0.01 && f.paths.length;
  v.dots.points.visible = !!on;
  if (on) v.dots.advance((fwd ? 1 : -1) * dt * 0.25 * (0.35 + 0.65 * f.rate));
}

// ---------- views ----------
const FOV = 30;
function makeView(el, def, common) {
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 200);
  const controls = new OrbitControls(camera, el);
  controls.enableDamping = true; controls.dampingFactor = 0.08; controls.enablePan = false;
  const view = { el, camera, controls };
  view.fit = (d) => {
    const vw = common || d.view;
    const dir = new THREE.Vector3(...(vw.dir || [0.95, 0.5, 1.6])).normalize();
    controls.target.set(...vw.target);
    camera.position.copy(controls.target).addScaledVector(dir, vw.dist);
    controls.minDistance = vw.dist * 0.35; controls.maxDistance = vw.dist * 2.5;
    controls.update();
  };
  view.fit(def);
  return view;
}
const mainView = makeView($('stage'), byId[state.valve].def);
const COMMON = { target: [0, 2.6, 0], dist: 17.5 };     // same scale in every compare panel
const panels = {};

// ---------- DOM: assemble mode ----------
function buildValveList() {
  $('valveList').innerHTML = VALVES.map((v) => `<button class="vbtn" data-v="${v.id}" type="button"><b>${esc(v.name)}</b><span>${esc(v.kind)}</span></button>`).join('');
  $('valveList').querySelectorAll('.vbtn').forEach((b) => b.addEventListener('click', () => setValve(b.dataset.v)));
}
function buildSteps() {
  const v = byId[state.valve];
  $('steps').innerHTML = v.def.steps.map((s, k) => `<li data-k="${k}"><i>${String(k + 1).padStart(2, '0')}</i>${esc(s.n)}</li>`).join('');
  $('steps').querySelectorAll('li').forEach((li) => li.addEventListener('click', () => { setStep(+li.dataset.k + 0.95); setPlaying(false); }));
  $('tl').max = String(v.last * 100);
  $('ticks').innerHTML = v.def.steps.map((_, k) => `<i style="left:${(k / v.last) * 100}%"></i>`).join('');
  const f = v.def.facts;
  $('facts').innerHTML = [['Type', v.def.kind], ['Face-to-face', `${f.ftf} (NPS 4 Class 150)`], ['Operation', f.motion], ['Travel', f.travel], ['Flow', f.flow], ['Throttling', f.throttle], ['Weight', f.weight], ...(f.lt ? [['L&T data', f.lt]] : [])]
    .map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('');
  $('vName').textContent = v.def.name; $('vBlurb').textContent = v.def.blurb;
  document.querySelectorAll('.vbtn').forEach((b) => b.classList.toggle('on', b.dataset.v === state.valve));
  buildLabels();
}
let labelEls = [];
function buildLabels() {
  const v = byId[state.valve];
  $('labels').innerHTML = '';
  labelEls = v.inst.labels.map((l, k) => {
    const d = document.createElement('div'); d.className = 'lab'; d.innerHTML = `<span class="bn">${k + 1}</span><span class="nm">${esc(l.name)}</span>`;
    $('labels').appendChild(d);
    return { l, d };
  });
  $('leaders').innerHTML = labelEls.map(() => '<polyline fill="none" stroke="rgba(22,27,38,.6)" stroke-width="1"/><circle r="2.4" fill="#161b26"/>').join('');
}
function placeLabels() {
  const r = $('stage').getBoundingClientRect(), W = r.width, H = r.height;
  const lines = $('leaders').querySelectorAll('polyline'), dots = $('leaders').querySelectorAll('circle');
  const v = byId[state.valve], stepNow = Math.floor(state.s);
  const shown = [];
  labelEls.forEach(({ l, d }, k) => {
    const startStep = Math.floor(v.inst.parts.find((q) => q.obj === l.obj)?.keys[0][0] ?? 0);
    const vis = state.labels && l.obj.visible && l.obj.parent && (!l.hidden || stepNow === startStep);
    if (!vis) return;
    const base = l.obj.userData.inner || l.obj;
    base.localToWorld(l.local ? tmpV.copy(l.local) : tmpV.set(...l.p)); tmpV.project(mainView.camera);
    if (tmpV.z > 1) return;
    shown.push({ k, d, ax: (tmpV.x * 0.5 + 0.5) * W, ay: (-tmpV.y * 0.5 + 0.5) * H, hot: v.inst.parts.find((p) => p.obj === l.obj)?.keys[0][0] >= stepNow && v.inst.parts.find((p) => p.obj === l.obj)?.keys[0][0] < stepNow + 1 });
  });
  shown.sort((a, b) => a.ax - b.ax);
  const half = Math.ceil(shown.length / 2), gap = W < 600 ? 22 : 26;
  [shown.slice(0, half), shown.slice(half)].forEach((list, side) => {
    list.sort((a, b) => a.ay - b.ay);
    let y = -1e9;
    list.forEach((c) => { c.ly = Math.max(c.ay, y + gap, 16); y = c.ly; });
    const over = y - (H - 16); if (over > 0) list.forEach((c) => { c.ly -= over; });
    for (let i = list.length - 2; i >= 0; i--) list[i].ly = Math.min(list[i].ly, list[i + 1].ly - gap);
    list.forEach((c) => {
      const left = side === 0, w = c.d.offsetWidth;
      const colX = left ? Math.max(8 + w, Math.min(...list.map((q) => q.ax)) - 60) : Math.min(W - 8 - w, Math.max(...list.map((q) => q.ax)) + 60);
      c.d.classList.toggle('left', left); c.d.classList.toggle('hot', !!c.hot);
      c.d.style.transform = `translate(${(left ? colX - w : colX).toFixed(1)}px, ${(c.ly - 10).toFixed(1)}px)`;
      const el = left ? colX + 8 : colX - 8;
      lines[c.k].setAttribute('points', `${c.ax.toFixed(1)},${c.ay.toFixed(1)} ${el.toFixed(1)},${c.ly.toFixed(1)} ${colX.toFixed(1)},${c.ly.toFixed(1)}`);
      dots[c.k].setAttribute('cx', c.ax.toFixed(1)); dots[c.k].setAttribute('cy', c.ay.toFixed(1));
      c.d.style.opacity = 1; lines[c.k].style.opacity = 1; dots[c.k].style.opacity = 1;
    });
  });
  // hide only labels not placed this frame (zeroing all first restarted the fade every frame)
  const placed = new Set(shown.map((c) => c.k));
  labelEls.forEach(({ d }, k) => { if (!placed.has(k)) { d.style.opacity = 0; lines[k].style.opacity = 0; dots[k].style.opacity = 0; } });
}
function updateStepPanel() {
  const v = byId[state.valve], k = Math.max(0, Math.min(v.last, Math.floor(state.s + 1e-6)));
  const st = v.def.steps[k];
  $('stepNum').textContent = String(k + 1).padStart(2, '0');
  $('stepName').textContent = st.n; $('stepText').textContent = st.t;
  $('steps').querySelectorAll('li').forEach((li) => li.classList.toggle('on', +li.dataset.k === k));
  $('tl').value = String(Math.round(state.s * 100));
  const done = state.s >= v.last - 1e-6;
  $('operate').classList.toggle('off', !done);
  $('opRead').textContent = done ? v.inst.readout(state.open, state.fwd) : 'Finish the assembly to operate it.';
  $('openRange').value = String(Math.round(state.open * 100));
  $('openVal').textContent = `${Math.round(state.open * 100)} %`;
}

// ---------- label anchors ----------
// Each label's leader should end on a visible point of its own part. From the starting view of the
// assembled valve, take the part's vertices nearest the hand-placed hint and keep the first one the
// camera can actually see (nothing solid in front of it); store it in the part's own frame so the
// leader follows the part through assembly and operation.
const isOwn = (o, root) => { while (o) { if (o === root) return true; o = o.parent; } return false; };
function autoAnchors(v) {
  if (v.anchored) return;
  const r = $('stage').getBoundingClientRect(), cam = mainView.camera;
  if (r.width < 2 || r.height < 2) return;
  cam.aspect = r.width / r.height; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  poseAssembly(v, v.last); v.inst.operate(0, true); v.scene.updateMatrixWorld(true);
  const solid = [];
  v.scene.traverse((o) => { if (o.isMesh && o.material !== M.glass && o.material !== outlineMat) solid.push(o); });
  const rc = new THREE.Raycaster(), dir = new THREE.Vector3();
  for (const l of v.inst.labels) {
    const base = l.obj.userData.inner || l.obj, hint = base.localToWorld(new THREE.Vector3(...l.p));
    const cands = [];
    l.obj.traverse((o) => {
      if (!o.isMesh || o.material === outlineMat) return;
      const pos = o.geometry.attributes.position, step = Math.max(1, Math.floor(pos.count / 160));
      for (let i = 0; i < pos.count; i += step) cands.push(new THREE.Vector3().fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld));
    });
    cands.sort((a, b) => a.distanceToSquared(hint) - b.distanceToSquared(hint));
    let best = null;
    for (const c of cands) {
      const d = c.distanceTo(cam.position);
      rc.set(cam.position, dir.copy(c).sub(cam.position).normalize()); rc.far = d + 0.05;
      const hit = rc.intersectObjects(solid, false)[0];
      if (!hit || (hit.distance >= d - 0.03 && isOwn(hit.object, l.obj))) { best = c; break; }
    }
    l.local = base.worldToLocal((best || hint).clone());
    l.hidden = !best;     // buried once assembled (packing, clamped gaskets): label only while it goes in
  }
  v.anchored = true;
}

// ---------- DOM: compare mode ----------
function buildCompare() {
  $('chips').innerHTML = VALVES.map((v) => `<button class="chip${state.cmp.includes(v.id) ? ' on' : ''}" data-v="${v.id}" type="button" aria-pressed="${state.cmp.includes(v.id)}">${esc(v.name)}</button>`).join('');
  $('chips').querySelectorAll('.chip').forEach((b) => b.addEventListener('click', () => {
    const id = b.dataset.v;
    state.cmp = state.cmp.includes(id) ? state.cmp.filter((x) => x !== id) : [...state.cmp, id];
    if (!state.cmp.length) state.cmp = [id];
    buildCompare();
  }));
  const ids = VALVES.map((v) => v.id).filter((id) => state.cmp.includes(id));
  $('grid').style.setProperty('--n', ids.length);
  $('grid').innerHTML = ids.map((id) => `<section class="panel" data-v="${id}"><header><b>${esc(byId[id].def.name)}</b><span>${esc(byId[id].def.facts.motion.split(',')[0])}</span></header><div class="pview"></div><p class="pread"></p></section>`).join('');
  for (const k of Object.keys(panels)) { panels[k].controls.dispose(); delete panels[k]; }
  $('grid').querySelectorAll('.panel').forEach((el) => { const id = el.dataset.v; panels[id] = makeView(el.querySelector('.pview'), byId[id].def, COMMON); panels[id].read = el.querySelector('.pread'); });
  const rows = [['Face-to-face, NPS 4 Cl 150', 'ftf'], ['Operation', 'motion'], ['Operator travel', 'travel'], ['Flow direction', 'flow'], ['Throttling', 'throttle'], ['Pressure drop, open', 'dp'], ['Shut-off', 'shutoff'], ['Weight, flanged', 'weight'], ['Typical use', 'use']];
  $('cmpTable').innerHTML = `<thead><tr><th>Typical</th>${ids.map((id) => `<th>${esc(byId[id].def.name)}</th>`).join('')}</tr></thead><tbody>${rows.map(([lab, key]) => `<tr><th>${esc(lab)}</th>${ids.map((id) => `<td>${esc(byId[id].def.facts[key])}</td>`).join('')}</tr>`).join('')}</tbody>`;
}

// ---------- actions ----------
function setHash(h) { try { history.replaceState(null, '', h); } catch (e) { /* the viewer may refuse; the page works without it */ } }
function setMode(m) {
  state.mode = m;
  document.body.dataset.mode = m;
  document.querySelectorAll('.tab').forEach((t) => t.classList.toggle('on', t.dataset.mode === m));
  if (m === 'compare') buildCompare();
  else autoAnchors(byId[state.valve]);
  setHash(m === 'compare' ? '#compare' : `#${state.valve}`);
}
function setValve(id) {
  if (!byId[id]) return;
  state.valve = id; state.s = 0; state.open = 0; state.fwd = true; setPlaying(!reduce);
  mainView.fit(byId[id].def);
  autoAnchors(byId[id]);
  buildSteps(); updateFlowButtons();
  if (state.mode === 'assemble') setHash(`#${id}`);
}
function setStep(s) { state.s = Math.max(0, Math.min(byId[state.valve].last, s)); }
function setPlaying(p) { state.playing = p; $('play').classList.toggle('paused', !p); $('play').setAttribute('aria-label', p ? 'Pause' : 'Play'); }
function setOpen(o) { state.open = clamp01(o); }
function setFlow(fwd) { state.fwd = fwd; updateFlowButtons(); }
function updateFlowButtons() {
  document.querySelectorAll('[data-flow]').forEach((b) => { const on = (b.dataset.flow === 'fwd') === state.fwd; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
}

// ---------- wiring ----------
buildValveList(); buildSteps();
document.querySelectorAll('.tab').forEach((t) => t.addEventListener('click', () => setMode(t.dataset.mode)));
$('play').addEventListener('click', () => {
  const v = byId[state.valve];
  if (state.s >= v.last - 1e-6) { state.opPlay = !state.opPlay; setPlaying(state.opPlay); return; }
  setPlaying(!state.playing);
});
const stepIdx = () => Math.max(0, Math.floor(state.s + 1e-6));
$('prev').addEventListener('click', () => { setPlaying(false); setStep(Math.max(0, stepIdx() - 0.05)); });
$('next').addEventListener('click', () => { setPlaying(false); const k = stepIdx(), last = byId[state.valve].last; setStep(k + 1 >= last ? last : k + 1.95); });
$('tl').addEventListener('input', () => { setPlaying(false); setStep(+$('tl').value / 100); });
$('openRange').addEventListener('input', () => { state.opPlay = false; setOpen(+$('openRange').value / 100); });
document.querySelectorAll('[data-flow]').forEach((b) => b.addEventListener('click', () => setFlow(b.dataset.flow === 'fwd')));
$('bodyTog').addEventListener('click', () => { state.body = state.body === 'glass' ? 'solid' : 'glass'; $('bodyTog').classList.toggle('on', state.body === 'glass'); $('bodyTog').setAttribute('aria-pressed', state.body === 'glass'); applyBody(); });
$('labTog').addEventListener('click', () => { state.labels = !state.labels; $('labTog').classList.toggle('on', state.labels); $('labTog').setAttribute('aria-pressed', state.labels); });
$('cmpOpen').addEventListener('input', () => { state.cmpPlay = false; $('cmpPlay').classList.remove('on'); state.cmpOpen = +$('cmpOpen').value / 100; });
$('cmpPlay').addEventListener('click', () => { state.cmpPlay = !state.cmpPlay; $('cmpPlay').classList.toggle('on', state.cmpPlay); $('cmpPlay').textContent = state.cmpPlay ? 'Stop cycle' : 'Cycle open / shut'; });
addEventListener('keydown', (e) => {
  if (state.mode !== 'assemble' || e.target.closest('input, button')) return;
  if (e.key === 'ArrowRight') $('next').click();
  if (e.key === 'ArrowLeft') $('prev').click();
  if (e.key === ' ') { e.preventDefault(); $('play').click(); }
});
// body: see-through glass housings, or nearly opaque
function applyBody() { M.glass.opacity = state.body === 'glass' ? 0.2 : 0.9; M.glass.depthWrite = state.body !== 'glass'; M.glass.needsUpdate = true; }

// ---------- loop ----------
let lastT = performance.now(), cmpT = 0;
function resize() { renderer.setSize(innerWidth, innerHeight, false); }
let anchorTimer = 0;
addEventListener('resize', () => { resize(); clearTimeout(anchorTimer); anchorTimer = setTimeout(() => { for (const v of Object.values(byId)) v.anchored = false; if (state.mode === 'assemble') autoAnchors(byId[state.valve]); }, 250); });
resize();
function renderView(view, v, s, open, fwd, dt) {
  const r = view.el.getBoundingClientRect();
  if (r.width < 2 || r.height < 2 || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) return;
  const x = r.left, y = innerHeight - r.bottom;
  renderer.setViewport(x, y, r.width, r.height); renderer.setScissor(x, y, r.width, r.height);
  view.camera.aspect = r.width / r.height; view.camera.updateProjectionMatrix();
  outlineMat.uniforms.uPx.value = (2 * Math.tan((FOV * Math.PI / 180) / 2) / r.height) * 1.4;
  view.controls.update();
  poseAssembly(v, s); v.inst.operate(open, fwd); poseFlow(v, open, fwd, dt, s >= v.last - 1e-6);
  renderer.render(v.scene, view.camera);
}
function frame(t) {
  const dt = Math.max(0, Math.min(0.05, (t - lastT) / 1000)); lastT = t;
  renderer.setScissorTest(false); renderer.clear(); renderer.setScissorTest(true);
  if (state.mode === 'assemble') {
    const v = byId[state.valve];
    if (state.playing && !state.opPlay) { state.s = Math.min(v.last, state.s + dt * 0.45); if (state.s >= v.last) { state.opPlay = !reduce; } }
    if (state.opPlay) { state.open = 0.5 - 0.5 * Math.cos((t / 1000) * 0.7); }
    renderView(mainView, v, state.s, state.s >= v.last - 1e-6 ? state.open : 0, state.fwd, dt);   // shut while it is being built
    placeLabels(); updateStepPanel();
  } else {
    if (state.cmpPlay) { cmpT += dt; state.cmpOpen = 0.5 - 0.5 * Math.cos(cmpT * 0.7); }
    $('cmpOpen').value = String(Math.round(state.cmpOpen * 100)); $('cmpVal').textContent = `${Math.round(state.cmpOpen * 100)} %`;
    for (const id of state.cmp) {
      const v = byId[id], view = panels[id]; if (!view) continue;
      renderView(view, v, v.last, state.cmpOpen, state.fwd, dt);
      view.read.textContent = v.inst.readout(state.cmpOpen, state.fwd);
    }
  }
  requestAnimationFrame(frame);
}
// ---------- start ----------
const h = location.hash.replace('#', '');
if (byId[h]) setValve(h);
setMode(h === 'compare' ? 'compare' : 'assemble');
// leader points need the final layout and camera: work them out once the page has settled and again when fonts arrive
const reanchor = () => { for (const v of Object.values(byId)) v.anchored = false; if (state.mode === 'assemble') autoAnchors(byId[state.valve]); };
requestAnimationFrame(() => requestAnimationFrame(reanchor));
if (document.fonts && document.fonts.ready) document.fonts.ready.then(reanchor);
updateFlowButtons();
setPlaying(state.playing);
requestAnimationFrame(frame);
// ---------- mouse and touch on the assemble stage ----------
// wheel / vertical swipe steps the build (5 clicks or 80 px a step, eased); Ctrl+wheel or pinch zooms;
// Shift+drag or two fingers move; sideways drag turns; double-click / double-tap recentres.
{
  const stageEl = $('stage'), ctl = mainView.controls;
  ctl.enablePan = true; ctl.screenSpacePanning = true;
  let to = null;
  const goTo = (d) => { setPlaying(false); state.opPlay = false; const last = byId[state.valve].last; to = Math.min(last, Math.max(0, (to ?? state.s) + d)); };
  stageEl.addEventListener('wheel', (e) => {
    if (state.mode !== 'assemble') return;
    if (e.ctrlKey || e.metaKey) { e.preventDefault(); return; }
    e.preventDefault(); e.stopPropagation();
    const dy = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaMode === 2 ? e.deltaY * 400 : e.deltaY;
    goTo(dy / 500);
  }, { capture: true, passive: false });
  let lastE = performance.now();
  (function ease(now) {
    const dt = Math.min(0.05, (now - lastE) / 1000); lastE = now;
    if (to !== null) {
      if (state.playing) to = null;
      else { state.s += (to - state.s) * Math.min(1, dt * 9); if (Math.abs(to - state.s) < 0.002) { state.s = to; to = null; } }
    }
    requestAnimationFrame(ease);
  })(lastE);
  const recentre = () => { const off = mainView.camera.position.clone().sub(ctl.target); ctl.target.set(...byId[state.valve].def.view.target); mainView.camera.position.copy(ctl.target).add(off); };
  stageEl.addEventListener('dblclick', recentre);
  const touches = new Set();
  let mode = null, lastY = 0, start = null, lastTap = 0;
  stageEl.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'touch') return;
    touches.add(e.pointerId);
    if (touches.size === 1) { mode = 'pending'; start = { x: e.clientX, y: e.clientY, t: performance.now() }; lastY = e.clientY; } else mode = 'multi';
  }, { capture: true });
  stageEl.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'touch' || !touches.has(e.pointerId) || touches.size !== 1 || !start) return;
    if (mode === 'pending') {
      const dx = e.clientX - start.x, dy = e.clientY - start.y;
      if (Math.hypot(dx, dy) < 8) { e.stopPropagation(); return; }
      mode = Math.abs(dy) > Math.abs(dx) ? 'build' : 'orbit'; lastY = e.clientY;
    }
    if (mode === 'build') { e.stopPropagation(); goTo((lastY - e.clientY) / 80); lastY = e.clientY; }
  }, { capture: true });
  const end = (e) => {
    if (e.pointerType !== 'touch') return;
    touches.delete(e.pointerId);
    if (e.type === 'pointerup' && mode === 'pending' && start && performance.now() - start.t < 250) {
      const now = performance.now();
      if (now - lastTap < 320) { recentre(); lastTap = 0; } else lastTap = now;
    }
    if (!touches.size) mode = null;
  };
  stageEl.addEventListener('pointerup', end, { capture: true });
  stageEl.addEventListener('pointercancel', end, { capture: true });
  const touchUI = matchMedia('(hover: none)').matches;
  const hint = document.createElement('div');
  hint.className = 'ctl-hint';
  hint.innerHTML = touchUI
    ? '<b>Swipe up/down</b> assemble · <b>Drag sideways</b> turn · <b>Pinch</b> zoom · <b>Two fingers</b> move · <b>Double-tap</b> recentre'
    : '<b>Scroll</b> assemble · <b>Shift+drag</b> move · <b>Ctrl+scroll</b> zoom · <b>Double-click</b> recentre';
  const css = document.createElement('style');
  css.textContent = '.ctl-hint{position:absolute;left:12px;top:8px;z-index:2;max-width:calc(100% - 24px);font:400 11px/1.4 "Geist Mono",monospace;color:#7b8494;pointer-events:none}.ctl-hint b{font-weight:500;color:#4a5263}';
  document.head.appendChild(css);
  stageEl.appendChild(hint);
}
window.__app = { state, mainView, outlineMat, setMode, setValve, setStep, setOpen, setFlow, setPlaying, setCompare: (ids) => { state.cmp = ids.filter((i) => byId[i]); if (state.mode === 'compare') buildCompare(); }, byId };
