/* =========================================================================
   Shared parts for the TEMA type pages (AEU, AKT, AXL). Same drawing rules as
   the AES page: x is the exchanger axis, 1 unit is roughly 0.5 m, the root is
   drawn shorter along x (K) so the build fits the sheet.
   Proportions are illustrative.
   ========================================================================= */
import { HUES, smooth } from '../kit.js';
import { threadedPart } from '../threads.js';
export { HUES, smooth };

export const K = 0.8;
export const RS = 0.6, RO = 0.63, RF = 0.8;          // shell bore, shell OD, flange OD

/** schedule helpers shared by the three pages */
export function schedule(S) {
  const stepOf = (phi) => { let k = 0; for (let j = 0; j < S.length; j++) if (phi >= S[j].a) k = j; return k; };
  const partsIn = (phi) => S.reduce((n, s) => n + (s.parts || 0) * smooth(s.a, s.b, phi), 0);
  const total = S.reduce((n, s) => n + (s.parts || 0), 0);
  return { stepOf, partsIn, total };
}

/** triangular tube layout inside rmax, with a clear lane |y| < lane for the pass partition */
export function tubeLayout(rmax, lane = 0.05, pitch = 0.105, yc = 0) {
  const rows = [];
  for (let j = 7; j >= -7; j--) {
    const y = j * pitch * 0.866;
    if (Math.abs(y) < lane) continue;
    const pts = [];
    for (let i = -8; i <= 8; i++) { const z = i * pitch + (j & 1 ? pitch / 2 : 0); if (Math.hypot(y, z) < rmax) pts.push([y + yc, z]); }
    if (pts.length) rows.push({ j, y: y + yc, pts });
  }
  return rows;
}

export function makeLib(kit, root) {
  const { THREE, part, ghost, M, xCyl, toon } = kit;
  const glassBits = [];
  const at = (geo, x) => geo.translate(x, 0, 0);
  const cylX = (r, x0, x1, seg = 48, open = false) => at(xCyl(r, x1 - x0, seg, open), (x0 + x1) / 2);
  const cylY = (r, y0, y1, seg = 32) => new THREE.CylinderGeometry(r, r, y1 - y0, seg).translate(0, (y0 + y1) / 2, 0);
  const box = (sx, sy, sz, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(sx, sy, sz).translate(x, y, z);
  function extrudeX(shape, x0, x1, seg = 48) {       // shape in (u, v) = (-z, y); depth becomes +x
    const g = new THREE.ExtrudeGeometry(shape, { depth: x1 - x0, bevelEnabled: false, curveSegments: seg });
    g.rotateY(Math.PI / 2);
    return at(g, x0);
  }
  function annulus(rIn, rOut, x0, x1, holes = [], seg = 64) {
    const s = new THREE.Shape(); s.absarc(0, 0, rOut, 0, Math.PI * 2, false);
    if (rIn) { const h = new THREE.Path(); h.absarc(0, 0, rIn, 0, Math.PI * 2, true); s.holes.push(h); }
    for (const [y, z, r] of holes) { const h = new THREE.Path(); h.absarc(-z, y, r, 0, Math.PI * 2, true); s.holes.push(h); }
    return extrudeX(s, x0, x1, seg);
  }
  /** disc segment below the chord y = cut (top: remove above) or above y = -cut */
  function segment(r, cut, top, x0, x1, yc = 0) {
    const s = new THREE.Shape(), a = Math.asin(Math.max(-0.99, Math.min(0.99, cut / r)));
    if (top) { s.moveTo(r * Math.cos(a), cut); s.absarc(0, 0, r, a, Math.PI - a, true); }
    else { s.moveTo(r * Math.cos(a), -cut); s.absarc(0, 0, r, -a, Math.PI + a, false); }
    s.closePath();
    return extrudeX(s, x0, x1, 48).translate(0, yc, 0);
  }
  /** dished end bulging towards +x (dir = 1) or -x (dir = -1) */
  function dish(r, depth, x0, dir = 1, yc = 0) {
    const g = new THREE.SphereGeometry(r, 48, 12, 0, Math.PI * 2, 0, Math.PI / 2);
    g.rotateZ(-Math.PI / 2 * dir); g.scale(depth / r, 1, 1);
    return at(g, x0).translate(0, yc, 0);
  }
  function merge(geos) {
    const pos = [], nor = [];
    for (const g0 of geos) {
      const g = g0.index ? g0.toNonIndexed() : g0;
      const p = g.attributes.position.array, n = g.attributes.normal.array;
      for (let k = 0; k < p.length; k++) { pos.push(p[k]); nor.push(n[k]); }
    }
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    return out;
  }
  const ringPts = (n, r, phase = 0.5) => Array.from({ length: n }, (_, k) => { const a = (k + phase) / n * Math.PI * 2; return [r * Math.cos(a), r * Math.sin(a)]; });
  const boltRing = (n, r, x0, x1, rb = 0.022, yc = 0) => threadedPart(kit, ringPts(n, r).map(([y, z]) => ({ a: [x0, y + yc, z], b: [x1, y + yc, z], r: rb })), M.dark);
  function glass(geo, parent, th = 30) {
    const m = new THREE.Mesh(geo, M.glass); m.renderOrder = 2;
    const g = ghost(geo, th); parent.add(m, g); glassBits.push(m, g); return m;
  }
  /** a flanged nozzle on top (up) or bottom, from the shell surface yBase outwards to yTip */
  function nozzle(x, up, yBase, yTip, parent, r = 0.11) {
    const sg = up ? 1 : -1, y0 = Math.min(yBase, yTip), y1 = Math.max(yBase, yTip);
    parent.add(part(cylY(r, y0, y1, 28).scale(1 / K, 1, 1).translate(x, 0, 0), M.steel));
    parent.add(part(cylY(r + 0.08, yTip - (sg > 0 ? 0.05 : 0), yTip + (sg > 0 ? 0 : 0.05), 32).scale(1 / K, 1, 1).translate(x, 0, 0), M.steel));
  }
  function saddle(x, R, cy, yb, parent, w = 0.55) {
    const s = new THREE.Shape(), yc = cy - Math.sqrt(R * R - w * w);
    s.moveTo(-w, yb); s.lineTo(w, yb); s.lineTo(w, yc);
    s.absarc(0, cy, R, Math.atan2(yc - cy, w), Math.atan2(yc - cy, -w), true);
    s.closePath();
    parent.add(part(extrudeX(s, x - 0.07, x + 0.07, 32), M.dark));
    parent.add(part(box(0.34, 0.04, 2 * w + 0.16, x, yb - 0.02, 0), M.dark));
  }
  /** straight tubes for a list of rows, merged per group */
  const straightTubes = (pts, x0, x1, r = 0.026) => part(merge(pts.map(([y, z]) => cylX(r, x0, x1, 10).translate(0, y, z))), M.copper, { edges: false });
  function uTube(a, z, x0, xb, r = 0.025) {
    const path = new THREE.CurvePath();
    path.add(new THREE.LineCurve3(new THREE.Vector3(x0, a, z), new THREE.Vector3(xb, a, z)));
    const arc = []; for (let k = 0; k <= 16; k++) { const t = k / 16 * Math.PI; arc.push(new THREE.Vector3(xb + a * Math.sin(t), a * Math.cos(t), z)); }
    path.add(new THREE.CatmullRomCurve3(arc));
    path.add(new THREE.LineCurve3(new THREE.Vector3(xb, -a, z), new THREE.Vector3(x0, -a, z)));
    return new THREE.TubeGeometry(path, 48, r, 6, false);
  }
  /**
   * A-type channel for a tubesheet face at x = 0, extending to -x. Returns
   * { channel, cover, bolts, coverBolts }. Mirror it (scale.x = -1) for an L rear head.
   */
  function channelA({ partition = true, nozzles = true, len = 1.0 } = {}) {
    const ch = new THREE.Group(), x1 = -0.18, x2 = -0.18 - len;
    ch.add(part(annulus(RS, RF - 0.03, -0.072, -0.06), M.rubber, { edges: false }));          // gasket
    ch.add(part(annulus(RO - 0.01, RF, x1, -0.072), M.steel));
    ch.add(part(annulus(RO - 0.01, RF, x2 - 0.12, x2), M.steel));
    glass(cylX(RO, x2, x1, 64, true), ch);
    if (partition) ch.add(part(box(len + 0.22, 0.025, 2 * RS, (x1 + x2) / 2 + 0.06, 0, 0), M.valve));
    if (nozzles) { nozzle((x1 + x2) / 2, false, -RO + 0.02, -1.02, ch); nozzle((x1 + x2) / 2, true, RO - 0.02, 1.02, ch); }
    const cover = new THREE.Group();
    cover.add(part(annulus(0.5, RF - 0.03, x2 - 0.132, x2 - 0.12), M.rubber, { edges: false }));
    cover.add(part(cylX(RF, x2 - 0.24, x2 - 0.132, 64), M.steel));
    const bolts = boltRing(16, 0.725, -0.25, 0.25);
    const coverBolts = boltRing(16, 0.725, x2 - 0.32, x2 + 0.06);
    return { ch, cover, bolts, coverBolts, front: x2 - 0.24 };
  }
  return { THREE, part, ghost, M, toon, at, cylX, cylY, box, extrudeX, annulus, segment, dish, merge, ringPts, boltRing, glass, glassBits, nozzle, saddle, straightTubes, uTube, channelA };
}

/** callout gating: show the leader only once the part is on stage */
export function gates(kit, state) {
  const tmp = new kit.THREE.Vector3();
  const hide = (v) => { kit.camera.getWorldDirection(tmp); return v.copy(kit.camera.position).addScaledVector(tmp, -1); };
  const when = (a, f, b = 1e9) => (v) => (state.phi[0] >= a + 4 && state.phi[0] < b ? f(v) : hide(v));
  return { when, hide };
}
