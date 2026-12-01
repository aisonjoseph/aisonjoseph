/* =========================================================================
   Mechanism: assembling a TEMA DEU shell and tube heat exchanger with a
   breech-lock (screw plug) channel closure, H-H type (high pressure on both sides).
     D = special high-pressure closure: threaded lock ring in a forged channel
     E = one-pass shell, welded dished rear head
     U = U-tube bundle, one internal tubesheet
   The closure follows the "known Breech Lock end closure" described in US 4,750,554 and the
   prior art of US 2009/0133862 A1:
     - internal tubesheet sealed on a shoulder in the channel (tubesheet gasket = joint 6)
     - partition box: partition ring with welded pass plates, gasket to the tubesheet, bolted
       partition cover, gland packing sealing the inlet compartment
     - diaphragm (the pressure seal) whose tongue seats the diaphragm gasket in a groove in the
       channel shoulder ahead of the threads, backed by a diaphragm vacuum support
     - loose inner and outer compression rings behind the diaphragm
     - channel cover backing the diaphragm, its larger-diameter portion entering the outer
       compression ring, its body inside the lock ring
     - threaded lock ring (ACME / buttress, continuous) carrying both push-bolt rows:
       outer row -> outer compression ring -> diaphragm tongue -> diaphragm gasket
       inner row -> push rods through the cover -> inner compression ring -> diaphragm ->
                    vacuum support -> partition ring -> partition gasket -> tubesheet joint
     - end thrust: diaphragm -> cover -> outer compression ring -> lock ring -> channel threads
     - cover and lock ring go in together on a fixture; the ring turns, the cover does not
   Bolt counts and proportions are illustrative. Driver theta = build progress, 360 = one build.
   ========================================================================= */
import { HUES, smooth } from '../kit.js';

// ---------- dimensions (scene units, x along the axis, front of the unit at -x) ----------
const K = 0.8;               // whole unit drawn shorter along its axis (root.scale.x)
const RSI = 0.54, RSO = 0.57;            // shell bore / outside
const RCH = 0.6;             // channel chamber bore; tubesheet shoulder steps down to RSI at x = 0
const RSEAT = 0.66;          // bore ahead of the diaphragm gasket shoulder (at X_SEAT)
const RTH = 0.72;            // threaded bore
const RBO = 0.92;            // channel forging outside
const X_MOUTH = -1.9, X_THREAD_IN = -1.34, X_SEAT = -1.12;
const BX = -6.65;            // where the bundle is built, in front of the channel mouth
const TS0 = -0.14, TS1 = -0.012;         // tubesheet faces (bundle frame); joint gasket from TS1 to 0
const XB = 4.2;              // straight legs end, U-bends start
const BAFFLES = [0.7, 1.35, 2.0, 2.65, 3.3, 3.95];
const BAFFLE_R = 0.525, BAFFLE_CUT = 0.26;
const cutTop = (k) => (BAFFLES.length - 1 - k) % 2 === 1;
const RODS = [[0.17, 0.44], [0.17, -0.44], [-0.17, 0.44], [-0.17, -0.44]];
const LOCK_TURNS = 4, LOCK_TRAVEL = 0.8;
const R_LOCK_ID = 0.42, R_INNER = 0.47, R_OUTER = 0.63;   // lock ring bore < inner row < outer row < thread

// ---------- U-tube layout: row +j pairs with row -j, bend radius = |y| ----------
const PITCH = 0.1;
const U_ROWS = [];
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
  { n: 'Tubesheet stood up', a: 0, b: 10, parts: 1 },
  { n: 'Tie rods screwed in', a: 10, b: 20, parts: 4 },
  { n: 'Baffles + spacers on', a: 20, b: 55, parts: 6 + 24 },
  { n: 'U-tubes slid in', a: 55, b: 110, parts: NU },
  { n: 'Shell + channel set down', a: 110, b: 126, parts: 1 },
  { n: 'Tubesheet gasket placed', a: 126, b: 134, parts: 1 },
  { n: 'Bundle pushed home', a: 134, b: 168, parts: 0 },
  { n: 'Partition box in', a: 168, b: 186, parts: 2 },
  { n: 'Inlet gland packed', a: 186, b: 194, parts: 1 },
  { n: 'Partition cover bolted', a: 194, b: 208, parts: 1 },
  { n: 'Vacuum support in', a: 208, b: 216, parts: 1 },
  { n: 'Diaphragm gasket in', a: 216, b: 224, parts: 1 },
  { n: 'Diaphragm in', a: 224, b: 236, parts: 1 },
  { n: 'Compression rings in', a: 236, b: 254, parts: 2 },
  { n: 'Cover + lock ring in', a: 254, b: 300, parts: 2 },
  { n: 'Inner bolts + push rods', a: 300, b: 322, parts: 24 },
  { n: 'Outer bolts tightened', a: 322, b: 342, parts: 20 },
  { n: 'Ready for service', a: 342, b: 360, parts: 0 },
];
const PH = [0, 110, 168, 254];
const TOTAL_PARTS = S.reduce((n, s) => n + s.parts, 0);
const stepOf = (phi) => { let k = 0; for (let j = 0; j < S.length; j++) if (phi >= S[j].a) k = j; return k; };
const partsIn = (phi) => S.reduce((n, s) => n + s.parts * smooth(s.a, s.b, phi), 0);
const C = { bundle: HUES.ochre, insert: HUES.blue, inside: HUES.red, lock: HUES.grey };

export default {
  id: 'deu',
  meta: {
    pageTitle: 'How a TEMA DEU Breech-Lock Exchanger Is Assembled',
    fig: 'Fig. 04',
    caption: 'TEMA DEU · H-H breech-lock (screw plug) closure · U-tube bundle',
    title: 'How a <em>breech-lock</em> exchanger goes together',
    lede: 'D: a screw-plug channel closure. E: a one-pass shell. U: a U-tube bundle. H-H type, high pressure on both sides, so the tubesheet is internal and sealed on a channel shoulder (in H-L it is integral with the channel). Bolt counts and proportions are illustrative; drawn short.',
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
      text: 'Shell and channel arrive as one welded piece, with the tube-side nozzles on the forged channel, so the closure never disturbs the pipework. The tubesheet gasket goes onto the shoulder deep inside the channel, and the bundle is pushed in through the threaded mouth until the tubesheet lands on it.' },
    { name: 'Channel internals', nick: 'fill', list: 'Internals', short: 'INTERNALS', key: 'Channel internals', color: C.inside,
      text: 'Everything goes in through the mouth. The partition box (a ring with welded pass plates, a gasket against the tubesheet and a bolted cover) keeps inlet and outlet apart, and gland packing seals it around the inlet. Then the vacuum support, the diaphragm gasket in its groove, the thin diaphragm that is the real pressure seal, and the loose inner and outer compression rings.' },
    { name: 'Cover + lock up', nick: 'screw', list: 'Lock', short: 'LOCK UP', key: 'Cover + lock ring', color: C.lock,
      text: 'Cover and lock ring go in together; the ring turns into the thread while the cover stays still. Pressure on the diaphragm goes through the cover and outer compression ring into the ring and its threads, so the bolts only seal. Outer push bolts seat the diaphragm gasket; inner ones drive rods through the cover, diaphragm and partition box onto the tubesheet joint, and can be retightened in service.' },
  ],
  bounds: () => PH,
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
    markers: S.filter((s) => !PH.includes(s.a)).map((s) => ({ at: s.a, kind: 'tick' })),
  },
  layers: [{ key: 'shell', label: 'Shell + channel', on: true }, { key: 'flow', label: 'Flow', on: true }],
  actions: [
    { label: 'Explode', run: () => window.__sheet?.jumpTo(1, -1) },
    { label: 'Assembled', run: () => window.__sheet?.jumpTo(352, 0) },
  ],
  view: { target: [-0.6, 0, 0], dir: [-0.6, 0.5, 1], radius: 5.0, radiusFigure: 4.9, radiusCompact: 7.6, minDist: 4, maxDist: 60,
    box: [[-5.45, -1.15, -0.95], [4.1, 1.05, 0.95]] },
  compactCallouts: [1, 2, 3, 6, 7, 8],

  build(kit, { state }) {
    const { THREE, part, ghost, M, xCyl, scene, camera, stream, markLine, lineMat } = kit;
    const root = new THREE.Group();
    root.scale.x = K;
    scene.add(root);
    const glassBits = [];

    // ---------- geometry helpers ----------
    const at = (geo, x) => geo.translate(x, 0, 0);
    const cylX = (r, x0, x1, seg = 48, open = false) => at(xCyl(r, x1 - x0, seg, open), (x0 + x1) / 2);
    function extrudeX(shape, x0, x1, seg = 48) {      // shape drawn in (u, v) = (-z, y); depth becomes +x
      const g = new THREE.ExtrudeGeometry(shape, { depth: x1 - x0, bevelEnabled: false, curveSegments: seg });
      g.rotateY(Math.PI / 2);
      return at(g, x0);
    }
    function annulus(rIn, rOut, x0, x1, seg = 64) {
      const s = new THREE.Shape(); s.absarc(0, 0, rOut, 0, Math.PI * 2, false);
      const h = new THREE.Path(); h.absarc(0, 0, rIn, 0, Math.PI * 2, true); s.holes.push(h);
      return extrudeX(s, x0, x1, seg);
    }
    function holed(rOut, rIn, x0, x1, holes) {        // disc or ring with a pattern of holes
      const s = new THREE.Shape(); s.absarc(0, 0, rOut, 0, Math.PI * 2, false);
      if (rIn) { const h = new THREE.Path(); h.absarc(0, 0, rIn, 0, Math.PI * 2, true); s.holes.push(h); }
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
    const circle = (n, r, f, phase = 0.5) => Array.from({ length: n }, (_, k) => { const a = (k + phase) / n * Math.PI * 2; return f(r * Math.cos(a), r * Math.sin(a)); });
    const holesOn = (n, r, rh, phase) => circle(n, r, (y, z) => [y, z, rh], phase);
    const rodRing = (n, r, x0, x1, rb, mat = M.dark, phase = 0.5) => part(merge(circle(n, r, (y, z) => cylX(rb, x0, x1, 8).translate(0, y, z), phase)), mat, { edges: false });
    // a threaded rod along x: 60-degree helical thread, rows alternate root and crest, one pitch per turn (pitch illustrative)
    function threadX(rc, rr, x0, x1, p, N = 10) {
      const len = x1 - x0, rows = Math.ceil(len / (p / 2)) + 6, pos = [], idx = [];
      for (let k = 0; k < rows; k++) for (let j = 0; j <= N; j++) {
        const t = j / N, x = Math.min(len / 2, Math.max(-len / 2, -len / 2 - 1.5 * p + k * p / 2 + p * t)), r = k % 2 ? rc : rr;
        pos.push(x, r * Math.cos(2 * Math.PI * t), r * Math.sin(2 * Math.PI * t));
      }
      for (let k = 0; k < rows - 1; k++) for (let j = 0; j < N; j++) { const a = k * (N + 1) + j, c = a + N + 1; idx.push(a, a + 1, c + 1, a, c + 1, c); }
      for (const e of [-1, 1]) {                              // flat ends
        const c0 = pos.length / 3; pos.push(e * len / 2, 0, 0);
        for (let j = 0; j <= N; j++) { const t = j / N; pos.push(e * len / 2, rr * Math.cos(2 * Math.PI * t), rr * Math.sin(2 * Math.PI * t)); }
        for (let j = 0; j < N; j++) e > 0 ? idx.push(c0, c0 + j + 1, c0 + j + 2) : idx.push(c0, c0 + j + 2, c0 + j + 1);
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      return at(g, (x0 + x1) / 2);
    }
    // bolts threaded from x0 to xt (then plain to x1), with ink along each thread crest
    const threadInk = new THREE.LineBasicMaterial({ color: lineMat.color, transparent: true, opacity: 0.55 });
    function threadedRing(n, r, x0, xt, x1, rb, mat = M.dark, phase = 0.5) {
      const p = rb * 2 / 7, rr = rb - 0.6 * p, N = 10, len = xt - x0, crest = [];
      const g = part(merge(circle(n, r, (y, z) => {
        const geos = [threadX(rb, rr, x0, xt, p, N).translate(0, y, z)];
        if (x1 > xt + 1e-4) geos.push(cylX(rr, xt, x1, 10).translate(0, y, z));
        for (let q = 0; q < Math.ceil((len / p + 1) * N); q++) {      // crest helix (odd rows of threadX)
          const A = [q, q + 1].map((i) => { const t = i / N; return [x0 - p + p * t, y + (rb + 0.0006) * Math.cos(2 * Math.PI * t), z + (rb + 0.0006) * Math.sin(2 * Math.PI * t)]; });
          if (A[0][0] < x0 + 0.002 || A[1][0] > xt - 0.002) continue;
          crest.push(...A[0], ...A[1]);
        }
        return merge(geos);
      }, phase)), mat, { edges: false });
      g.add(new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(crest, 3)), threadInk));
      return g;
    }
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
    function helix(r, x0, x1, turns) {
      const pts = [];
      for (let k = 0; k <= turns * 40; k++) { const a = k / 40 * Math.PI * 2; pts.push(new THREE.Vector3(x0 + (x1 - x0) * k / (turns * 40), r * Math.cos(a), r * Math.sin(a))); }
      return new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lineMat);
    }

    // ================= U-tube bundle (built at BX, pushed home to 0) =================
    const bundle = new THREE.Group();
    bundle.position.x = BX;
    root.add(bundle);
    const ts = part(cylX(RCH - 0.006, TS0, TS1, 64), M.alloy);
    bundle.add(ts);
    const rods = part(merge(RODS.map(([y, z]) => cylX(0.016, TS1, 4.0, 10).translate(0, y, z))), M.dark, { edges: false });
    bundle.add(rods);
    const baffles = BAFFLES.map((x, k) => {
      const g = new THREE.Group();
      g.add(part(baffleGeo(cutTop(k)), M.valve));
      const prev = k === 0 ? TS1 : BAFFLES[k - 1] + 0.015;
      g.add(part(merge(RODS.map(([y, z]) => cylX(0.036, prev - x, -0.015, 12).translate(0, y, z))), M.dark, { edges: false }));
      g.position.x = x;
      bundle.add(g);
      return g;
    });
    function uTube(a, z) {
      const path = new THREE.CurvePath();
      path.add(new THREE.LineCurve3(new THREE.Vector3(TS0, a, z), new THREE.Vector3(XB, a, z)));
      const arc = [];
      for (let k = 0; k <= 16; k++) { const t = k / 16 * Math.PI; arc.push(new THREE.Vector3(XB + a * Math.sin(t), a * Math.cos(t), z)); }
      path.add(new THREE.CatmullRomCurve3(arc));
      path.add(new THREE.LineCurve3(new THREE.Vector3(XB, -a, z), new THREE.Vector3(TS0, -a, z)));
      return new THREE.TubeGeometry(path, 48, 0.025, 6, false);
    }
    const uGroups = U_ROWS.map((r) => {
      const g = part(merge(r.zs.map((z) => uTube(r.a, z))), M.copper, { edges: false });
      bundle.add(g);
      return g;
    });

    // ================= shell with welded head, forged channel welded on =================
    const shell = new THREE.Group();
    root.add(shell);
    glass(cylX(RSO, 0.3, 4.75, 64, true), shell);
    glass(dish(RSO, 0.32, 4.75), shell, 60);
    nozzle(4.25, true, RSO - 0.02, shell);
    nozzle(0.45, false, RSO - 0.02, shell);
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
    glass(cylX(RBO, X_MOUTH, -0.04, 72, true), shell);                         // channel forging
    glass(new THREE.CylinderGeometry(RBO, RSO, 0.34, 72, 1, true).rotateZ(Math.PI / 2).translate(0.13, 0, 0), shell);   // weld neck
    const weld = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(circle(72, RSO + 0.004, (y, z) => new THREE.Vector3(0.3, y, z))), lineMat);
    shell.add(weld); glassBits.push(weld);
    shell.add(part(annulus(RTH, RBO, X_MOUTH, X_MOUTH + 0.06), M.steel));       // mouth face
    shell.add(part(annulus(RSI, RCH, 0, 0.05), M.dark));                         // tubesheet shoulder
    shell.add(part(annulus(RCH, RSEAT, X_SEAT, X_SEAT + 0.05), M.dark));         // diaphragm gasket shoulder (groove)
    shell.add(part(annulus(RSEAT, RTH, X_THREAD_IN, X_THREAD_IN + 0.04), M.dark, { edges: 60 }));   // end of the thread
    const thread = helix(RTH, X_MOUTH + 0.06, X_THREAD_IN, 9);
    shell.add(thread); glassBits.push(thread);
    nozzle(-0.6, false, RBO - 0.02, shell);      // tube-side inlet, into the lower compartment
    nozzle(-0.6, true, RBO - 0.02, shell);       // tube-side outlet

    // ================= channel internals, all through the mouth =================
    const tsGasket = part(annulus(RSI + 0.005, RCH - 0.004, -0.012, 0), M.rubber, { edges: false });
    root.add(tsGasket);
    // partition box: ring + welded pass plate, gasket to the tubesheet
    const pbox = new THREE.Group();
    pbox.add(part(annulus(0.555, 0.59, -0.95, -0.152), M.valve));
    pbox.add(part(new THREE.BoxGeometry(0.8, 0.03, 1.1).translate(-0.551, 0, 0), M.valve));
    pbox.add(part(annulus(0.5, 0.59, -0.152, -0.14), M.rubber, { edges: false }));                      // partition box gasket
    root.add(pbox);
    const gland = part(new THREE.TorusGeometry(0.13, 0.022, 10, 36).rotateX(Math.PI / 2).scale(1 / K, 1, 1).translate(-0.6, -0.582, 0), M.rubber, { edges: false });
    root.add(gland);
    const pcover = new THREE.Group();            // bolted partition cover
    pcover.add(part(cylX(0.59, -0.99, -0.95, 64), M.valve));
    pcover.add(rodRing(16, 0.572, -1.02, -0.93, 0.012));
    root.add(pcover);
    const vsupport = part(annulus(0.3, 0.55, X_SEAT, -0.99), M.alloy);          // diaphragm vacuum support
    root.add(vsupport);
    const dGasket = part(annulus(RCH + 0.005, RSEAT - 0.006, X_SEAT - 0.015, X_SEAT), M.rubber, { edges: false });
    root.add(dGasket);
    const diaphragm = part(cylX(RSEAT - 0.006, -1.16, X_SEAT - 0.015, 72), M.valve);
    root.add(diaphragm);
    const innerComp = part(annulus(0.43, 0.51, -1.19, -1.16), M.alloy);
    root.add(innerComp);
    const outerComp = new THREE.Group();
    outerComp.add(part(annulus(0.52, RSEAT - 0.006, -1.19, -1.16), M.alloy));
    outerComp.add(part(annulus(0.605, RSEAT - 0.006, -1.3, -1.19), M.alloy));
    outerComp.add(part(annulus(0.55, RSEAT - 0.006, X_THREAD_IN, -1.3), M.alloy));   // lip: cover flange bears on it, lock ring behind it
    root.add(outerComp);
    // channel cover: body inside the lock ring, larger portion inboard with push-rod holes, boss on the diaphragm
    const cover = new THREE.Group();
    cover.add(part(cylX(R_LOCK_ID - 0.006, X_MOUTH - 0.02, -1.3, 64), M.steel));
    cover.add(part(holed(0.598, 0, -1.3, -1.19, holesOn(12, R_INNER, 0.03, 0)), M.steel));
    cover.add(part(cylX(0.42, -1.19, -1.16, 64), M.steel));
    root.add(cover);
    // threaded lock ring with both push-bolt rows
    const lock = new THREE.Group();
    lock.add(part(holed(RTH - 0.006, R_LOCK_ID, X_MOUTH - 0.02, X_THREAD_IN, [...holesOn(12, R_INNER, 0.026, 0), ...holesOn(20, R_OUTER, 0.024, 0.5)]), M.alloy));
    lock.add(helix(RTH - 0.004, X_MOUTH, X_THREAD_IN - 0.02, 9));
    const mark = markLine(0.2, 0.47); mark.position.x = X_MOUTH - 0.025; mark.rotation.x = Math.PI / 12;
    lock.add(mark);
    root.add(lock);
    const pushRods = threadedRing(12, R_INNER, X_MOUTH - 0.12, X_THREAD_IN, -1.19, 0.022, M.valve, 0);
    const outerBolts = threadedRing(20, R_OUTER, X_MOUTH - 0.18, X_THREAD_IN, X_THREAD_IN, 0.021, M.dark, 0.5);
    root.add(pushRods, outerBolts);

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
    const screwP = (phi) => smooth(268, 300, phi);
    function pose(theta) {
      const phi = state.phi[0];
      const P = (a, b) => smooth(a, b, phi);
      // phase 1: bundle
      ts.position.y = (1 - P(0, 10)) * 1.0;
      show(rods, phi, 10); rods.position.x = (1 - P(10, 20)) * 1.3;
      baffles.forEach((g, k) => { const a = 20 + k * 5.5, x = BAFFLES[k]; show(g, phi, a); g.position.x = x + (1 - P(a, a + 8)) * (4.4 - x); });
      uGroups.forEach((g, k) => { const a = 55 + k * 10, b = a + 14; show(g, phi, a); g.position.x = (1 - P(a, b)) * 4.4; });
      // phase 2
      show(shell, phi, 110); shell.position.y = (1 - P(110, 126)) * 1.6;
      show(tsGasket, phi, 126); tsGasket.position.x = -(1 - P(126, 134)) * 2.4;
      bundle.position.x = BX * (1 - P(134, 168));
      // phase 3: through the mouth from the front
      show(pbox, phi, 168); pbox.position.x = -(1 - P(168, 184)) * 1.9;
      show(gland, phi, 186); gland.position.y = -(1 - P(186, 194)) * 0.5;
      show(pcover, phi, 194); pcover.position.x = -(1 - P(194, 206)) * 1.6;
      show(vsupport, phi, 208); vsupport.position.x = -(1 - P(208, 216)) * 1.5;
      show(dGasket, phi, 216); dGasket.position.x = -(1 - P(216, 224)) * 1.4;
      show(diaphragm, phi, 224); diaphragm.position.x = -(1 - P(224, 236)) * 1.4;
      show(innerComp, phi, 236); innerComp.position.x = -(1 - P(236, 246)) * 1.3;
      show(outerComp, phi, 242); outerComp.position.x = -(1 - P(242, 254)) * 1.3;
      // phase 4: cover and lock ring in together; the ring screws in, the cover only slides
      const approach = 1 - P(254, 268), sp = screwP(phi);
      const dx = -(approach * 1.2 + (1 - sp) * LOCK_TRAVEL);
      show(cover, phi, 254); cover.position.x = dx;
      show(lock, phi, 254); lock.position.x = dx; lock.rotation.x = -(1 - sp) * LOCK_TURNS * Math.PI * 2;
      show(pushRods, phi, 300); pushRods.position.x = -(1 - P(300, 318)) * 0.7;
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

    return {
      root,
      pose,
      setLayer(key, on) { if (key === 'shell') glassBits.forEach((o) => { o.visible = on; }); },
      callouts: [
        { n: 1, name: 'Threaded lock ring', at: when(254, (v) => lock.localToWorld(v.set(X_MOUTH - 0.02, 0.55, 0.4))) },
        { n: 2, name: 'Outer push bolts', at: when(322, (v) => outerBolts.localToWorld(v.set(X_MOUTH - 0.18, -R_OUTER * 0.81, R_OUTER * 0.59))) },
        { n: 3, name: 'Inner push bolts + rods', at: when(300, (v) => pushRods.localToWorld(v.set(X_MOUTH - 0.12, R_INNER * 0.5, R_INNER * 0.866))) },
        { n: 4, name: 'Channel cover', at: when(254, (v) => cover.localToWorld(v.set(X_MOUTH - 0.02, -0.2, 0.2))) },
        { n: 5, name: 'Outer compression ring', at: when(242, (v) => outerComp.localToWorld(v.set(-1.25, -0.63, 0.1))) },
        { n: 6, name: 'Diaphragm + gasket', at: when(224, (v) => diaphragm.localToWorld(v.set(-1.15, 0.3, 0.55))) },
        { n: 7, name: 'Partition box', at: when(168, (v) => pbox.localToWorld(v.set(-0.5, 0, 0.55))) },
        { n: 8, name: 'Internal tubesheet', at: when(0, (v) => ts.localToWorld(v.set(TS1, 0.55, 0.15))) },
        { n: 9, name: 'Forged channel', at: when(110, (v) => shell.localToWorld(v.set(-0.9, 0.62, 0.66))) },
        { n: 10, name: 'Shell (E), welded head', at: when(110, (v) => shell.localToWorld(v.set(2.4, 0.45, 0.35))) },
        { n: 11, name: 'U-tubes', at: when(64, (v) => uGroups[0].localToWorld(v.set(XB + 0.08, 0.04, 0.05))) },
        { n: 12, name: 'Baffles', at: when(24, (v) => baffles[0].localToWorld(v.set(0, -0.32, 0.38))) },
      ],
      readouts: [
        { label: 'Step', value: ({ phi }) => `${stepOf(phi) + 1} of ${S.length}` },
        { label: 'Now', value: ({ phi }) => S[stepOf(phi)].n },
        { label: 'Lock ring', value: ({ phi }) => { const p = screwP(phi); return phi < 254 ? 'out' : phi < 268 ? 'lining up' : p >= 0.999 ? { text: 'home', cls: 'on' } : `${(p * LOCK_TURNS).toFixed(1)} of ${LOCK_TURNS} turns`; } },
        { label: 'Seals', value: ({ phi }) => (phi >= 340 ? { text: '2 of 2 seated', cls: 'on' } : phi >= 318 ? '1 of 2 seated' : phi >= 300 ? 'tubesheet tightening' : 'loose') },
      ],
    };
  },
};
