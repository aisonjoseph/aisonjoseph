/* =========================================================================
   Shared drawing library for the valve pages: the Inkworks look (toon parts,
   ink edges, constant-pixel outlines, glass housings) without the single-scene
   sheet, so one renderer can draw several scenes into several viewports.
   Units: 1 = 100 mm. x is the pipe axis, y is up (stem), z is towards the viewer.
   ========================================================================= */
import * as THREE from 'three';
import { threadedPart } from './threads.js';
export { THREE };

export const INK = '#161b26';
export const HUES = { blue: '#2f7de1', ochre: '#d98e04', red: '#e5482f', grey: '#7b8494' };
export const D2R = Math.PI / 180;
export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };

// ---------- materials ----------
const ramp = new THREE.DataTexture(new Uint8Array([150, 150, 150, 255, 205, 205, 205, 255, 255, 255, 255, 255]), 3, 1);
ramp.minFilter = ramp.magFilter = THREE.NearestFilter; ramp.needsUpdate = true;
export const toon = (hex, extra = {}) => new THREE.MeshToonMaterial({ color: hex, gradientMap: ramp, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1, ...extra });
export const M = {
  steel: toon('#c3ccd8'), alloy: toon('#eef1f5'), dark: toon('#a4afbe'), valve: toon('#dde3ec'),
  ceramic: toon('#ffffff'), rubber: toon('#8f98a7'), copper: toon('#d39a63'),
  glass: toon('#8dbcf2', { transparent: true, opacity: 0.2, depthWrite: false, polygonOffset: false, side: THREE.DoubleSide }),
};
export const lineMat = new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.85 });
export const ghostLine = new THREE.LineDashedMaterial({ color: INK, transparent: true, opacity: 0.4, dashSize: 0.07, gapSize: 0.05 });
export const outlineMat = new THREE.ShaderMaterial({
  uniforms: { uColor: { value: new THREE.Color(INK) }, uPx: { value: 0.002 } },
  vertexShader: `uniform float uPx; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vec3 n = normalize(normalMatrix*normal); mv.xyz += n*uPx*max(-mv.z,0.1); gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `uniform vec3 uColor; void main(){ gl_FragColor = vec4(uColor,1.0); }`,
  side: THREE.BackSide,
});

export function makeScene() {
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a96aa, 1.5));
  const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.position.set(4, 8, 6); scene.add(sun);
  return scene;
}

// ---------- parts ----------
export function part(geo, mat, { edges = 30, outline = true } = {}) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(geo, mat));
  if (edges) g.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, edges), lineMat));
  if (outline) g.add(new THREE.Mesh(geo, outlineMat));
  return g;
}
/** see-through housing: glass fill + dashed ink edges */
export function glass(geo, threshold = 25) {
  const g = new THREE.Group();
  const m = new THREE.Mesh(geo, M.glass); m.renderOrder = 2; g.add(m);
  const l = new THREE.LineSegments(new THREE.EdgesGeometry(geo, threshold), ghostLine); l.computeLineDistances(); g.add(l);
  g.userData.glass = m;
  return g;
}
export const group = (...kids) => { const g = new THREE.Group(); kids.forEach((k) => k && g.add(k)); return g; };

// ---------- geometry ----------
const flat = (g) => { const n = g.toNonIndexed(); n.computeVertexNormals(); return n; };
/** revolve a closed (r, y) profile about the y axis */
export const revY = (profile, seg = 64) => flat(new THREE.LatheGeometry([...profile, profile[0]].map(([r, y]) => new THREE.Vector2(r, y)), seg));
/** revolve a closed (r, x) profile about the x axis */
export const revX = (profile, seg = 64) => { const g = new THREE.LatheGeometry([...profile, profile[0]].map(([r, x]) => new THREE.Vector2(r, x)), seg); g.rotateZ(-Math.PI / 2); return flat(g); };
/** open (single-surface) revolution, for glass shells */
export const shellY = (profile, seg = 64) => new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), seg);
export const shellX = (profile, seg = 64) => { const g = new THREE.LatheGeometry(profile.map(([r, x]) => new THREE.Vector2(r, x)), seg); g.rotateZ(-Math.PI / 2); return g; };
export const cylX = (r, x0, x1, seg = 32) => new THREE.CylinderGeometry(r, r, x1 - x0, seg).rotateZ(Math.PI / 2).translate((x0 + x1) / 2, 0, 0);
export const cylY = (r, y0, y1, seg = 32) => new THREE.CylinderGeometry(r, r, y1 - y0, seg).translate(0, (y0 + y1) / 2, 0);
export const coneY = (r0, r1, y0, y1, seg = 32) => new THREE.CylinderGeometry(r1, r0, y1 - y0, seg).translate(0, (y0 + y1) / 2, 0);
export const tubeX = (ri, ro, x0, x1, seg = 48) => revX([[ri, x0], [ro, x0], [ro, x1], [ri, x1]], seg);
export const tubeY = (ri, ro, y0, y1, seg = 48) => revY([[ri, y0], [ro, y0], [ro, y1], [ri, y1]], seg);
export const box = (sx, sy, sz, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(sx, sy, sz).translate(x, y, z);
/** disc with a centre bore and a ring of holes; axis = 'x' or 'y' */
export function holedDisc(axis, rOut, rIn, a0, a1, holes = []) {
  const s = new THREE.Shape(); s.absarc(0, 0, rOut, 0, Math.PI * 2, false);
  if (rIn) { const h = new THREE.Path(); h.absarc(0, 0, rIn, 0, Math.PI * 2, true); s.holes.push(h); }
  for (const [u, v, r] of holes) { const h = new THREE.Path(); h.absarc(u, v, r, 0, Math.PI * 2, true); s.holes.push(h); }
  const g = new THREE.ExtrudeGeometry(s, { depth: a1 - a0, bevelEnabled: false, curveSegments: 40 });
  if (axis === 'x') { g.rotateY(Math.PI / 2); g.translate(a0, 0, 0); } else { g.rotateX(-Math.PI / 2); g.translate(0, a0, 0); }
  return g;
}
/** rounded-rectangle flange in the xz-plane (hx along the pipe, hz across it), y0..y1, optional bore and holes [[x, z, r]] */
export function rectFlangeY(hx, hz, rc, y0, y1, rIn = 0, holes = []) {
  const s = new THREE.Shape();
  s.moveTo(-hx + rc, -hz); s.lineTo(hx - rc, -hz); s.absarc(hx - rc, -hz + rc, rc, -Math.PI / 2, 0, false);
  s.lineTo(hx, hz - rc); s.absarc(hx - rc, hz - rc, rc, 0, Math.PI / 2, false);
  s.lineTo(-hx + rc, hz); s.absarc(-hx + rc, hz - rc, rc, Math.PI / 2, Math.PI, false);
  s.lineTo(-hx, -hz + rc); s.absarc(-hx + rc, -hz + rc, rc, Math.PI, Math.PI * 1.5, false);
  if (rIn) { const h = new THREE.Path(); h.absarc(0, 0, rIn, 0, Math.PI * 2, true); s.holes.push(h); }
  for (const [u, v, r] of holes) { const h = new THREE.Path(); h.absarc(u, v, r, 0, Math.PI * 2, true); s.holes.push(h); }
  return new THREE.ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false, curveSegments: 24 }).rotateX(-Math.PI / 2).translate(0, y0, 0);
}
/** elliptical flange in the xz-plane (ax along the pipe, az across it), y0..y1, optional bore and holes [[x, z, r]] */
export function ovalFlangeY(ax, az, y0, y1, rIn = 0, holes = []) {
  const s = new THREE.Shape(); s.absellipse(0, 0, ax, az, 0, Math.PI * 2, false, 0);
  if (rIn) { const h = new THREE.Path(); h.absarc(0, 0, rIn, 0, Math.PI * 2, true); s.holes.push(h); }
  for (const [u, v, r] of holes) { const h = new THREE.Path(); h.absarc(u, v, r, 0, Math.PI * 2, true); s.holes.push(h); }
  return new THREE.ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false, curveSegments: 48 }).rotateX(-Math.PI / 2).translate(0, y0, 0);
}
/** studs and nuts at explicit [x, z] positions */
export const studsAt = (pts, y0, y1, rb = 0.045) => threadedPart(TK, pts.map(([x, z]) => ({ a: [x, y0, z], b: [x, y1, z], r: rb })), M.dark);
export const nutsAt = (pts, y0, h = 0.09, af = 0.16) => part(merge(pts.map(([x, z]) => cylY(af / Math.sqrt(3), y0, y0 + h, 6).translate(x, 0, z))), M.dark, { edges: 20 });
export const ring = (n, r, phase = 0.5) => Array.from({ length: n }, (_, k) => { const a = (k + phase) / n * Math.PI * 2; return [r * Math.cos(a), r * Math.sin(a)]; });
export function merge(geos) {
  const pos = [], nor = [];
  for (const g0 of geos) {
    const g = g0.index ? g0.toNonIndexed() : g0;
    if (!g.attributes.normal) g.computeVertexNormals();
    const p = g.attributes.position.array, n = g.attributes.normal.array;
    for (let k = 0; k < p.length; k++) { pos.push(p[k]); nor.push(n[k]); }
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return out;
}
export function helixY(r, y0, y1, turns) {
  const pts = [];
  for (let k = 0; k <= turns * 24; k++) { const a = k / 24 * Math.PI * 2; pts.push(new THREE.Vector3(r * Math.cos(a), y0 + (y1 - y0) * k / (turns * 24), r * Math.sin(a))); }
  return new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lineMat);
}

// ---------- standard pieces ----------
// ASME B16.5 Class 150 NPS 4 (Wermac weld-neck table): OD 230, thickness 23.9, raised face 157.2, bolt circle 190.5, 8 x 19.1 holes
export const FL = { R: 1.15, T: 0.239, RF: 0.786, RFH: 0.016, BC: 0.9525, HOLE: 0.0955, NB: 8, BORE: 0.51 };
/** both flanged ends for a valve of face-to-face length L; returns a solid group */
export function flangedEnds(L, bore = FL.BORE) {
  const holes = ring(FL.NB, FL.BC).map(([u, v]) => [u, v, FL.HOLE]);
  const g = new THREE.Group();
  for (const s of [-1, 1]) {
    const face = s * L / 2;
    const x0 = face - s * (FL.RFH + FL.T), x1 = face - s * FL.RFH;
    g.add(part(holedDisc('x', FL.R, bore, Math.min(x0, x1), Math.max(x0, x1), holes), M.steel, { edges: 25 }));
    g.add(part(tubeX(bore, FL.RF, Math.min(x1, face), Math.max(x1, face)), M.steel, { edges: 25 }));
    // short hub behind the flange
    const h0 = x0, h1 = x0 - s * 0.12;
    g.add(part(revX([[bore, Math.min(h0, h1)], [s > 0 ? 0.62 : 0.70, Math.min(h0, h1)], [s > 0 ? 0.70 : 0.62, Math.max(h0, h1)], [bore, Math.max(h0, h1)]]), M.steel, { edges: 25 }));
  }
  return g;
}
/** vertical studs with hex nuts on a bolt circle */
export function studsY(n, r, y0, y1, rb = 0.05, phase = 0.5) {
  return threadedPart(TK, ring(n, r, phase).map(([x, z]) => ({ a: [x, y0, z], b: [x, y1, z], r: rb })), M.dark);
}
export function nutsY(n, r, y0, h = 0.09, af = 0.17, phase = 0.5) {
  return part(merge(ring(n, r, phase).map(([x, z]) => cylY(af / Math.sqrt(3), y0, y0 + h, 6).translate(x, 0, z))), M.dark, { edges: 20 });
}
export function studsX(n, r, x0, x1, rb = 0.045, phase = 0.5) {
  return threadedPart(TK, ring(n, r, phase).map(([y, z]) => ({ a: [x0, y, z], b: [x1, y, z], r: rb })), M.dark);
}
const TK = { THREE, part, lineMat };   // what threadedPart needs from a kit
export function handwheel(r, y, spokes = 3) {
  const g = new THREE.Group();
  g.add(part(new THREE.TorusGeometry(r, 0.045, 10, 64).rotateX(Math.PI / 2).translate(0, y, 0), M.dark, { edges: false }));
  g.add(part(cylY(0.13, y - 0.06, y + 0.06, 24), M.dark));
  for (let k = 0; k < spokes; k++) {
    const a = k / spokes * Math.PI * 2;
    g.add(part(cylX(0.03, 0.1, r).rotateY(a).translate(0, y, 0), M.dark, { edges: false }));
  }
  // a red mark on the rim so turning is visible
  g.add(part(box(0.1, 0.05, 0.11, r, y + 0.03, 0), toon(HUES.red), { edges: false }));
  return g;
}
export function packing(ri, ro, y0, y1, n = 4) {
  const h = (y1 - y0) / n;
  return Array.from({ length: n }, (_, k) => part(tubeY(ri, ro, y0 + k * h + 0.004, y0 + (k + 1) * h - 0.004, 32), M.rubber, { edges: false }));
}
/** a flat red flow arrow standing in a vertical plane facing +z, pointing +x */
export function flowArrow(len = 0.8, x = 0, y = 0, z = 0) {
  const s = new THREE.Shape();
  const w = 0.05, hw = 0.13, hl = 0.2;
  s.moveTo(-len / 2, -w); s.lineTo(len / 2 - hl, -w); s.lineTo(len / 2 - hl, -hw); s.lineTo(len / 2, 0); s.lineTo(len / 2 - hl, hw); s.lineTo(len / 2 - hl, w); s.lineTo(-len / 2, w); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: false }).translate(x, y, z);
  return part(g, toon(HUES.red), { edges: false, outline: false });
}
export const cylZ = (r, z0, z1, seg = 24) => new THREE.CylinderGeometry(r, r, z1 - z0, seg).rotateX(Math.PI / 2).translate(0, 0, (z0 + z1) / 2);

// ---------- flow particles ----------
const dotTex = (() => {
  const cv = document.createElement('canvas'); cv.width = cv.height = 32;
  const x = cv.getContext('2d'); x.fillStyle = '#fff'; x.beginPath(); x.arc(16, 16, 13, 0, Math.PI * 2); x.fill();
  return new THREE.CanvasTexture(cv);
})();
/** a bundle of particle lanes; set lanes with setPaths([[Vector3...]...]) and move with advance(ds) */
export function flowDots(color, count = 90, size = 6) {
  const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(count * 3), 3));
  const mat = new THREE.PointsMaterial({ color, size, sizeAttenuation: false, map: dotTex, alphaTest: 0.01, transparent: true, opacity: 0.9, depthTest: false, depthWrite: false });
  const pts = new THREE.Points(geo, mat); pts.renderOrder = 5;
  const t = Array.from({ length: count }, (_, k) => (k * 0.618034) % 1);
  let curves = [];
  const tmp = new THREE.Vector3();
  return {
    points: pts, mat,
    setPaths(paths) { curves = paths.map((p) => new THREE.CatmullRomCurve3(p, false, 'centripetal')); },
    advance(ds) {
      const pos = geo.attributes.position;
      for (let k = 0; k < count; k++) {
        t[k] = ((t[k] + ds) % 1 + 1) % 1;
        if (!curves.length) { pos.setXYZ(k, 0, -999, 0); continue; }
        curves[k % curves.length].getPointAt(t[k], tmp);
        pos.setXYZ(k, tmp.x, tmp.y, tmp.z);
      }
      pos.needsUpdate = true;
    },
  };
}
