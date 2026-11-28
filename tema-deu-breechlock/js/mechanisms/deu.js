/* =========================================================================
   Mechanism: assembling a TEMA DEU shell and tube heat exchanger with a
   breech-lock (screw plug) channel closure.
     D = special high-pressure closure: here a threaded lock ring in a forged channel barrel
     E = one-pass shell, with a welded dished rear head
     U = U-tube bundle: one tubesheet, every tube bent back on itself
   Drawn as a typical H-H arrangement, simplified: inner bolts in the lock ring push rods,
   the internal partition and the tubesheet onto the tubesheet gasket; outer bolts push a
   compression ring onto the diaphragm gasket under the cover plate. Makers differ in detail.
   Driver variable theta = build progress in degrees, 360 = one full build.
   Scene units: x along the axis, 1 unit is roughly 0.5 m; the length is drawn short.
   ========================================================================= */
import { HUES, smooth } from '../kit.js';

// ---------- dimensions (scene units) ----------
const K = 0.8;               // whole unit drawn shorter along its axis (root.scale.x)
const RSI = 0.54, RSO = 0.57;            // shell bore / outside
const RCH = 0.6;             // channel chamber bore (tubesheet sits here, on a shoulder down to the shell bore)
const RSEAT = 0.66;          // cover seat bore (diaphragm gasket shoulder down to RCH)
const RTH = 0.72;            // threaded mouth bore
const RBO = 0.92;            // channel barrel outside
const X_MOUTH = -1.78, X_SEAT = -1.12, X_TS = 0;     // barrel mouth, cover seat shoulder, tubesheet shoulder
const BX = -6.6;             // where the bundle is built, in front of the barrel mouth
const XB = 4.2;              // where the straight legs end and the U-bends start
const BAFFLES = [0.7, 1.35, 2.0, 2.65, 3.3, 3.95];
const BAFFLE_R = 0.525, BAFFLE_CUT = 0.26;
const cutTop = (k) => (BAFFLES.length - 1 - k) % 2 === 1;
const RODS = [[0.17, 0.44], [0.17, -0.44], [-0.17, 0.44], [-0.17, -0.44]];
const LOCK_TURNS = 4, LOCK_TRAVEL = 0.8;
const R_INNER = 0.52, R_OUTER = 0.625;   // inner and outer bolt circles in the lock ring

// ---------- U-tube layout: row +j pairs with row -j, bend radius = |y| ----------
const PITCH = 0.1;
const U_ROWS = [];           // [{ j, a, zs: [] }] innermost first
for (let j = 1; j <= 5; j++) {
  const a = j * PITCH * 0.866, zs = [];
  for (let i = -6; i <= 6; i++) {
    const z = i * PITCH + (j & 1 ? PITCH / 2 : 0);
    if (Math.hypot(a, z) < 0.45 && !RODS.some(([y, rz]) => Math.hypot(a - Math.abs(y), z - rz) < 0.06)) zs.push(z);
  }
  U_ROWS.push({ j, a, zs });
}
const NU = U_ROWS.reduce((n, r) => n + r.zs.length, 0);

// ---------- the build schedule ----------
const S = [
  { n: 'Tubesheet stood up', a: 0, b: 12, parts: 1 },
  { n: 'Tie rods screwed in', a: 12, b: 24, parts: 4 },
  { n: 'Baffles + spacers on', a: 24, b: 64, parts: 6 + 24 },
  { n: 'U-tubes slid in', a: 64, b: 120, parts: NU },
  { n: 'Shell + channel set down', a: 120, b: 140, parts: 1 },
  { n: 'Tubesheet gasket placed', a: 140, b: 150, parts: 1 },
  { n: 'Bundle pushed home', a: 150, b: 190, parts: 0 },
  { n: 'Internal partition in', a: 190, b: 212, parts: 1 },
  { n: 'Diaphragm gasket in', a: 212, b: 224, parts: 1 },
  { n: 'Cover plate in', a: 224, b: 238, parts: 1 },
  { n: 'Push rods in', a: 238, b: 248, parts: 12 },
  { n: 'Compression ring on', a: 248, b: 260, parts: 1 },
  { n: 'Lock ring screwed in', a: 260, b: 300, parts: 1 },
  { n: 'Inner bolts tightened', a: 300, b: 322, parts: 12 },
  { n: 'Outer bolts tightened', a: 322, b: 342, parts: 20 },
  { n: 'Ready for service', a: 342, b: 360, parts: 0 },
];
const TOTAL_PARTS = S.reduce((n, s) => n + s.parts, 0);
const stepOf = (phi) => { let k = 0; for (let j = 0; j < S.length; j++) if (phi >= S[j].a) k = j; return k; };
const partsIn = (phi) => S.reduce((n, s) => n + s.parts * smooth(s.a, s.b, phi), 0);
const C = { bundle: HUES.ochre, insert: HUES.blue, inside: HUES.red, lock: HUES.grey };

export default {
  id: 'deu',
  meta: {
    pageTitle: 'How a TEMA DEU Breech-Lock Exchanger Is Assembled',
    fig: 'Fig. 04',
    caption: 'TEMA DEU · breech-lock (screw plug) closure · U-tube bundle',
    title: 'How a <em>breech-lock</em> exchanger goes together',
    lede: 'D: a high-pressure closure, here a threaded lock ring in a forged channel. E: a one-pass shell. U: a U-tube bundle. A typical H-H arrangement, simplified (makers differ in detail), drawn shorter than real.',
    titleBlock: { title: 'DEU breech-lock', dwg: 'HX-DEU-004', scale: 'NTS' },
    alt: 'Interactive 3D assembly of a TEMA DEU breech-lock heat exchanger',
    layout: 'sheet',
  },
  cycle: 360,
  start: 2,
  phases: [
    { name: 'Build the bundle', nick: 'stack', list: 'Bundle', short: 'BUNDLE', key: 'U-tube bundle', color: C.bundle,
      text: 'The bundle starts at its only tubesheet. Tie rods screw in, baffles slide on with spacers between them, then the U-tubes go in row by row from the bend end, both legs at once, because a bend cannot pass through a hole. With no second tubesheet each tube is free to grow when it gets hot.' },
    { name: 'Into the shell', nick: 'slide', list: 'Insert', short: 'INSERT', key: 'Shell + insertion', color: C.insert,
      text: 'Shell and channel arrive as one piece: the channel barrel is forged and welded to the shell, so there is no body flange to leak and the tube-side nozzles never need unbolting. A gasket goes onto the shoulder deep inside the barrel, and the bundle is pushed in through the threaded mouth until the tubesheet lands on it.' },
    { name: 'Channel internals', nick: 'fill', list: 'Internals', short: 'INTERNALS', key: 'Channel internals', color: C.inside,
      text: 'Everything else goes in through the mouth. The internal partition sits against the tubesheet and splits the channel into an inlet chamber below and an outlet chamber above. Then the diaphragm gasket on its shoulder, the cover plate, twelve push rods through the cover, and the compression ring on the cover rim.' },
    { name: 'Lock up', nick: 'screw', list: 'Lock', short: 'LOCK UP', key: 'Lock ring + bolts', color: C.lock,
      text: 'The lock ring screws into the thread in the barrel mouth and takes the whole pressure end load, so the gaskets only have to seal. Inner bolts in the ring drive the push rods, partition and tubesheet onto the tubesheet gasket; outer bolts drive the compression ring onto the diaphragm gasket. Both sets can be retightened while the unit runs.' },
  ],
  bounds: () => [0, 120, 190, 260],
  instances: { count: 1, label: 'Exchanger', short: 'HX', offset: [0] },
  driver: {
    inputLabel: 'Crew pace',
    inputHint: 'How fast the fitters work, in build steps per minute.',
    input: 0.35,
    target: (x) => 4 + 26 * x,
    inputFormat: (x) => `${Math.round(4 + 26 * x)} steps/min`,
    inertia: 2,
    degPerSec: (spm) => (spm / 60) * (360 / S.length),
  },
  speeds: [4, 2, 1],
  speed: 2,
  gauge: { max: 100, minor: 5, major: 20, label: 'ASSEMBLED · %', unit: '%',
    value: (s) => (100 * partsIn(s.phi[0])) / TOTAL_PARTS, readout: (v) => Math.round(v) },
  plot: { label: 'Parts in place vs build progress', x: (phi) => phi / 360, y: (phi) => partsIn(phi),
    yUnit: 'parts', xTicks: ['start', 'progress', 'done'], yMin: TOTAL_PARTS },
  chart: {
    label: 'Build chart',
    note: 'Drag to scrub through the build. Each tick is one step.',
    markers: S.filter((s) => ![0, 120, 190, 260].includes(s.a)).map((s) => ({ at: s.a, kind: 'tick' })),
  },
  layers: [{ key: 'shell', label: 'Shell + barrel', on: true }, { key: 'flow', label: 'Flow', on: true }],
  actions: [
    { label: 'Explode', run: () => window.__sheet?.jumpTo(1, -1) },
    { label: 'Assembled', run: () => window.__sheet?.jumpTo(352, 0) },
  ],
  view: { target: [-0.6, 0, 0], dir: [-0.6, 0.5, 1], radius: 5.0, radiusFigure: 4.9, radiusCompact: 5.9, minDist: 4, maxDist: 60,
    box: [[-5.45, -1.15, -0.95], [4.1, 1.05, 0.95]] },
  compactCallouts: [1, 2, 3, 5, 7, 8],

  build(kit, { state }) {
    const { THREE, part, ghost, M, xCyl, scene, camera, stream, markLine, lineMat } = kit;
    const root = new THREE.Group();
    root.scale.x = K;
    scene.add(root);
    const glassBits = [];

    // ---------- geometry helpers ----------
    const at = (geo, x) => geo.translate(x, 0, 0);
    const cylX = (r, x0, x1, seg = 48, open = false) => at(xCyl(r, x1 - x0, seg, open), (x0 + x1) / 2);
    function extrudeX(shape, x0, x1, seg = 48) {
      const g = new THREE.ExtrudeGeometry(shape, { depth: x1 - x0, bevelEnabled: false, curveSegments: seg });
      g.rotateY(Math.PI / 2);
      return at(g, x0);
    }
    function annulus(rIn, rOut, x0, x1, seg = 64) {
      const s = new THREE.Shape(); s.absarc(0, 0, rOut, 0, Math.PI * 2, false);
      const h = new THREE.Path(); h.absarc(0, 0, rIn, 0, Math.PI * 2, true); s.holes.push(h);
      return extrudeX(s, x0, x1, seg);
    }
    function holedDisc(rOut, x0, x1, holes) {            // plate with a ring of bolt or rod holes
      const s = new THREE.Shape(); s.absarc(0, 0, rOut, 0, Math.PI * 2, false);
      for (const [y, z, r] of holes) { const h = new THREE.Path(); h.absarc(-z, y, r, 0, Math.PI * 2, true); s.holes.push(h); }
      return extrudeX(s, x0, x1, 48);
    }
    function baffleGeo(top) {
      const s = new THREE.Shape(), r = BAFFLE_R, a = Math.asin(BAFFLE_CUT / r);
      if (top) { s.moveTo(r * Math.cos(a), BAFFLE_CUT); s.absarc(0, 0, r, a, Math.PI - a, true); }
      else { s.moveTo(r * Math.cos(a), -BAFFLE_CUT); s.absarc(0, 0, r, -a, Math.PI + a, false); }
      s.closePath();
      return extrudeX(s, -0.015, 0.015, 48);
    }
    function dish(r, depth, x0) {
      const g = new THREE.SphereGeometry(r, 40, 12, 0, Math.PI * 2, 0, Math.PI / 2);
      g.rotateZ(-Math.PI / 2); g.scale(depth / r, 1, 1);
      return at(g, x0);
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
    const circle = (n, r, f) => Array.from({ length: n }, (_, k) => { const a = (k + 0.5) / n * Math.PI * 2; return f(r * Math.cos(a), r * Math.sin(a)); });
    const boltRing = (n, r, x0, x1, rb = 0.022, mat = M.dark) => part(merge(circle(n, r, (y, z) => cylX(rb, x0, x1, 8).translate(0, y, z))), mat, { edges: false });
    function glass(geo, parent, threshold = 30) {
      const m = new THREE.Mesh(geo, M.glass); m.renderOrder = 2;
      const gh = ghost(geo, threshold);
      parent.add(m, gh); glassBits.push(m, gh);
    }
    function nozzle(x, up, rIn, parent) {
      const sgn = up ? 1 : -1, len = 1.02 - rIn;
      parent.add(part(new THREE.CylinderGeometry(0.11, 0.11, len, 28).scale(1 / K, 1, 1).translate(x, sgn * (rIn + len / 2), 0), M.steel));
      parent.add(part(new THREE.CylinderGeometry(0.19, 0.19, 0.05, 32).scale(1 / K, 1, 1).translate(x, sgn * 1.045, 0), M.steel));
    }
    function helix(r, x0, x1, turns) {                   // the thread, drawn as an ink helix
      const pts = [];
      for (let k = 0; k <= turns * 40; k++) { const a = k / 40 * Math.PI * 2; pts.push(new THREE.Vector3(x0 + (x1 - x0) * k / (turns * 40), r * Math.cos(a), r * Math.sin(a))); }
      return new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lineMat);
    }

    // ================= U-tube bundle (built at BX, pushed home to 0) =================
    const bundle = new THREE.Group();
    bundle.position.x = BX;
    root.add(bundle);
    const ts = part(cylX(RCH - 0.006, -0.06, 0.06, 64), M.alloy);
    bundle.add(ts);
    const rods = part(merge(RODS.map(([y, z]) => cylX(0.016, 0.06, 4.0, 10).translate(0, y, z))), M.dark, { edges: false });
    bundle.add(rods);
    const baffles = BAFFLES.map((x, k) => {
      const g = new THREE.Group();
      g.add(part(baffleGeo(cutTop(k)), M.valve));
      const prev = k === 0 ? 0.06 : BAFFLES[k - 1] + 0.015;
      g.add(part(merge(RODS.map(([y, z]) => cylX(0.036, prev - x, -0.015, 12).translate(0, y, z))), M.dark, { edges: false }));
      g.position.x = x;
      bundle.add(g);
      return g;
    });
    function uTube(a, z) {
      const path = new THREE.CurvePath();
      path.add(new THREE.LineCurve3(new THREE.Vector3(-0.06, a, z), new THREE.Vector3(XB, a, z)));
      const arc = [];
      for (let k = 0; k <= 16; k++) { const t = k / 16 * Math.PI; arc.push(new THREE.Vector3(XB + a * Math.sin(t), a * Math.cos(t), z)); }
      path.add(new THREE.CatmullRomCurve3(arc));
      path.add(new THREE.LineCurve3(new THREE.Vector3(XB, -a, z), new THREE.Vector3(-0.06, -a, z)));
      return new THREE.TubeGeometry(path, 48, 0.025, 6, false);
    }
    const uGroups = U_ROWS.map((r) => {
      const g = part(merge(r.zs.map((z) => uTube(r.a, z))), M.copper, { edges: false });
      bundle.add(g);
      return g;
    });

    // ================= shell with welded head, forged channel barrel welded on =================
    const shell = new THREE.Group();
    root.add(shell);
    glass(cylX(RSO, 0.3, 4.75, 64, true), shell);
    glass(dish(RSO, 0.32, 4.75), shell, 60);
    nozzle(4.25, true, RSO - 0.02, shell);       // shell-side inlet
    nozzle(0.45, false, RSO - 0.02, shell);      // shell-side outlet
    function saddleGeo(x) {
      const s = new THREE.Shape(), w = 0.5, yb = -1.08, yc = -Math.sqrt(RSO * RSO - w * w);
      s.moveTo(-w, yb); s.lineTo(w, yb); s.lineTo(w, yc);
      s.absarc(0, 0, RSO, Math.atan2(yc, w), Math.atan2(yc, -w), true);
      s.closePath();
      return extrudeX(s, x - 0.07, x + 0.07, 32);
    }
    for (const x of [1.0, 3.7]) {
      shell.add(part(saddleGeo(x), M.dark));
      shell.add(part(new THREE.BoxGeometry(0.3, 0.04, 1.14).translate(x, -1.1, 0), M.dark));
    }
    // the channel barrel: one forging, stepped bores from the threaded mouth down to the shell
    glass(cylX(RBO, X_MOUTH, -0.04, 72, true), shell);
    // tapered weld neck: the forging necks down to the shell and is welded on (no body flange)
    glass(new THREE.CylinderGeometry(RBO, RSO, 0.34, 72, 1, true).rotateZ(Math.PI / 2).translate(0.13, 0, 0), shell);
    const weld = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(circle(72, RSO + 0.004, (y, z) => new THREE.Vector3(0.3, y, z))), lineMat);
    shell.add(weld); glassBits.push(weld);
    shell.add(part(annulus(RTH, RBO, X_MOUTH, X_MOUTH + 0.06), M.steel));       // mouth face
    shell.add(part(annulus(RSI, RCH, X_TS, X_TS + 0.05), M.dark));              // tubesheet shoulder
    shell.add(part(annulus(RCH, RSEAT, X_SEAT, X_SEAT + 0.05), M.dark));        // cover seat shoulder
    shell.add(part(annulus(RSEAT, RTH, -1.3, X_SEAT), M.dark, { edges: 60 }));  // step up to the thread
    const thread = helix(RTH, X_MOUTH + 0.06, -1.3, 9);
    shell.add(thread); glassBits.push(thread);
    nozzle(-0.6, false, RBO - 0.02, shell);      // tube-side inlet, into the lower chamber
    nozzle(-0.6, true, RBO - 0.02, shell);       // tube-side outlet, from the upper chamber

    // ================= channel internals, all loaded through the mouth =================
    const tsGasket = part(annulus(RSI + 0.005, RCH - 0.004, -0.075, -0.06), M.rubber, { edges: false });
    root.add(tsGasket);
    const partition = new THREE.Group();          // internal partition: pass plate plus a bearing ring
    partition.add(part(new THREE.BoxGeometry(0.98, 0.03, 2 * RCH - 0.02).translate(-0.57, 0, 0), M.valve));
    partition.add(part(annulus(0.44, RCH - 0.01, -1.06, -1.0), M.valve));
    partition.add(part(new THREE.BoxGeometry(0.012, 0.03, 2 * RCH - 0.02).translate(-0.07, 0, 0), M.rubber, { edges: false }));   // partition gasket
    root.add(partition);
    const dGasket = part(annulus(RCH + 0.005, RSEAT - 0.006, X_SEAT - 0.015, X_SEAT), M.rubber, { edges: false });
    root.add(dGasket);
    const coverHoles = circle(12, R_INNER, (y, z) => [y, z, 0.035]);
    const cover = part(holedDisc(RSEAT - 0.008, -1.24, X_SEAT - 0.015, coverHoles), M.steel);
    root.add(cover);
    const pushRods = boltRing(12, R_INNER, -1.32, -1.06, 0.028, M.valve);
    root.add(pushRods);
    const comp = part(annulus(0.575, RSEAT - 0.01, -1.3, -1.24), M.alloy);
    root.add(comp);
    // lock ring: threaded outside, bolt holes on two circles, a red mark to show it turning
    const lock = new THREE.Group();
    const ringHoles = [...circle(12, R_INNER, (y, z) => [y, z, 0.026]), ...circle(20, R_OUTER, (y, z) => [y, z, 0.024])];
    lock.add(part(holedDisc(RTH - 0.006, X_MOUTH - 0.02, -1.3, ringHoles), M.alloy));
    lock.add(helix(RTH - 0.004, X_MOUTH, -1.32, 9));
    const mark = markLine(0.22, 0.27); mark.position.x = X_MOUTH - 0.025;
    lock.add(mark);
    root.add(lock);
    const innerBolts = boltRing(12, R_INNER, X_MOUTH - 0.2, -1.31, 0.024);
    const outerBolts = boltRing(20, R_OUTER, X_MOUTH - 0.2, -1.29, 0.022);
    root.add(innerBolts, outerBolts);

    // ================= flow once in service =================
    const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
    const tubeFlow = stream([V(-0.6, -1.1), V(-0.6, -0.5), V(-0.3, -0.3), V(1.5, -0.3), V(3.5, -0.3), V(XB, -0.3),
      V(XB + 0.3, 0), V(XB, 0.3), V(3.5, 0.3), V(1.5, 0.3), V(-0.3, 0.3), V(-0.6, 0.5), V(-0.6, 1.1)],
    HUES.blue, { count: 70, size: 6, parent: root });
    const zig = [V(4.25, 1.1, 0.3), V(4.25, 0.35, 0.3)];
    for (let k = BAFFLES.length - 1; k >= 0; k--) {
      const y = cutTop(k) ? 0.4 : -0.4;
      zig.push(V(BAFFLES[k] + 0.25, 0, 0.3), V(BAFFLES[k], y, 0.3));
    }
    zig.push(V(0.45, -0.1, 0.3), V(0.45, -1.1, 0.3));
    const shellFlow = stream(zig, HUES.red, { count: 70, size: 6, parent: root });
    for (const f of [tubeFlow, shellFlow]) f.mat.depthTest = false;

    // ---------- pose ----------
    let last = null;
    const show = (o, phi, a) => { o.visible = phi >= a; };
    const lockP = (phi) => smooth(260, 300, phi);
    function pose(theta) {
      const phi = state.phi[0];
      const P = (a, b) => smooth(a, b, phi);
      // phase 1: bundle
      ts.position.y = (1 - P(0, 12)) * 1.0;
      show(rods, phi, 12); rods.position.x = (1 - P(12, 24)) * 1.3;
      baffles.forEach((g, k) => { const a = 24 + k * 6, x = BAFFLES[k]; show(g, phi, a); g.position.x = x + (1 - P(a, a + 10)) * (4.4 - x); });
      uGroups.forEach((g, k) => { const a = 64 + k * 10; show(g, phi, a); g.position.x = (1 - P(a, a + 14)) * 4.4; });
      // phase 2
      show(shell, phi, 120); shell.position.y = (1 - P(120, 140)) * 1.6;
      show(tsGasket, phi, 140); tsGasket.position.x = -(1 - P(140, 150)) * 2.4;
      bundle.position.x = BX * (1 - P(150, 190));
      // phase 3: everything through the mouth, from the front
      show(partition, phi, 190); partition.position.x = -(1 - P(190, 210)) * 1.9;
      show(dGasket, phi, 212); dGasket.position.x = -(1 - P(212, 222)) * 1.4;
      show(cover, phi, 224); cover.position.x = -(1 - P(224, 236)) * 1.4;
      show(pushRods, phi, 238); pushRods.position.x = -(1 - P(238, 247)) * 1.0;
      show(comp, phi, 248); comp.position.x = -(1 - P(248, 258)) * 1.2;
      // phase 4: screw the lock ring in, then the bolts
      const lp = lockP(phi);
      show(lock, phi, 260); lock.position.x = -(1 - lp) * LOCK_TRAVEL; lock.rotation.x = -(1 - lp) * LOCK_TURNS * Math.PI * 2;
      show(innerBolts, phi, 300); innerBolts.position.x = -(1 - P(300, 318)) * 0.5;
      show(outerBolts, phi, 322); outerBolts.position.x = -(1 - P(322, 340)) * 0.5;
      const on = state.layers.flow ? P(344, 350) : 0;
      for (const f of [tubeFlow, shellFlow]) { f.mat.opacity = on * 0.9; f.points.visible = on > 0.01; }
      let d = last == null ? 0 : theta - last;
      if (Math.abs(d) > 90) d = 0;
      last = theta;
      if (on > 0.01) { tubeFlow.advance(d * 0.012); shellFlow.advance(d * 0.009); }
    }

    const tmp = new THREE.Vector3();
    const hide = (v) => { camera.getWorldDirection(tmp); return v.copy(camera.position).addScaledVector(tmp, -1); };
    const when = (a, f) => (v) => (state.phi[0] >= a + 4 ? f(v) : hide(v));
    const seal = (phi, a, b) => (phi >= b ? { text: 'seated', cls: 'on' } : phi >= a ? 'tightening' : 'loose');

    return {
      root,
      pose,
      setLayer(key, on) { if (key === 'shell') glassBits.forEach((o) => { o.visible = on; }); },
      callouts: [
        { n: 1, name: 'Threaded lock ring', at: when(260, (v) => lock.localToWorld(v.set(X_MOUTH - 0.02, 0.5, 0.45))) },
        { n: 2, name: 'Outer bolts', at: when(322, (v) => outerBolts.localToWorld(v.set(X_MOUTH - 0.2, -R_OUTER * 0.7, R_OUTER * 0.7))) },
        { n: 3, name: 'Inner bolts + push rods', at: when(238, (v) => pushRods.localToWorld(v.set(-1.15, R_INNER * 0.26, R_INNER * 0.97))) },
        { n: 4, name: 'Compression ring', at: when(248, (v) => comp.localToWorld(v.set(-1.27, -0.62, 0.05))) },
        { n: 5, name: 'Cover plate + diaphragm gasket', at: when(224, (v) => cover.localToWorld(v.set(-1.18, -0.3, 0.55))) },
        { n: 6, name: 'Internal partition', at: when(190, (v) => partition.localToWorld(v.set(-0.5, 0, 0.55))) },
        { n: 7, name: 'Tubesheet + gasket', at: when(0, (v) => ts.localToWorld(v.set(0, 0.56, 0.15))) },
        { n: 8, name: 'Forged channel barrel', at: when(120, (v) => shell.localToWorld(v.set(-0.9, 0.62, 0.66))) },
        { n: 9, name: 'Shell (E)', at: when(120, (v) => shell.localToWorld(v.set(2.4, 0.45, 0.35))) },
        { n: 10, name: 'U-tubes', at: when(74, (v) => uGroups[0].localToWorld(v.set(XB + 0.08, 0.04, 0.05))) },
        { n: 11, name: 'Baffles', at: when(28, (v) => baffles[0].localToWorld(v.set(0, -0.32, 0.38))) },
        { n: 12, name: 'Welded rear head', at: when(120, (v) => shell.localToWorld(v.set(4.95, 0.25, 0.3))) },
      ],
      readouts: [
        { label: 'Step', value: ({ phi }) => `${stepOf(phi) + 1} of ${S.length}` },
        { label: 'Now', value: ({ phi }) => S[stepOf(phi)].n },
        { label: 'Lock ring', value: ({ phi }) => { const p = lockP(phi); return phi < 260 ? 'out' : p >= 0.999 ? { text: 'home', cls: 'on' } : `${(p * LOCK_TURNS).toFixed(1)} of ${LOCK_TURNS} turns`; } },
        { label: 'Seals', value: ({ phi }) => { const a = seal(phi, 300, 318), b = seal(phi, 322, 340);
          if (phi >= 340) return { text: 'both seated', cls: 'on' };
          return phi >= 318 ? `tubesheet seated · cover ${b === 'loose' ? 'loose' : 'tightening'}` : phi >= 300 ? 'tubesheet tightening' : 'loose'; } },
      ],
    };
  },
};
