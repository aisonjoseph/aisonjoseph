/* Labels you can touch: hovering one lights its part up in the model, clicking opens that part alone, turning slowly.
   A model may list a label's parts itself (callout.parts); otherwise the part is the solid whose surface is nearest the label's point. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { studioEnvironment, setupRenderer, surface } from './materials.js';

export function createInspector({ kit }) {
  const { camera, controls } = kit;                               // kit.scene is read each time: the valve page swaps it
  const HOT = new THREE.Color('#ff8a1f'), saved = new Map(), hotMats = new Map();
  const solid = (o) => o.isMesh && !o.userData.cap && !o.userData.floor && o.material.isMeshStandardMaterial;
  const seen = (o) => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; };

  const tri = new THREE.Triangle(), near = new THREE.Vector3(), local = new THREE.Vector3(), inv = new THREE.Matrix4(), world = new THREE.Vector3(), size = new THREE.Vector3(), bb = new THREE.Box3();
  function nearest(point) {
    let best = null; const found = [];
    kit.scene.updateMatrixWorld(true);
    kit.scene.traverse((o) => {
      if (!solid(o) || !seen(o) || (o.material.transparent && o.material.opacity < 0.05)) return;
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      bb.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
      found.push({ o, d0: bb.distanceToPoint(point), vol: bb.getSize(size).length() });
    });
    found.sort((a, b) => a.d0 - b.d0);
    for (const f of found) {
      if (best && f.d0 > best.d + 1e-3) break;
      const { o } = f, pos = o.geometry.attributes.position, idx = o.geometry.index, n = (idx ? idx.count : pos.count);
      local.copy(point).applyMatrix4(inv.copy(o.matrixWorld).invert());
      let d = Infinity;
      for (let k = 0; k + 2 < n; k += 3) {
        const [a, b, c] = idx ? [idx.getX(k), idx.getX(k + 1), idx.getX(k + 2)] : [k, k + 1, k + 2];
        tri.a.fromBufferAttribute(pos, a); tri.b.fromBufferAttribute(pos, b); tri.c.fromBufferAttribute(pos, c);
        tri.closestPointToPoint(local, near);
        const e = near.distanceToSquared(local); if (e < d) d = e;
      }
      world.copy(local).applyMatrix4(o.matrixWorld);
      d = Math.sqrt(d) * o.matrixWorld.getMaxScaleOnAxis() * (o.material.transparent ? 1.02 : 1);
      if (!best || d < best.d - f.vol * 0.002 || (Math.abs(d - best.d) <= f.vol * 0.002 && f.vol < best.vol)) best = { ...f, d };
    }
    return best ? [best.o.parent?.isGroup && best.o.parent.children.filter(solid).length === 1 ? best.o.parent : best.o] : [];
  }
  const p = new THREE.Vector3();
  const partsOf = (c, state) => (c.parts?.length ? c.parts : (c.at(p, state), nearest(p)));

  /* ---------- glow ---------- */
  let hotLabel = null;
  function hot(c, state) {
    saved.forEach((m, o) => { o.material = m; }); saved.clear();
    if (hotLabel) { hotLabel.el.classList.remove('hot'); hotLabel.line.classList.remove('hot'); }
    hotLabel = c; if (!c) return;
    c.el.classList.add('hot'); c.line.classList.add('hot');
    if (!c.close) partsOf(c, state).forEach((g) => g?.traverse((o) => {
      if (!solid(o)) return;
      let h = hotMats.get(o.material);
      if (!h) { h = o.material.clone(); h.color.lerp(HOT, 0.75); h.emissive.copy(HOT); h.emissiveIntensity = 0.35; h.metalness = 0.1; if (h.transparent) h.opacity = Math.max(0.45, h.opacity); hotMats.set(o.material, h); }
      h.clippingPlanes = o.material.clippingPlanes;
      saved.set(o, o.material); o.material = h;
    }));
  }

  /* ---------- the part on its own ---------- */
  let view = null;
  const api = { open: false, hot, show, close, frame, partsOf };
  function make() {
    const box = document.createElement('dialog'); box.id = 'part';
    box.innerHTML = '<button class="x" type="button" aria-label="Close">×</button><h2></h2><canvas></canvas>';
    document.body.append(box);
    const canvas = box.querySelector('canvas'), r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    setupRenderer(r); r.localClippingEnabled = false;
    const s = new THREE.Scene(); s.environment = studioEnvironment(r, '#888'); s.environmentIntensity = 0.9;
    const cam = new THREE.PerspectiveCamera(30, 1, 0.01, 200), sun = new THREE.DirectionalLight(0xfff6ea, 1.8); sun.position.set(2, 4, 3); cam.add(sun); s.add(cam);
    const oc = new OrbitControls(cam, canvas); oc.enableDamping = true; oc.enablePan = false; oc.autoRotateSpeed = 2;
    const group = new THREE.Group(); s.add(group);
    box.addEventListener('click', (e) => { if (e.target === box || e.target.closest('.x')) box.close(); });
    box.addEventListener('close', () => { api.open = false; });
    oc.addEventListener('start', () => { oc.autoRotate = false; });
    return { box, canvas, r, s, cam, oc, group, shell: surface('#c3ccd8', { side: THREE.DoubleSide }) };
  }
  function show(c, state) {
    hot(null);
    const parts = partsOf(c, state); if (!parts.length) return;
    view ||= make();
    const { box, group, cam, oc, shell } = view;
    group.clear(); group.position.set(0, 0, 0); group.updateMatrixWorld(true); kit.scene.updateMatrixWorld(true);
    parts.forEach((g) => g?.traverse((o) => {
      if (!solid(o)) return;
      let m = o.material;
      if (m.transparent) m = shell;                                // housings are glass in the model; show them solid here
      else if (m.clippingPlanes) { m = m.clone(); m.clippingPlanes = null; }
      const k = new THREE.Mesh(o.geometry, m); k.matrixAutoUpdate = false; k.matrix.copy(o.matrixWorld); group.add(k);
    }));
    if (!group.children.length) return;
    group.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(group), rad = Math.max(0.02, b.getSize(size).length() / 2);
    group.position.copy(b.getCenter(p)).negate();
    box.querySelector('h2').textContent = c.name;
    box.showModal(); api.open = true; fit();
    const dist = rad / Math.sin(cam.fov * Math.PI / 360) * Math.max(0.95, 0.95 / cam.aspect);
    cam.position.copy(camera.position).sub(controls.target).normalize().multiplyScalar(dist);
    cam.near = dist / 100; cam.far = dist * 10; cam.updateProjectionMatrix();
    oc.target.set(0, 0, 0); oc.minDistance = dist * 0.25; oc.maxDistance = dist * 3;
    oc.autoRotate = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  function fit() {
    const { canvas, r, cam } = view, w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
  }
  function close() { view?.box.close(); }
  function frame() {
    if (!api.open) return;
    if (Math.abs(view.canvas.width - Math.round(view.canvas.clientWidth * view.r.getPixelRatio())) > 2) fit();
    view.oc.update(); view.r.render(view.s, view.cam);
  }
  return api;
}
