/* =========================================================================
   Mechanism: a Mammoet PTC 210 DS ring crane replacing one drum of a
   two-drum delayed coker: derrick off, old drum out and down-ended onto a
   transporter, new drum up-ended and set on its skirt, derrick back on.
   Sourced:
   - PTC 210 DS: upgrade of the 3,200 t class PTC 200 DS with a strengthened main boom and
     extra counterweight, 210,000 tm, fixed or luffing jib (mammoet.com PTC 210 DS page;
     Heavy Lift & Project Forwarding International, PTC210-DS installed in Rotterdam).
   - PTC 200 DS: ring diameter 39.4 or 49.5 m, main boom up to 140 m, main boom + jib up to
     140 + 106 m, 200,000 tm (Mammoet ring cranes brochure); counterweight 3,000 to 3,500 t (Cranepedia).
   - Coke drum exchange: old drums 270 t, new drums 448 t, a 740 t, 53 m tall derrick lifted off
     first and set back after (Mammoet case, Gulf Coast refinery). ~400 t drums 35 m long, old drums
     taken away on SPMTs (Mammoet news, MiRO Karlsruhe).
   Illustrative (not from a load chart): 138 m boom at ~76 deg, 55 m radius, mast and backstay
   geometry, bogie layout, ballast split, hook block and rigging weights, coker structure,
   drum diameter, derrick shape, the tailing crane and transporter. Not a Mammoet product page.
   Model units are metres inside root, which is scaled to 1 scene unit = 10 m.
   ========================================================================= */
import { HUES, smooth } from '../kit.js';

const D2R = Math.PI / 180;
// ---------- ring crane ----------
const RR = 24.75;                                      // ring radius: 49.5 m ring (PTC 200 DS brochure)
const RING_H = 3.0;                                    // ring beam top (illustrative)
const FOOT = [21, 9.5];                                // boom foot pins (illustrative)
const BOOM = 138, R = 55;                              // main boom (max 140 m), working radius (illustrative)
const BETA = Math.acos((R - FOOT[0]) / BOOM) / D2R;    // ~75.7 deg
const TIP = [FOOT[0] + BOOM * Math.cos(BETA * D2R), FOOT[1] + BOOM * Math.sin(BETA * D2R)];
const BW = 4.2, BGAP = 4.6;                            // twin boom legs (illustrative)
const MFOOT = [15, 9.5], MLEN = 72, MANG = 112;        // mast (illustrative)
const MH = [MFOOT[0] + MLEN * Math.cos(MANG * D2R), MFOOT[1] + MLEN * Math.sin(MANG * D2R)];
const BSTAY = [-26.5, 16];                             // backstay anchor on the ballast frame
const CW = 3000;                                       // counterweight, t (3,000-3,500 t range)
// ---------- coker structure ----------
const TABLE = 28, TOP = 66, DECKS = [40, 52, 66];      // drum support table and decks (illustrative)
const XA = R, XB = R + 14;                             // drum A (replaced) and drum B
const DH = 53;                                         // derrick height 53 m (Mammoet case)
const LIFT = 73;                                       // base height that clears the top deck
const GND = 1.6;                                       // laydown stands
// ---------- drums ----------
const RV = 4.5, LV = 37.5, TN = 31.5, CG = 17;         // radius, length, trunnion station, CG from base (illustrative)
const Y0 = 7.2, YB = 8.8;                              // axis height on the transporter, tail lug height in the air
const W_DER = 740, W_OLD = 270, W_NEW = 448;           // t, Mammoet Gulf Coast case
const HB = 120, RIG = 35;                              // hook block, rigging (illustrative)
const RIGD = 9, RIGM = 12;                             // hook height above derrick top / drum trunnions
const C = { setup: HUES.grey, der: HUES.ochre, out: HUES.red, inn: HUES.blue, back: '#3c4a5c' };

const S = [
  { n: 'Ring, mats and centre post', a: 0, b: 10 },
  { n: 'Platform, bogies, winches', a: 10, b: 20 },
  { n: 'Counterweight 3,000 t', a: 20, b: 32 },
  { n: 'Raise main boom', a: 32, b: 50 },
  { n: 'Rig the derrick', a: 50, b: 64 },
  { n: 'Lift derrick off', a: 64, b: 72 },
  { n: 'Slew 90°, set derrick down', a: 72, b: 110 },
  { n: 'Slew back, rig old drum', a: 110, b: 130 },
  { n: 'Cut skirt, take weight', a: 130, b: 136 },
  { n: 'Lift old drum out', a: 136, b: 156 },
  { n: 'Slew to the laydown', a: 156, b: 176 },
  { n: 'Down-end onto transporter', a: 176, b: 208 },
  { n: 'Old drum away, new drum in', a: 208, b: 228 },
  { n: 'Lift off, transporter out', a: 228, b: 246 },
  { n: 'Up-end: tail walks in', a: 246, b: 268 },
  { n: 'Hoist and slew back', a: 268, b: 290 },
  { n: 'Lower onto the skirt', a: 290, b: 310 },
  { n: 'Pick derrick, slew back', a: 310, b: 346 },
  { n: 'Derrick set, unit closed', a: 346, b: 360 },
];
const PH = [0, 50, 110, 208, 310];
const stepOf = (phi) => { let k = 0; for (let j = 0; j < S.length; j++) if (phi >= S[j].a) k = j; return k; };
const P = (phi, a, b) => smooth(a, b, phi);

// ---------- the job as functions of the procedure angle ----------
const keys = (K) => (phi) => {
  if (phi <= K[0][0]) return K[0][1];
  for (let i = 1; i < K.length; i++) if (phi <= K[i][0]) return K[i - 1][1] + (K[i][1] - K[i - 1][1]) * smooth(K[i - 1][0], K[i][0], phi);
  return K[K.length - 1][1];
};
const slew = keys([[0, 0], [72, 0], [92, 90], [110, 90], [122, 0], [156, 0], [176, -90], [274, -90], [290, 0], [310, 0], [318, 90], [332, 90], [346, 0], [360, 0]]);
const boomAng = (phi) => 4 + (BETA - 4) * P(phi, 32, 50);
// derrick A: frame slew angle and base height
function derrickPose(phi) {
  if (phi < 64) return { s: 0, y: TOP };
  if (phi < 72) return { s: 0, y: TOP + (LIFT - TOP) * P(phi, 64, 72) };
  if (phi < 92) return { s: slew(phi), y: LIFT };
  if (phi < 104) return { s: 90, y: LIFT + (GND - LIFT) * P(phi, 92, 104) };
  if (phi < 320) return { s: 90, y: GND };
  if (phi < 332) return { s: 90, y: GND + (LIFT - GND) * P(phi, 320, 332) };
  if (phi < 346) return { s: slew(phi), y: LIFT };
  return { s: 0, y: LIFT + (TOP - LIFT) * P(phi, 346, 354) };
}
// a drum pose: slew frame, tilt a (90 = plumb), base point (bx, by); trunnion T = base + TN(-cos a, sin a)
const pose = (s, a, by, dx = 0) => ({ s, a, bx: R + TN * Math.cos(a * D2R) + dx, by });
function oldDrum(phi) {
  if (phi < 136) return pose(0, 90, TABLE);
  if (phi < 156) return pose(0, 90, TABLE + (LIFT - TABLE) * P(phi, 136, 156));
  if (phi < 176) return pose(slew(phi), 90, LIFT);
  if (phi < 186) return pose(-90, 90, LIFT + (YB - LIFT) * P(phi, 176, 186));
  if (phi < 204) return pose(-90, 90 * (1 - smooth(186, 204, phi)), YB);
  return pose(-90, 0, YB + (Y0 - YB) * P(phi, 204, 208), 80 * P(phi, 208, 216));
}
const A80 = 80, TY80 = YB + TN * Math.sin(A80 * D2R);
function newDrum(phi) {
  if (phi < 236) return pose(-90, 0, Y0, 80 * (1 - P(phi, 216, 226)));
  if (phi < 246) return pose(-90, 0, Y0 + (YB - Y0) * P(phi, 236, 240));
  if (phi < 262) return pose(-90, A80 * smooth(246, 262, phi), YB);
  if (phi < 268) { const a = A80 + (90 - A80) * smooth(262, 268, phi); return pose(-90, a, TY80 - TN * Math.sin(a * D2R)); }
  if (phi < 274) return pose(-90, 90, TY80 - TN + (LIFT - TY80 + TN) * P(phi, 268, 274));
  if (phi < 290) return pose(slew(phi), 90, LIFT);
  return pose(0, 90, LIFT + (TABLE - LIFT) * P(phi, 290, 304));
}
const trun = (d) => [d.bx - TN * Math.cos(d.a * D2R), d.by + TN * Math.sin(d.a * D2R)];
// hook loads
function mainLoad(phi) {
  if (phi < 58) return 0;
  if (phi < 110) return W_DER * P(phi, 58, 64) * (1 - P(phi, 101, 105));
  if (phi < 130) return 0;
  if (phi < 208) { if (phi < 182) return W_OLD * P(phi, 130, 136); if (phi < 204) return W_OLD * (CG / TN + (1 - CG / TN) * (1 - P(phi, 182, 186))); return W_OLD * (CG / TN) * (1 - P(phi, 204, 207)); }
  if (phi < 232) return 0;
  if (phi < 310) { if (phi < 262) return W_NEW * (CG / TN) * P(phi, 232, 236); return W_NEW * (CG / TN + (1 - CG / TN) * P(phi, 262, 268)) * (1 - P(phi, 300, 305)); }
  if (phi < 320) return 0;
  return W_DER * P(phi, 320, 326) * (1 - P(phi, 351, 355));
}
function tailLoad(phi) {
  if (phi >= 182 && phi < 208) return W_OLD * (1 - CG / TN) * P(phi, 182, 186) * (1 - P(phi, 204, 207));
  if (phi >= 232 && phi < 268) return W_NEW * (1 - CG / TN) * P(phi, 232, 236) * (1 - P(phi, 262, 268));
  return 0;
}
const loadName = (phi) => (phi < 110 || phi >= 310 ? 'derrick' : phi < 208 ? 'old drum' : 'new drum');
const rigged = (phi) => (phi >= 54 && phi < 108) || (phi >= 126 && phi < 208) || (phi >= 228 && phi < 306) || (phi >= 316 && phi < 357);
const gross = (phi) => (phi < 32 ? 0 : HB + (rigged(phi) ? RIG : 0) + mainLoad(phi));
const moment = (phi) => gross(phi) * (phi < 50 ? FOOT[0] + BOOM * Math.cos(boomAng(phi) * D2R) : R);

export default {
  id: 'ptc210ds',
  meta: {
    pageTitle: 'Mammoet PTC 210 DS: Replacing a Coke Drum',
    fig: 'Fig. 17',
    caption: 'Heavy lift · PTC 210 DS ring crane · delayed coker drum exchange',
    title: 'Replacing a <em>coke drum</em> with a PTC 210 DS ring crane',
    lede: 'A ring crane is built beside a two-drum delayed coker. It lifts the 53 m derrick off the structure, takes the old drum out and lays it on a transporter, up-ends the new drum and sets it on its skirt, then puts the derrick back. Crane figures from Mammoet (PTC 210 DS: 3,200 t class, 210,000 tm; PTC 200 DS ring 49.5 m, main boom up to 140 m, 3,000 to 3,500 t counterweight). Weights from Mammoet\'s Gulf Coast coke drum exchange (740 t derrick, 270 t old drums, 448 t new drums). Boom length, radius, structure and drum sizes are illustrative, not read from a load chart.',
    titleBlock: { title: 'PTC 210 DS coke drum swap', dwg: 'HL-PTC-017', scale: 'NTS' },
    alt: 'Interactive 3D Mammoet PTC 210 DS ring crane replacing a delayed coker drum',
    layout: 'sheet',
  },
  cycle: 360,
  start: 2,
  phases: [
    { name: 'Build the ring crane', nick: 'build', list: 'Set-up', short: 'SET-UP', key: 'Ring, platform, ballast, boom up', color: C.setup,
      text: 'The PTC is built on a ring of beam segments, here the 49.5 m ring, laid on mats that spread its load. A centre post holds the slewing platform, which runs round the ring on bogies: the boom foot sits on the front bogies, the counterweight on the rear. Up to 3,000 to 3,500 t of ballast goes into boxes on the rear frame. The main boom is pinned together on the ground and raised by its luffing ropes from the mast, which is held back by stays to the ballast.' },
    { name: 'Take the derrick off', nick: 'derrick', list: 'Derrick off', short: 'DERRICK', key: '740 t derrick to the laydown', color: C.der,
      text: 'The drill-stem derrick on top of the drum is in the way, so it comes off first as one piece: in Mammoet\'s Gulf Coast job a 740 t, 53 m derrick lifted as built. Slings go to its top corners, the crane takes the weight, lifts it clear of the top deck, slews 90° and sets it on stands.' },
    { name: 'Old drum out', nick: 'out', list: 'Old out', short: 'OLD OUT', key: 'Cut, lift, slew, down-end', color: C.out,
      text: 'A spreader goes on the drum\'s top trunnions and the skirt is cut free of the support table. The crane lifts the old drum straight up through the decks until its base clears the top deck, slews to the laydown, and lowers it. A tailing crane picks up the skirt lug and walks out while the main hook comes down, so the drum lies down on a transporter that drives it away.' },
    { name: 'New drum in', nick: 'in', list: 'New in', short: 'NEW IN', key: 'Up-end, slew, set on skirt', color: C.inn,
      text: 'The new drum arrives lying down. The main hook takes the top trunnions and the tailing crane the skirt lug, the transporter drives out, and the drum is up-ended until the tailing crane lets go. The crane hoists it above the top deck, slews back and lowers it down through the structure onto the support table, where the skirt is welded or bolted down.' },
    { name: 'Derrick back on', nick: 'back', list: 'Derrick on', short: 'DERRICK', key: 'Pick, slew, set', color: C.back,
      text: 'The crane slews back to the laydown, picks up the derrick, lifts it above the top deck, slews 0° and sets it back on its base over the new drum. The unit is closed up for hook-up and the crane is free for the second drum.' },
  ],
  bounds: () => PH,
  instances: { count: 1, label: 'Job', short: 'Job', offset: [0] },
  driver: {
    inputLabel: 'Crew pace',
    inputHint: 'How fast the steps go, in steps per minute.',
    input: 0.4,
    target: (x) => 4 + 26 * x,
    inputFormat: (x) => `${Math.round(4 + 26 * x)} steps/min`,
    inertia: 2,
    degPerSec: (spm) => (spm / 60) * (360 / S.length),
  },
  speeds: [4, 2, 1],
  speed: 2,
  gauge: { max: 210, minor: 5, major: 30, red: 189, label: 'LOAD MOMENT', unit: '1000 tm', value: (s) => moment(s.phi[0]) / 1000, readout: (v) => v.toFixed(1) },
  plot: { label: 'Main hook load through the job', x: (phi) => phi / 360, y: (phi) => mainLoad(phi), yUnit: 't', xTicks: ['set-up', 'drums', 'derrick'], yMin: 800 },
  chart: { label: 'Procedure', note: 'Drag to scrub. The plot is the load share on the main hook; the gauge adds the hook block and rigging (illustrative).', markers: S.filter((s) => !PH.includes(s.a)).map((s) => ({ at: s.a, kind: 'tick' })) },
  layers: [{ key: 'real', label: 'Shaded', on: true }, { key: 'ropes', label: 'Ropes', on: true }, { key: 'radius', label: 'Working radius', on: true }],
  actions: [
    { label: 'Jump to old drum out', run: () => window.__sheet?.jumpTo(146, 0) },
    { label: 'Jump to up-ending', run: () => window.__sheet?.jumpTo(255, 0) },
  ],
  view: { target: [2.6, 5.6, 2.2], dir: [0.5, 0.3, 1], radius: 10.5, radiusFigure: 10, radiusCompact: 13, minDist: 4, maxDist: 90,
    box: [[-3.0, 0, -3.0], [7.8, 14.2, 8.8]] },
  compactCallouts: [1, 3, 5, 7, 9, 11, 13],

  build(kit, { state }) {
    const { THREE, part, scene, camera, toon, renderer, outlineMat, lineMat } = kit;
    const root = new THREE.Group(); root.scale.setScalar(0.1); scene.add(root);
    camera.far = 600; camera.updateProjectionMatrix();
    const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
    const box = (sx, sy, sz, x, y, z) => new THREE.BoxGeometry(sx, sy, sz).translate(x, y, z);
    const cylY = (r, y0, y1, seg = 40) => new THREE.CylinderGeometry(r, r, y1 - y0, seg).translate(0, (y0 + y1) / 2, 0);
    const cylZ = (r, len, x, y, z, seg = 24) => new THREE.CylinderGeometry(r, r, len, seg).rotateX(Math.PI / 2).translate(x, y, z);
    const lathe = (pts, seg = 56) => { const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg); g.computeVertexNormals(); return g; };
    function mergeG(geos) {
      const pos = [], nor = [];
      for (const g0 of geos) { const g = g0.index ? g0.toNonIndexed() : g0; const p = g.attributes.position.array, n = g.attributes.normal.array; for (let k = 0; k < p.length; k++) { pos.push(p[k]); nor.push(n[k]); } }
      const out = new THREE.BufferGeometry();
      out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      return out;
    }
    const Z = V3(0, 0, 1), UPV = V3(0, 1, 0);
    function beam(a, b, t, round = false) {
      const d = new THREE.Vector3().subVectors(b, a), len = d.length();
      const g = round ? new THREE.CylinderGeometry(t / 2, t / 2, len, 8).rotateX(Math.PI / 2) : new THREE.BoxGeometry(t, t, len);
      g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Z, d.normalize()));
      return g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
    }
    function lattice(len, h, w, z0 = 0, { chord = 0.36, lace = 0.15, panel = 4, endIn = 6, endTo = 0.35, endOut = 0 } = {}) {
      const g = [], n = Math.max(2, Math.round(len / panel));
      const sc = (x) => Math.min(1, endTo + (1 - endTo) * x / endIn, endOut ? endTo + (1 - endTo) * (len - x) / endOut : 1);
      const c = (x, sy, sz) => V3(x, sy * h / 2 * sc(x), z0 + sz * w / 2 * sc(x));
      const xs = [0, endIn, ...Array.from({ length: n }, (_, i) => endIn + (i + 1) * (len - endIn - endOut) / n)];
      if (endOut) xs.push(len);
      for (let i = 0; i < xs.length - 1; i++) {
        const x = xs[i], x1 = xs[i + 1], f = i % 2 ? 1 : -1;
        for (const [sy, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) g.push(beam(c(x, sy, sz), c(x1, sy, sz), chord, true));
        g.push(beam(c(x, f, 1), c(x1, -f, 1), lace, true), beam(c(x, f, -1), c(x1, -f, -1), lace, true), beam(c(x, 1, f), c(x1, 1, -f), lace, true), beam(c(x, -1, f), c(x1, -1, -f), lace, true));
      }
      for (const x of xs) g.push(beam(c(x, 1, 1), c(x, 1, -1), lace, true), beam(c(x, -1, 1), c(x, -1, -1), lace, true), beam(c(x, 1, 1), c(x, -1, 1), lace, true), beam(c(x, 1, -1), c(x, -1, -1), lace, true));
      for (let x = 12; x < len - endOut - 1; x += 12) for (const [sy, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const p = c(x, sy, sz); g.push(box(0.25, 0.6, 0.6, p.x, p.y, p.z)); }
      return mergeG(g);
    }
    // square tapering tower along +y: base half-width b0, top half-width b1
    function tower(hgt, b0, b1, panel, chord = 0.45, lace = 0.2) {
      const g = [], n = Math.round(hgt / panel);
      const c = (y, sx, sz) => { const b = b0 + (b1 - b0) * y / hgt; return V3(sx * b, y, sz * b); };
      const corners = [[1, 1], [1, -1], [-1, -1], [-1, 1]];
      for (let i = 0; i < n; i++) {
        const y = i * hgt / n, y1 = (i + 1) * hgt / n;
        for (let k = 0; k < 4; k++) {
          const [ax, az] = corners[k], [bx, bz] = corners[(k + 1) % 4];
          g.push(beam(c(y, ax, az), c(y1, ax, az), chord, true));
          g.push(beam(c(y, ax, az), c(y1, bx, bz), lace, true), beam(c(y, bx, bz), c(y1, ax, az), lace, true));
          g.push(beam(c(y1, ax, az), c(y1, bx, bz), lace * 1.3, true));
        }
      }
      return mergeG(g);
    }
    function rod(m, a, b) { const d = new THREE.Vector3().subVectors(b, a); m.position.copy(a); m.scale.set(1, Math.max(d.length(), 1e-3), 1); m.quaternion.setFromUnitVectors(UPV, d.normalize()); }
    const mkRod = (parent, r, mat, seg = 10) => { const m = part(new THREE.CylinderGeometry(r, r, 1, seg).translate(0, 0.5, 0), mat, { edges: false }); parent.add(m); return m; };
    // place an object in the frame of slew angle s (deg), at local (x, y), tilted about local z
    const place = (o, s, x, y, tilt = 0) => { const r = s * D2R; o.position.set(x * Math.cos(r), y, -x * Math.sin(r)); o.rotation.set(0, r, tilt); };

    const ORG = toon('#e8742a'), ORG2 = toon('#c95f1d'), GREY = toon('#b9c1cc'), DARK = toon('#5d6573'), CONC = toon('#c9c6bf'), MAT = toon('#9c7a52');
    const BAL = toon('#a7a39a'), WHITE = toon('#eef1f5'), GLASS = toon('#7fa6c9'), RED = toon('#d8432c'), STEEL = toon('#cfd6df'), TAIL = toon('#e8eaee');
    const OLD = toon('#8b7d6e'), NEWD = toon('#dfe4ea'), STR = toon('#6f8fa8'), GRAT = toon('#9aa3b0', { side: THREE.DoubleSide }), DER = toon('#d6b23a');

    // ================= ground: ring, mats, centre post (fixed) =================
    const ringG = new THREE.Group(); root.add(ringG);
    ringG.add(part(lathe([[RR - 3.2, 0], [RR + 3.2, 0], [RR + 3.2, 0.6], [RR - 3.2, 0.6], [RR - 3.2, 0]], 120), MAT, { edges: 20 }));          // mat ring
    ringG.add(part(lathe([[RR - 1.5, 0.6], [RR + 1.5, 0.6], [RR + 1.5, RING_H - 0.3], [RR - 1.5, RING_H - 0.3], [RR - 1.5, 0.6]], 120), ORG2, { edges: 30 }));   // ring beam segments
    ringG.add(part(lathe([[RR - 0.45, RING_H - 0.3], [RR + 0.45, RING_H - 0.3], [RR + 0.45, RING_H], [RR - 0.45, RING_H], [RR - 0.45, RING_H - 0.3]], 120), DARK, { edges: false }));   // rail
    ringG.add(part(mergeG(Array.from({ length: 24 }, (_, k) => { const a = k / 24 * Math.PI * 2; return box(0.35, RING_H - 0.7, 3.3, 0, (RING_H + 0.3) / 2, 0).rotateY(-a).translate(RR * Math.cos(a), 0, RR * Math.sin(a)); })), DARK, { edges: false }));   // segment joints
    const post = new THREE.Group(); root.add(post);
    post.add(part(cylY(4.5, 0, 0.8, 40), CONC, { edges: 20 }), part(cylY(2.2, 0.8, 7.2, 32), ORG2, { edges: 30 }));
    // laydown stands for the derrick (slew +90) and its yard
    const yardD = new THREE.Group(); root.add(yardD); yardD.rotation.y = 90 * D2R;
    yardD.add(part(mergeG([[-4, -4], [-4, 4], [4, -4], [4, 4]].map(([x, z]) => box(2.4, GND, 2.4, R + x, GND / 2, z))), CONC, { edges: 20 }));
    yardD.add(part(mergeG(Array.from({ length: 10 }, (_, i) => box(1.2, 0.3, 16, R - 8 + i * 1.8, 0.15, 0))), MAT, { edges: 20 }));

    // ================= coker structure (fixed) =================
    const cok = new THREE.Group(); root.add(cok);
    const X0 = XA - 9, X1 = XB + 9, ZW = 8.5;
    for (const x of [X0 + 1, (XA + XB) / 2, X1 - 1]) for (const z of [ZW - 1, -ZW + 1]) cok.add(part(box(2.2, TABLE - 2, 2.2, x, (TABLE - 2) / 2, z), CONC, { edges: 20 }));   // concrete columns
    // table with two drum openings: slab drawn as strips around the holes
    const strips = (y, t) => mergeG([box(X1 - X0, t, ZW - 5, (X0 + X1) / 2, y, (ZW + 5) / 2), box(X1 - X0, t, ZW - 5, (X0 + X1) / 2, y, -(ZW + 5) / 2),
      box(XA - 5 - X0, t, 10, (X0 + XA - 5) / 2, y, 0), box(XB - XA - 10, t, 10, (XA + XB) / 2, y, 0), box(X1 - XB - 5, t, 10, (XB + 5 + X1) / 2, y, 0)]);
    cok.add(part(strips(TABLE - 1, 2), CONC, { edges: 20 }));
    // coke pit wall and chute under the table
    cok.add(part(mergeG([box(X1 - X0 + 8, 4, 0.8, (X0 + X1) / 2, 2, ZW + 4), box(0.8, 4, 2 * ZW + 8, X1 + 4, 2, 0)]), CONC, { edges: 20 }));
    // steel frame from the table to the top deck
    const sc = [];
    for (const x of [X0 + 0.5, (XA + XB) / 2, X1 - 0.5]) for (const z of [ZW - 0.5, -ZW + 0.5]) sc.push(box(1.0, TOP - TABLE, 1.0, x, (TABLE + TOP) / 2, z));
    for (const y of DECKS) {
      for (const z of [ZW - 0.5, -ZW + 0.5]) sc.push(box(X1 - X0, 0.9, 0.7, (X0 + X1) / 2, y - 0.6, z));
      for (const x of [X0 + 0.5, (XA + XB) / 2, X1 - 0.5]) sc.push(box(0.7, 0.9, 2 * ZW, x, y - 0.6, 0));
    }
    for (let i = 0; i < 2; i++) for (const z of [ZW - 0.5, -ZW + 0.5]) { const xa = i ? (XA + XB) / 2 : X0 + 0.5, xb = i ? X1 - 0.5 : (XA + XB) / 2; for (let j = 0; j < 3; j++) { const y0 = [TABLE, DECKS[0], DECKS[1]][j], y1 = DECKS[j]; sc.push(beam(V3(xa, y0, z), V3(xb, y1, z), 0.35)); } }
    cok.add(part(mergeG(sc), STR, { edges: false }));
    for (const y of DECKS) cok.add(part(strips(y - 0.05, 0.12), GRAT, { edges: 30 }));
    // handrails on the top deck edge
    cok.add(part(mergeG([box(X1 - X0, 0.08, 0.08, (X0 + X1) / 2, TOP + 1.1, ZW), box(X1 - X0, 0.08, 0.08, (X0 + X1) / 2, TOP + 1.1, -ZW), box(0.08, 0.08, 2 * ZW, X1, TOP + 1.1, 0), box(0.08, 0.08, 2 * ZW, X0, TOP + 1.1, 0)]), DARK, { edges: false, outline: false }));
    // stair tower
    const stair = new THREE.Group(); cok.add(stair); stair.position.set(X1 + 3.5, 0, -2);
    stair.add(part(tower(TOP + 2, 2.2, 2.2, 5.5, 0.4, 0.14), STR, { edges: false }));
    // derrick B (stays) and the derrick base frames
    const derrickGeo = () => mergeG([tower(DH - 3, 5, 2.2, 5.3), box(5.4, 3, 5.4, 0, DH - 1.5, 0), box(10.8, 1.0, 10.8, 0, 0.5, 0), cylY(0.35, -6, 0, 10)]);
    const derB = new THREE.Group(); cok.add(derB); derB.position.set(XB, TOP, 0);
    derB.add(part(derrickGeo(), DER, { edges: false }), part(mergeG(Array.from({ length: 4 }, (_, k) => cylZ(0.8, 0.25, 0, DH + 0.4, -0.6 + k * 0.4, 18))), DARK, { edges: false }));
    // drum B (stays)
    const drumProfile = [[0.01, 1.8], [1.0, 1.8], [1.0, 3.0], [RV, 9.0], [RV, 33.0], [3.9, 34.8], [2.6, 36.0], [0.9, 36.4], [0.9, LV], [0.01, LV]];
    const drumGeo = () => lathe(drumProfile);
    const skirtGeo = () => lathe([[RV - 0.08, 0], [RV + 0.02, 0], [RV + 0.02, 9.0], [RV - 0.08, 9.0], [RV - 0.08, 0]]);
    const drumB = new THREE.Group(); cok.add(drumB); drumB.position.set(XB, TABLE, 0);
    drumB.add(part(drumGeo(), OLD, { edges: 40 }), part(skirtGeo(), DARK, { edges: 40 }));

    // ================= slewing platform =================
    const sl = new THREE.Group(); root.add(sl);
    const upper = new THREE.Group(); sl.add(upper);
    // bogies on the ring: front cluster under the boom, rear cluster under the ballast
    const bog = [];
    for (const t of [-28, -17, -6, 6, 17, 28, 152, 163, 174, 186, 197, 208]) {
      const a = t * D2R, x = RR * Math.cos(a), z = -RR * Math.sin(a);
      bog.push(box(2.0, 1.6, 4.2, 0, RING_H + 0.9, 0).rotateY(a + Math.PI / 2).translate(x, 0, z));
      for (const d of [-1.3, 1.3]) bog.push(new THREE.CylinderGeometry(0.6, 0.6, 1.0, 14).rotateZ(Math.PI / 2).translate(0, RING_H + 0.6, d).rotateY(a).translate(x, 0, z));
    }
    upper.add(part(mergeG(bog), DARK, { edges: 25 }));
    // main frame: two long girders across the ring, front and rear beams, spokes to the bogie clusters
    const fr = [box(2 * RR + 8, 3.2, 1.8, -2, 6.4, 6.5), box(2 * RR + 8, 3.2, 1.8, -2, 6.4, -6.5), box(3.0, 3.2, 2 * RR * Math.sin(30 * D2R) + 4, RR - 1, 6.4, 0), box(3.0, 3.2, 2 * RR * Math.sin(30 * D2R) + 4, -RR + 1, 6.4, 0), box(6, 1.6, 13, 0, 7.2, 0)];
    for (const t of [-28, -17, 17, 28, 152, 163, 197, 208]) { const a = t * D2R; fr.push(beam(V3(RR * Math.cos(a), RING_H + 1.8, -RR * Math.sin(a)), V3(Math.sign(Math.cos(a)) * (RR - 2), 6.4, Math.sign(-Math.sin(a)) * 6.5), 1.2)); }
    upper.add(part(mergeG(fr), ORG, { edges: 25 }));
    upper.add(part(mergeG([box(3.2, 3.2, 1.8, FOOT[0], FOOT[1] - 1.2, BGAP), box(3.2, 3.2, 1.8, FOOT[0], FOOT[1] - 1.2, -BGAP), box(2.6, 2.6, 1.4, MFOOT[0], MFOOT[1] - 1.0, 4.2), box(2.6, 2.6, 1.4, MFOOT[0], MFOOT[1] - 1.0, -4.2)]), ORG2));   // boom and mast foot brackets
    // winch house, power pack, cab
    upper.add(part(box(14, 4.4, 9.5, -4, 10.2, 0), WHITE));
    upper.add(part(mergeG(Array.from({ length: 9 }, (_, i) => box(0.08, 3.2, 0.1, -10.2 + i * 0.4, 10.2, 4.8))), DARK, { edges: false, outline: false }));
    upper.add(part(mergeG([cylY(0.3, 12.4, 14.2, 12).translate(-8, 0, 2.5), cylY(0.3, 12.4, 14.2, 12).translate(-8, 0, -2.5)]), DARK, { edges: false }));
    upper.add(part(box(3.0, 2.8, 2.6, 9, 9.4, 9.0), WHITE), part(mergeG([box(0.06, 1.4, 2.2, 10.52, 9.8, 9.0), box(2.4, 1.4, 0.06, 9.1, 9.8, 10.32)]), GLASS, { edges: false }));
    upper.add(part(mergeG([box(2 * RR, 0.08, 1.0, -2, 8.05, 8.0), box(2 * RR, 0.08, 1.0, -2, 8.05, -8.0)]), GREY, { edges: false }));    // walkways
    // rear ballast frame and boxes: 96 boxes, 3,000 t
    upper.add(part(box(13, 1.4, 27, -RR - 1, 6.0, 0), ORG2));
    const balLayers = [0, 1, 2].map((j) => { const g = new THREE.Group(); upper.add(g); const bl = []; for (let i = 0; i < 4; i++) for (let k = 0; k < 8; k++) bl.push(box(2.9, 2.35, 3.1, -RR - 5.5 + i * 3.0, 0, -10.85 + k * 3.1)); g.add(part(mergeG(bl), BAL, { edges: 20 })); g.userData.y = 7.9 + j * 2.4; return g; });
    // mast and backstays
    const mast = new THREE.Group(); upper.add(mast); mast.position.set(MFOOT[0], MFOOT[1], 0); mast.rotation.z = MANG * D2R;
    mast.add(part(lattice(MLEN, 3.2, 8.4, 0, { panel: 5, endIn: 6, endTo: 0.45, endOut: 6 }), ORG, { edges: false }));
    mast.add(part(box(2.4, 2.4, 6, MLEN + 0.4, 0, 0), ORG2), part(mergeG(Array.from({ length: 6 }, (_, k) => cylZ(0.8, 0.24, MLEN + 1.2, 0.4, -1.25 + k * 0.5, 20))), DARK, { edges: false }));
    const stays = [2.6, -2.6].map((z) => ({ z, m: mkRod(upper, 0.3, GREY, 8) }));
    stays.forEach(({ z, m }) => rod(m, V3(MH[0] + 0.6, MH[1] - 0.6, z), V3(BSTAY[0], BSTAY[1], z)));
    upper.add(part(mergeG([box(2, 2.5, 1.2, BSTAY[0], BSTAY[1] - 1.5, 2.6), box(2, 2.5, 1.2, BSTAY[0], BSTAY[1] - 1.5, -2.6), box(1.4, BSTAY[1] - 7, 1.4, BSTAY[0], (BSTAY[1] + 7) / 2 - 1, 2.6), box(1.4, BSTAY[1] - 7, 1.4, BSTAY[0], (BSTAY[1] + 7) / 2 - 1, -2.6)]), ORG2));
    // main boom: twin legs, cross-braced, joint head
    const boom = new THREE.Group(); upper.add(boom); boom.position.set(FOOT[0], FOOT[1], 0);
    for (const z of [BGAP, -BGAP]) boom.add(part(lattice(BOOM, BW, BW, z, { panel: 5.2, endIn: 8, endTo: 0.4, endOut: 5, chord: 0.42 }), ORG, { edges: false }));
    const brace = []; for (let x = 12; x < BOOM - 8; x += 10.4) brace.push(beam(V3(x, BW / 2, BGAP - BW / 2), V3(x + 5.2, BW / 2, -BGAP + BW / 2), 0.3, true), beam(V3(x, BW / 2, -BGAP + BW / 2), V3(x + 5.2, BW / 2, BGAP - BW / 2), 0.3, true), beam(V3(x, -BW / 2, BGAP - BW / 2), V3(x, -BW / 2, -BGAP + BW / 2), 0.3, true));
    boom.add(part(mergeG(brace), ORG2, { edges: false }));
    boom.add(part(box(3.4, 2.8, 2 * BGAP + 2.2, BOOM + 0.9, 0, 0), ORG2));
    for (const zc of [BGAP, -BGAP]) boom.add(part(mergeG(Array.from({ length: 6 }, (_, k) => cylZ(1.25, 0.24, BOOM + 2.6, -0.6, zc - 1.2 + k * 0.48, 28))), DARK, { edges: false }));
    // hook block
    const hook = new THREE.Group(); sl.add(hook);
    for (const z of [1.9, -1.9]) {
      hook.add(part(box(2.6, 3.2, 2.2, 0, 1.6, z), RED));
      hook.add(part(mergeG(Array.from({ length: 5 }, (_, k) => cylZ(1.1, 0.16, 0, 2.7, z - 0.8 + k * 0.4, 24))), DARK, { edges: false }));
      hook.add(part(new THREE.TorusGeometry(0.8, 0.32, 10, 24, Math.PI * 1.45).rotateZ(Math.PI * 0.78).translate(0, -0.6, z), DARK, { edges: false }));
    }
    hook.add(part(box(1.0, 0.8, 6.0, 0, 0.6, 0), RED));
    const spreader = new THREE.Group(); sl.add(spreader);
    spreader.add(part(box(1.2, 1.4, 12.4, 0, 0, 0), WHITE), part(mergeG([box(0.7, 0.9, 0.5, 0, 0.9, 1.9), box(0.7, 0.9, 0.5, 0, 0.9, -1.9)]), WHITE));
    const slingMat = toon('#39404c');
    const slings = Array.from({ length: 4 }, () => mkRod(sl, 0.18, slingMat, 8));

    // ================= derrick A (moves) =================
    const derA = new THREE.Group(); root.add(derA);
    derA.add(part(derrickGeo(), DER, { edges: false }), part(mergeG(Array.from({ length: 4 }, (_, k) => cylZ(0.8, 0.25, 0, DH + 0.4, -0.6 + k * 0.4, 18))), DARK, { edges: false }));
    derA.add(part(mergeG([[2.4, 2.4], [2.4, -2.4], [-2.4, 2.4], [-2.4, -2.4]].map(([x, z]) => box(0.6, 0.8, 0.6, x, DH + 0.3, z))), DARK, { edges: false }));   // lifting lugs

    // ================= drums (move) =================
    const mkDrum = (mat) => {
      const g = new THREE.Group(); root.add(g);
      const v = new THREE.Group(); g.add(v);
      v.add(part(drumGeo(), mat, { edges: 40 }), part(skirtGeo(), DARK, { edges: 40 }));
      v.add(part(lathe([[RV - 0.3, 0], [RV + 0.5, 0], [RV + 0.5, 0.45], [RV - 0.3, 0.45], [RV - 0.3, 0]]), DARK, { edges: 40 }));     // base ring
      for (const z of [1, -1]) v.add(part(mergeG([new THREE.CylinderGeometry(0.55, 0.55, 1.3, 20).rotateX(Math.PI / 2).translate(0, TN, z * (RV + 0.6)), new THREE.CylinderGeometry(0.9, 0.9, 0.16, 20).rotateX(Math.PI / 2).translate(0, TN, z * (RV + 1.25))]), DARK, { edges: 30 }));
      v.add(part(box(1.6, 0.8, 1.6, RV + 0.6, 0.4, 0), DARK, { edges: 30 }));                                                    // tail lug
      v.add(part(mergeG([new THREE.CylinderGeometry(0.5, 0.5, 1.4, 18).rotateZ(Math.PI / 2).translate(RV + 0.6, 30, 0), new THREE.CylinderGeometry(0.85, 0.85, 0.18, 18).rotateZ(Math.PI / 2).translate(RV + 1.3, 30, 0)]).rotateY(2.4), STEEL, { edges: 30 }));   // overhead vapour nozzle
      v.add(part(mergeG([new THREE.CylinderGeometry(0.35, 0.35, 1.2, 16).rotateZ(Math.PI / 2).translate(RV + 0.5, 12, 0)]).rotateY(1.0), STEEL, { edges: 30 }));
      return g;
    };
    const drOld = mkDrum(OLD), drNew = mkDrum(NEWD);
    const cutRing = part(new THREE.TorusGeometry(RV + 0.05, 0.18, 8, 48).rotateX(Math.PI / 2), toon('#ff8a2a'), { edges: false }); root.add(cutRing);
    cutRing.position.set(XA, TABLE + 0.6, 0);

    // ================= drum laydown yard (slew -90): transporter and tailing crane =================
    const yardM = new THREE.Group(); root.add(yardM); yardM.rotation.y = -90 * D2R;
    yardM.add(part(mergeG(Array.from({ length: 22 }, (_, i) => box(1.2, 0.3, 14, R - 6 + i * 2.1, 0.15, 0))), MAT, { edges: 20 }));
    const spmt = new THREE.Group(); yardM.add(spmt);
    spmt.add(part(box(30, 0.8, 7.2, 0, 1.3, 0), toon('#e5e8ee')));
    spmt.add(part(mergeG(Array.from({ length: 14 }, (_, i) => [-2.5, 2.5].map((z) => new THREE.CylinderGeometry(0.45, 0.45, 0.9, 14).rotateX(Math.PI / 2).translate(-14 + i * 2.15, 0.45, z))).flat()), DARK, { edges: false }));
    spmt.add(part(mergeG([box(1.4, Y0 - RV - 1.5, 7, -10, 1.7 + (Y0 - RV - 1.7) / 2, 0), box(1.4, Y0 - RV - 1.5, 7, 9, 1.7 + (Y0 - RV - 1.7) / 2, 0)]), MAT, { edges: 20 }));   // saddles
    spmt.add(part(box(1.6, 1.4, 2.8, 15.6, 1.9, 0), toon('#e5e8ee')));
    const SPMT_X = R + 16;
    const tc = new THREE.Group(); yardM.add(tc);
    for (const z of [-2.8, 2.8]) tc.add(part(box(9.0, 1.4, 1.3, 0, 0.8, z), DARK), part(box(8.2, 0.6, 0.6, 0, 1.3, z * 0.8), GREY));
    tc.add(part(box(3.6, 0.9, 4.4, 0, 1.7, 0), GREY));
    tc.add(part(box(6.6, 2.2, 4.2, 1.4, 3.3, 0), TAIL), part(box(2.0, 2.0, 1.3, -1.0, 4.6, 2.3), WHITE), part(box(2.6, 2.6, 4.2, 5.0, 4.7, 0), BAL, { edges: 20 }));
    const TCP = V3(-2.0, 4.3, 0), TCT = V3(-12, 30, 0);
    const tcb = new THREE.Group(); tc.add(tcb); tcb.position.copy(TCP);
    const tcLen = TCT.distanceTo(TCP); tcb.rotation.z = Math.atan2(TCT.y - TCP.y, TCT.x - TCP.x);
    tcb.add(part(lattice(tcLen, 1.5, 1.7, 0, { panel: 2.4, endIn: 2.5, endTo: 0.5, endOut: 1.2, chord: 0.2, lace: 0.08 }), TAIL, { edges: false }));
    tcb.add(part(box(1.2, 1.2, 1.4, tcLen + 0.3, 0, 0), TAIL));
    const tHook = part(box(1.0, 1.4, 1.2, 0, 0, 0), RED); yardM.add(tHook);

    // ================= ropes, radius =================
    const MAXSEG = 140;
    const ropeMat = new THREE.LineBasicMaterial({ color: 0x20252e, transparent: true, opacity: 0.9 });
    const mkLines = (parent) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(MAXSEG * 6), 3)); const l = new THREE.LineSegments(g, ropeMat); l.frustumCulled = false; parent.add(l); return l; };
    const ropesSl = mkLines(sl), ropesYard = mkLines(yardM);
    function writeLines(l, segs) {
      const a = l.geometry.attributes.position; let k = 0;
      for (const [p, q] of segs) { if (k >= MAXSEG) break; a.setXYZ(2 * k, p.x, p.y, p.z); a.setXYZ(2 * k + 1, q.x, q.y, q.z); k++; }
      l.geometry.setDrawRange(0, 2 * k); a.needsUpdate = true;
    }
    const radius = new THREE.Group(); sl.add(radius);
    const rLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V3(0, 0.7, 0), V3(R, 0.7, 0)]), new THREE.LineDashedMaterial({ color: 0xe5482f, dashSize: 1.6, gapSize: 1.0 }));
    rLine.computeLineDistances(); radius.add(rLine);
    const arcPts = []; for (let k = 0; k <= 128; k++) { const a = (-90 + k / 128 * 180) * D2R; arcPts.push(V3(R * Math.cos(a), 0.6, -R * Math.sin(a))); }
    const arc = new THREE.Line(new THREE.BufferGeometry().setFromPoints(arcPts), new THREE.LineDashedMaterial({ color: 0x2f7de1, dashSize: 1.6, gapSize: 1.0 }));
    arc.computeLineDistances(); root.add(arc);

    // ================= shaded (realistic) mode =================
    const sun = scene.children.find((o) => o.isDirectionalLight);
    const hemi = scene.children.find((o) => o.isHemisphereLight);
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    sun.shadow.mapSize.set(4096, 4096);
    Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 0.5, far: 90 });
    sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
    sun.target.position.set(2.8, 0, 1.0); scene.add(sun.target);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(90, 90).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.22 }));
    ground.receiveShadow = true; ground.position.y = 0.001; scene.add(ground);
    const site = new THREE.Mesh(new THREE.CircleGeometry(10.5, 72).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xd9d3c7, roughness: 1, transparent: true, opacity: 0.55 }));
    site.position.set(2.8, -0.002, 0); site.receiveShadow = true; scene.add(site);
    const swap = []; const cache = new Map();
    const metalOf = (hex) => (['#cfd6df', '#b9c1cc', '#5d6573', '#39404c', '#dfe4ea'].includes(hex) ? 0.5 : ['#a7a39a', '#c9c6bf', '#9c7a52', '#8b7d6e'].includes(hex) ? 0 : 0.15);
    root.traverse((o) => {
      if (!o.isMesh) return;
      if (o.material === outlineMat) { swap.push({ o, kind: 'outline' }); return; }
      if (!o.material.isMeshToonMaterial) return;
      let std = cache.get(o.material);
      if (!std) {
        const t = o.material, hex = '#' + t.color.getHexString();
        std = new THREE.MeshStandardMaterial({ color: t.color, roughness: metalOf(hex) > 0.3 ? 0.42 : 0.7, metalness: metalOf(hex), transparent: t.transparent, opacity: t.opacity, side: t.side, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
        cache.set(o.material, std);
      }
      o.castShadow = true; o.receiveShadow = true;
      swap.push({ o, kind: 'mat', toon: o.material, std });
    });
    function setReal(on) {
      for (const s of swap) {
        if (s.kind === 'mat') s.o.material = on ? s.std : s.toon;
        else if (s.kind === 'outline') s.o.visible = !on;
      }
      lineMat.opacity = on ? 0.18 : 0.85;
      sun.castShadow = on; ground.visible = on; site.visible = false;
      sun.intensity = on ? 2.6 : 2.2; hemi.intensity = on ? 1.1 : 1.5;
      sun.position.set(on ? 9 : 4, on ? 16 : 8, on ? 8 : 6);
    }

    // ---------- pose ----------
    const tmp = V3(0, 0, 0);
    const show = { ropes: true, radius: true, real: true };
    const idleHook = keys([[50, TIP[1] - 9], [58, TOP + DH + RIGD], [106, GND + DH + RIGD], [114, 112], [120, 112], [128, TABLE + TN + RIGM], [208, Y0 + RIGM], [214, Y0 + RIGM + 12], [222, Y0 + RIGM + 12], [228, Y0 + RIGM],
      [306, TABLE + TN + RIGM], [312, TABLE + TN + RIGM + 10], [318, GND + DH + RIGD], [357, TOP + DH + RIGD], [360, TOP + DH + RIGD + 5]]);
    const lugAt = (ar, bx, by) => V3(bx + Math.sin(ar) * (RV + 0.6) - Math.cos(ar) * 0.4, by + Math.cos(ar) * (RV + 0.6) + Math.sin(ar) * 0.4, 0);
    function posDrum(g, d) { place(g, d.s, d.bx, d.by); g.children[0].rotation.z = Math.PI / 2 - d.a * D2R; }

    function pose() {
      const phi = state.phi[0];
      // set-up
      ringG.position.y = (1 - P(phi, 0, 6)) * 10; post.position.y = (1 - P(phi, 4, 10)) * 10;
      upper.visible = phi >= 10; upper.position.y = (1 - P(phi, 10, 20)) * 14;
      balLayers.forEach((g, j) => { const a = 20 + j * 4; g.visible = phi >= a; g.position.y = g.userData.y + (1 - P(phi, a, a + 5)) * 10; });
      mast.visible = stays[0].m.visible = stays[1].m.visible = phi >= 26; boom.visible = phi >= 30;
      const b = boomAng(phi) * D2R; boom.rotation.z = b;
      const bp = (x, y, z = 0) => V3(FOOT[0] + x * Math.cos(b) - y * Math.sin(b), FOOT[1] + x * Math.sin(b) + y * Math.cos(b), z);
      const tip = bp(BOOM + 2.6, -0.6);
      const s = slew(phi); sl.rotation.y = s * D2R;
      // derrick A
      const dp = derrickPose(phi); place(derA, dp.s, R, dp.y);
      // drums
      const od = oldDrum(phi), nd = newDrum(phi);
      posDrum(drOld, od); drOld.visible = phi < 216;
      posDrum(drNew, nd); drNew.visible = phi >= 216;
      cutRing.visible = phi >= 128 && phi < 137;
      // which load is on the hook
      const cur = phi < 110 || phi >= 310 ? 'der' : phi < 208 ? 'old' : 'new';
      const on = rigged(phi);
      const T = cur === 'old' ? trun(od) : cur === 'new' ? trun(nd) : null;
      let hookY;
      if (phi < 50) hookY = Math.max(tip.y - 9, 3);
      else if (on) hookY = cur === 'der' ? dp.y + DH + RIGD : T[1] + RIGM;
      else hookY = idleHook(phi);
      hookY = Math.min(hookY, tip.y - 5);
      const hx = phi < 50 ? tip.x : R;
      hook.position.set(hx, hookY, 0); hook.visible = phi >= 32;
      // rigging
      const drumRig = on && cur !== 'der', derRig = on && cur === 'der';
      spreader.visible = drumRig;
      if (drumRig) {
        const sy = T[1] + 7.5; spreader.position.set(R, sy, 0);
        rod(slings[0], V3(R, hookY - 0.9, 1.9), V3(R, sy + 1.3, 1.9)); rod(slings[1], V3(R, hookY - 0.9, -1.9), V3(R, sy + 1.3, -1.9));
        rod(slings[2], V3(R, sy - 0.7, 6.0), V3(T[0], T[1], RV + 1.1)); rod(slings[3], V3(R, sy - 0.7, -6.0), V3(T[0], T[1], -RV - 1.1));
      } else if (derRig) {
        const ty = dp.y + DH + 0.6;
        [[2.4, 2.4], [2.4, -2.4], [-2.4, 2.4], [-2.4, -2.4]].forEach(([x, z], k) => rod(slings[k], V3(R, hookY - 1.0, Math.sign(z) * 1.9), V3(R + x, ty, z)));
      }
      slings.forEach((m) => { m.visible = (drumRig || derRig) && show.ropes; });
      // transporter
      const spx = phi < 186 ? 80 * (1 - P(phi, 170, 182)) : phi < 216 ? 80 * P(phi, 208, 216) : phi < 240 ? 80 * (1 - P(phi, 216, 226)) : 80 * P(phi, 240, 248);
      spmt.visible = phi >= 170 && phi < 248; spmt.position.set(SPMT_X + spx, 0, 0);
      // tailing crane: follows the skirt lug while it holds the drum
      const yd = phi < 216 ? od : nd;
      const lug = lugAt(yd.a * D2R, yd.bx, yd.by);
      const tailOn = (phi >= 182 && phi < 207) || (phi >= 228 && phi < 266);
      tc.visible = phi >= 172 && phi < 296;
      const parkX = R + TN + 10;
      let tcRef;
      if (phi < 182) tcRef = parkX + 40 * (1 - P(phi, 172, 182)) + (lugAt(Math.PI / 2, R, YB).x + 2.5 - parkX) * P(phi, 176, 182);
      else if (tailOn) tcRef = lug.x + 2.5;
      else if (phi < 228) tcRef = lugAt(0, R + TN, Y0).x + 2.5;
      else tcRef = lugAt(Math.PI / 2, R, TY80 - TN).x + 2.5 + 30 * P(phi, 268, 292);
      const tcX = tcRef - TCT.x; tc.position.set(tcX, 0, 0);
      const tTip = V3(tcX + TCT.x - 0.3, TCT.y - 0.2, 0);
      const tHy = tailOn ? lug.y + 5.5 : 16;
      tHook.position.set(tTip.x, tHy, 0); tHook.visible = tc.visible;

      // ropes in the slewing frame
      const segs = [];
      if (show.ropes) {
        if (boom.visible) for (let k = 0; k < 6; k++) { const z = -1.25 + k * 0.5; segs.push([V3(MH[0] + 0.3, MH[1] + 1.2, z), bp(BOOM - 1, BW / 2 + 0.6, z * 1.6)]); }      // boom luffing ropes
        if (hook.visible) for (const zc of [1, -1]) for (let k = 0; k < 6; k++) {
          const zt = zc * BGAP - 1.2 + k * 0.48, zh = zc * 1.9 - 0.8 + k * 0.32, dx = k % 2 ? 1.0 : -1.0;
          segs.push([V3(tip.x + dx * 1.1, tip.y, zt), V3(hx + dx * 1.0, hookY + 2.7, zh)]);
        }
      }
      writeLines(ropesSl, segs);
      const segs2 = [];
      if (show.ropes && tc.visible) {
        for (const dz of [-0.3, 0.3]) segs2.push([V3(tTip.x, tTip.y, dz), V3(tTip.x, tHy + 0.7, dz)]);
        segs2.push([V3(tcX + 2.0, 7.4, 0.5), V3(tTip.x + 0.6, tTip.y + 0.6, 0.5)], [V3(tcX + 2.0, 7.4, -0.5), V3(tTip.x + 0.6, tTip.y + 0.6, -0.5)]);
        if (tailOn) segs2.push([V3(tTip.x, tHy - 0.7, 0), lug]);
      }
      writeLines(ropesYard, segs2);
      radius.visible = show.radius && phi >= 50; arc.visible = show.radius && phi >= 50;
    }

    const hide = (v) => { camera.getWorldDirection(tmp); return v.copy(camera.position).addScaledVector(tmp, -1); };
    const during = (a, b2, f) => (v) => { const p = state.phi[0]; return p >= a && p < b2 ? f(v) : hide(v); };
    const W_ = (o, x, y, z) => o.localToWorld(V3(x, y, z));
    const into = (v, w) => v.copy(w);
    return {
      root, pose,
      setLayer(key, on) { show[key] = on; if (key === 'real') setReal(on); },
      callouts: [
        { n: 1, name: 'Ring beam, 49.5 m dia.', at: during(2, 360, (v) => into(v, W_(ringG, -RR * 0.7, RING_H, RR * 0.7))) },
        { n: 2, name: 'Centre post', at: during(6, 30, (v) => into(v, W_(post, 0, 7.2, 2.2))) },
        { n: 3, name: 'Slewing platform on bogies', at: during(14, 360, (v) => into(v, W_(upper, RR * Math.cos(17 * D2R), RING_H + 1.8, -RR * Math.sin(17 * D2R)))) },
        { n: 4, name: 'Winches + power pack', at: during(14, 360, (v) => into(v, W_(upper, -4, 12.4, 4.8))) },
        { n: 5, name: `Counterweight ${CW.toLocaleString('en')} t`, at: during(22, 360, (v) => into(v, W_(upper, -RR - 1, 15, 12.4))) },
        { n: 6, name: 'Mast + backstays', at: during(28, 360, (v) => into(v, W_(mast, MLEN * 0.6, 1.6, 4.2))) },
        { n: 7, name: `Main boom (twin legs), ${BOOM} m`, at: during(34, 360, (v) => into(v, W_(boom, BOOM * 0.45, BW / 2, BGAP + BW / 2))) },
        { n: 8, name: 'Hook block', at: during(50, 360, (v) => into(v, W_(hook, 0, 1.6, 3.0))) },
        { n: 9, name: 'Derrick 740 t, 53 m', at: during(0, 360, (v) => into(v, W_(derA, 3.6, DH * 0.55, 3.6))) },
        { n: 10, name: 'Old drum 270 t', at: during(112, 214, (v) => into(v, W_(drOld.children[0], RV, 22, 0))) },
        { n: 11, name: 'New drum 448 t', at: during(216, 360, (v) => into(v, W_(drNew.children[0], RV, 22, 0))) },
        { n: 12, name: 'Coker structure + top deck', at: during(0, 360, (v) => into(v, W_(cok, X1, TOP, ZW))) },
        { n: 13, name: 'Drum support table', at: during(0, 360, (v) => into(v, W_(cok, X0, TABLE, ZW))) },
        { n: 14, name: 'Tailing crane (illustrative)', at: during(178, 290, (v) => into(v, W_(tcb, tcLen * 0.5, 0.8, 0.9))) },
        { n: 15, name: 'Transporter (SPMT)', at: during(174, 246, (v) => into(v, W_(spmt, 13, 1.7, 3.6))) },
        { n: 16, name: 'Spreader + top trunnions', at: during(130, 300, (v) => (spreader.visible ? into(v, W_(spreader, 0, 0.7, 6.2)) : hide(v))) },
      ],
      readouts: [
        { label: 'Now', value: ({ phi }) => S[stepOf(phi)].n },
        { label: 'Radius', value: ({ phi }) => (phi < 50 ? `boom at ${Math.round(boomAng(phi))}°` : `${R} m · boom ${BOOM} m at ${BETA.toFixed(0)}°`) },
        { label: 'Hook loads', value: ({ phi }) => { const m = Math.round(mainLoad(phi)), t = Math.round(tailLoad(phi)); return m < 1 && t < 1 ? 'unloaded' : t > 0 ? `${loadName(phi)}: main ${m} t · tail ${t} t` : { text: `${loadName(phi)}: main ${m} t`, cls: 'on' }; } },
        { label: 'Load moment', value: ({ phi }) => { const m = moment(phi); return m < 1 ? '0 tm' : { text: `${Math.round(m / 100) * 100} tm · ${Math.round(m / 2100)} % of 210,000`, cls: m > 40000 ? 'hot' : 'on' }; } },
        { label: 'Slew', value: ({ phi }) => `${Math.round(slew(phi))}°` },
      ],
    };
  },
};
