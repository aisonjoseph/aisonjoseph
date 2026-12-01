/* =========================================================================
   Mechanism: assembling a TEMA AES shell and tube heat exchanger.
     A = channel with a removable flat cover (front head)
     E = one-pass shell
     S = floating head with a split backing ring (rear head)
   Driver variable theta = assembly progress in degrees. One cycle = 360 = one full build,
   from the bare stationary tubesheet to a unit ready for service. Every part's position is a
   closed-form function of that one number, so the build can be played, stepped and scrubbed.
   Scene units: x runs along the exchanger axis, 1 unit is roughly 0.5 m. The length is
   shortened (real AES units are often 4 to 10 shell diameters long) so it fits the sheet.
   ========================================================================= */
import { HUES, mod, smooth } from '../kit.js';
import { threadedPart } from '../threads.js';

// ---------- dimensions (scene units) ----------
const RS = 0.6;            // shell bore radius
const RO = 0.63;           // shell outside radius
const RF = 0.8;            // flange outside radius
const K = 0.8;             // whole unit drawn shorter along its axis (root.scale.x) so the build fits the sheet
const BX = -5.3;           // where the bundle is built, in front of the shell
const FX = 5.02;           // floating tubesheet centre (bundle frame, when home)
const TUBE_X0 = -0.06, TUBE_X1 = 5.07, TUBE_L = TUBE_X1 - TUBE_X0;
const BAFFLES = [0.75, 1.45, 2.15, 2.85, 3.55, 4.25];
const BAFFLE_R = 0.585, BAFFLE_CUT = 0.3;          // 25 % segmental cut
const cutTop = (k) => (BAFFLES.length - 1 - k) % 2 === 1;   // last baffle cut at the bottom, then alternate
const RODS = [[0.2, 0.5], [0.2, -0.5], [-0.2, 0.5], [-0.2, -0.5]];  // tie rods (y, z)

// ---------- tube layout: triangular pitch, a clear lane on the pass partition ----------
const PITCH = 0.105;
const TUBE_ROWS = [];      // [{ j, pts: [[y, z]] }]
for (let j = 5; j >= -5; j--) {
  if (j === 0) continue;                       // pass partition lane
  const y = j * PITCH * 0.866, pts = [];
  for (let i = -6; i <= 6; i++) {
    const z = i * PITCH + (j & 1 ? PITCH / 2 : 0);
    if (Math.hypot(y, z) < 0.47) pts.push([y, z]);
  }
  TUBE_ROWS.push({ j, pts });
}
const NT = TUBE_ROWS.reduce((n, r) => n + r.pts.length, 0);
const TUBE_GROUPS = [[5, 4], [3, 2], [1], [-1], [-2, -3], [-4, -5]];   // inserted top row first

// ---------- the build schedule: [start, end] in degrees ----------
const S = [
  { n: 'Tubesheet stood up', a: 0, b: 15, parts: 1 },
  { n: 'Tie rods screwed in', a: 15, b: 30, parts: 4 },
  { n: 'Baffles + spacers on', a: 30, b: 76, parts: 6 + 24 },
  { n: 'Tubes pushed through', a: 76, b: 116, parts: NT },
  { n: 'Floating tubesheet on', a: 116, b: 135, parts: 1 },
  { n: 'Shell set on saddles', a: 135, b: 158, parts: 1 },
  { n: 'Bundle pulled in', a: 158, b: 215, parts: 0 },
  { n: 'Split ring clamped', a: 215, b: 236, parts: 2 },
  { n: 'Floating head cover on', a: 236, b: 262, parts: 2 },
  { n: 'Floating head bolted', a: 262, b: 285, parts: 12 },
  { n: 'Shell cover bolted', a: 285, b: 306, parts: 18 },
  { n: 'Channel bolted on', a: 306, b: 326, parts: 18 },
  { n: 'Channel cover bolted', a: 326, b: 344, parts: 18 },
  { n: 'Ready for service', a: 344, b: 360, parts: 0 },
];
const TOTAL_PARTS = S.reduce((n, s) => n + s.parts, 0);
const stepOf = (phi) => { let k = 0; for (let j = 0; j < S.length; j++) if (phi >= S[j].a) k = j; return k; };
const done = (phi, s) => smooth(s.a, s.b, phi);
const partsIn = (phi) => S.reduce((n, s) => n + s.parts * done(phi, s), 0);
const boltsIn = (phi) => Math.round(12 * smooth(262, 282, phi) + 16 * smooth(298, 306, phi) + 16 * smooth(319, 326, phi) + 16 * smooth(337, 344, phi));
const C = { bundle: HUES.ochre, insert: HUES.blue, head: HUES.red, close: HUES.grey };

export default {
  id: 'aes',
  meta: {
    pageTitle: 'How a TEMA AES Heat Exchanger Is Assembled',
    fig: 'Fig. 03',
    caption: 'TEMA AES · shell and tube · split-ring floating head',
    title: 'How a <em>TEMA AES</em> exchanger goes together',
    lede: 'A removable channel and cover (A), a one-pass shell (E) and a floating head held by a split backing ring (S). Built from the tube bundle out. Length shortened to fit the sheet.',
    titleBlock: { title: 'AES exchanger', dwg: 'HX-AES-003', scale: 'NTS' },
    alt: 'Interactive 3D assembly of a TEMA AES shell and tube heat exchanger',
    layout: 'sheet',
  },
  cycle: 360,
  start: 2,
  phases: [
    { name: 'Build the bundle', nick: 'stack', list: 'Bundle', short: 'BUNDLE', key: 'Tube bundle', color: C.bundle,
      text: 'The bundle is built outside the shell. Tie rods screw into the stationary tubesheet and the baffles slide on, with spacer tubes between them so every gap stays exact. Then each tube is pushed through the tubesheet and all six baffles, the floating tubesheet goes on the far end, and the tube ends are rolled tight into both sheets.' },
    { name: 'Into the shell', nick: 'slide', list: 'Insert', short: 'INSERT', key: 'Shell + insertion', color: C.insert,
      text: 'The E shell is one straight barrel with a nozzle at each end, sitting on two saddles. The bundle is pulled in floating end first. That only works because the floating tubesheet is smaller than the shell bore, which is also why the whole bundle can come back out for cleaning.' },
    { name: 'Floating head', nick: 'clamp', list: 'Float', short: 'FLOAT HEAD', key: 'Floating head (S)', color: C.head,
      text: 'This is the S in AES. A backing ring cut into two halves hooks behind the floating tubesheet, and the floating head cover bolts to it, clamping the tubesheet in between. Nothing ties this end to the shell, so when the tubes get hot and grow longer the whole head just slides.' },
    { name: 'Close up', nick: 'seal', list: 'Close', short: 'CLOSE UP', key: 'Heads closed', color: C.close,
      text: 'The shell cover bolts on over the floating head and closes the shell side. The A channel bolts through the stationary tubesheet into the shell flange, and its pass partition splits the tube flow into two passes. The flat channel cover goes on last: unbolt just that to clean inside the tubes without touching any pipework.' },
  ],
  bounds: () => [0, 135, 215, 285],
  instances: { count: 1, label: 'Exchanger', short: 'HX', offset: [0] },
  driver: {
    inputLabel: 'Crew pace',
    inputHint: 'How fast the fitters work, in build steps per minute.',
    input: 0.35,
    target: (x) => 4 + 26 * x,                       // build steps per minute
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
    markers: S.filter((s) => ![0, 135, 215, 285].includes(s.a)).map((s) => ({ at: s.a, kind: 'tick' })),
  },
  layers: [{ key: 'shell', label: 'Shell + heads', on: true }, { key: 'flow', label: 'Flow', on: true }],
  actions: [
    { label: 'Explode', run: () => window.__sheet?.jumpTo(1, -1) },
    { label: 'Assembled', run: () => window.__sheet?.jumpTo(352, 0) },
  ],
  view: { target: [0.25, 0, 0], dir: [-0.6, 0.5, 1], radius: 5.3, radiusFigure: 5.1, radiusCompact: 6.0, minDist: 5, maxDist: 60,
    box: [[-4.4, -1.12, -0.85], [4.9, 1.0, 0.85]] },
  compactCallouts: [2, 3, 5, 7, 8, 10],

  build(kit, { state }) {
    const { THREE, part, ghost, M, xCyl, scene, camera, stream } = kit;
    const root = new THREE.Group();
    root.scale.x = K;
    scene.add(root);
    const glassBits = [];                                   // switched by the "Shell + heads" layer

    // ---------- geometry helpers ----------
    const at = (geo, x) => geo.translate(x, 0, 0);
    const cylX = (r, x0, x1, seg = 48, open = false) => at(xCyl(r, x1 - x0, seg, open), (x0 + x1) / 2);
    function annulus(rIn, rOut, x0, x1, seg = 64) {          // flange or ring, thickness along x
      const s = new THREE.Shape(); s.absarc(0, 0, rOut, 0, Math.PI * 2, false);
      const h = new THREE.Path(); h.absarc(0, 0, rIn, 0, Math.PI * 2, true); s.holes.push(h);
      return extrudeX(s, x0, x1, seg);
    }
    function halfAnnulus(rIn, rOut, x0, x1, top) {           // one half of the split backing ring
      const s = new THREE.Shape();
      const a0 = top ? 0.02 : Math.PI + 0.02, a1 = top ? Math.PI - 0.02 : Math.PI * 2 - 0.02;
      s.absarc(0, 0, rOut, a0, a1, false);
      s.absarc(0, 0, rIn, a1, a0, true);
      return extrudeX(s, x0, x1, 40);
    }
    function extrudeX(shape, x0, x1, seg = 48) {
      // shape is drawn in (u, v) = (-z, y); extrusion depth becomes +x
      const g = new THREE.ExtrudeGeometry(shape, { depth: x1 - x0, bevelEnabled: false, curveSegments: seg });
      g.rotateY(Math.PI / 2);
      return at(g, x0);
    }
    function baffleGeo(top) {
      const s = new THREE.Shape(), r = BAFFLE_R, a = Math.asin(BAFFLE_CUT / r);
      if (top) { s.moveTo(r * Math.cos(a), BAFFLE_CUT); s.absarc(0, 0, r, a, Math.PI - a, true); }
      else { s.moveTo(r * Math.cos(a), -BAFFLE_CUT); s.absarc(0, 0, r, -a, Math.PI + a, false); }
      s.closePath();
      return extrudeX(s, -0.015, 0.015, 48);
    }
    function dish(r, depth, x0) {                             // dished end bulging towards +x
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
    const boltRing = (n, r, x0, x1, rb = 0.022) => threadedPart(kit, Array.from({ length: n }, (_, k) => {
      const a = (k + 0.5) / n * Math.PI * 2, y = r * Math.cos(a), z = r * Math.sin(a);
      return { a: [x0, y, z], b: [x1, y, z], r: rb };
    }), M.dark);
    function glassShell(r, x0, x1, parent) {                 // see-through barrel with dashed end rings
      const geo = cylX(r, x0, x1, 64, true);
      const m = new THREE.Mesh(geo, M.glass); m.renderOrder = 2;
      const gh = ghost(geo);
      parent.add(m, gh); glassBits.push(m, gh);
    }
    function glassDish(r, depth, x0, parent) {
      const geo = dish(r, depth, x0);
      const m = new THREE.Mesh(geo, M.glass); m.renderOrder = 2;
      const gh = ghost(geo, 60);
      parent.add(m, gh); glassBits.push(m, gh);
    }
    function nozzle(x, up, parent) {
      const sgn = up ? 1 : -1;
      const neck = part(new THREE.CylinderGeometry(0.11, 0.11, 0.42, 28).scale(1 / K, 1, 1).translate(x, sgn * 0.69, 0), M.steel);
      const fl = part(new THREE.CylinderGeometry(0.19, 0.19, 0.05, 32).scale(1 / K, 1, 1).translate(x, sgn * 0.925, 0), M.steel);
      parent.add(neck, fl);
    }

    // ================= the tube bundle (built at BX, pulled in to 0) =================
    const bundle = new THREE.Group();
    bundle.position.x = BX;
    root.add(bundle);

    const ts = part(cylX(RF, -0.06, 0.06, 64), M.alloy);          // stationary tubesheet, extended as a flange
    bundle.add(ts);

    const rods = part(merge(RODS.map(([y, z]) => cylX(0.018, 0.06, 4.31, 10).translate(0, y, z))), M.dark, { edges: false });
    bundle.add(rods);

    const baffles = BAFFLES.map((x, k) => {
      const g = new THREE.Group();
      g.add(part(baffleGeo(cutTop(k)), M.valve));
      const prev = k === 0 ? 0.06 : BAFFLES[k - 1] + 0.015;
      g.add(part(merge(RODS.map(([y, z]) => cylX(0.04, prev - x, -0.015, 12).translate(0, y, z))), M.dark, { edges: false }));
      g.position.x = x;
      bundle.add(g);
      return g;
    });

    const tubeGroups = TUBE_GROUPS.map((rows) => {
      const pts = TUBE_ROWS.filter((r) => rows.includes(r.j)).flatMap((r) => r.pts);
      const g = part(merge(pts.map(([y, z]) => cylX(0.028, 0, TUBE_L, 10).translate(0, y, z))), M.copper, { edges: false });
      g.position.x = TUBE_X0;
      bundle.add(g);
      return g;
    });

    const fts = new THREE.Group();                                  // floating tubesheet
    fts.add(part(cylX(0.55, -0.05, 0.05, 64), M.alloy));
    fts.position.x = FX;
    bundle.add(fts);

    // ================= E shell on its saddles =================
    const shell = new THREE.Group();
    root.add(shell);
    glassShell(RO, 0.18, 4.68, shell);
    shell.add(part(annulus(RO - 0.01, RF, 0.06, 0.18), M.steel));
    shell.add(part(annulus(RO - 0.01, RF, 4.68, 4.8), M.steel));
    nozzle(4.4, true, shell);     // shell-side inlet
    nozzle(0.42, false, shell);   // shell-side outlet
    function saddleGeo(x) {
      const s = new THREE.Shape(), w = 0.55, yb = -1.08, yc = -Math.sqrt(RO * RO - w * w);
      s.moveTo(-w, yb); s.lineTo(w, yb); s.lineTo(w, yc);
      s.absarc(0, 0, RO, Math.atan2(yc, w), Math.atan2(yc, -w), true);
      s.closePath();
      return extrudeX(s, x - 0.07, x + 0.07, 32);
    }
    for (const x of [1.0, 3.8]) {
      shell.add(part(saddleGeo(x), M.dark));
      shell.add(part(new THREE.BoxGeometry(0.34, 0.04, 1.26).translate(x, -1.1, 0), M.dark));
    }

    // ================= S rear head: split ring, floating head cover, shell cover =================
    const ringTop = part(halfAnnulus(0.47, 0.62, 4.87, 4.97, true), M.dark);
    const ringBot = part(halfAnnulus(0.47, 0.62, 4.87, 4.97, false), M.dark);
    root.add(ringTop, ringBot);

    const fh = new THREE.Group();
    root.add(fh);
    fh.add(part(annulus(0.42, 0.55, 5.07, 5.082), M.rubber, { edges: false }));    // gasket
    fh.add(part(annulus(0.36, 0.62, 5.082, 5.17), M.steel));
    glassDish(0.5, 0.32, 5.17, fh);
    const fhBolts = boltRing(12, 0.585, 4.83, 5.22);
    root.add(fhBolts);

    const sc = new THREE.Group();                                   // shell cover
    root.add(sc);
    sc.add(part(annulus(0.66, RF - 0.03, 4.8, 4.812), M.rubber, { edges: false }));
    sc.add(part(annulus(0.66, RF, 4.812, 4.93), M.steel));
    glassShell(0.72, 4.93, 5.68, sc);
    glassDish(0.72, 0.3, 5.68, sc);
    const scBolts = boltRing(16, 0.725, 4.62, 4.99);
    root.add(scBolts);

    // ================= A front head: channel with pass partition, flat cover =================
    const ch = new THREE.Group();
    root.add(ch);
    ch.add(part(annulus(RS, RF - 0.03, -0.072, -0.06), M.rubber, { edges: false }));
    ch.add(part(annulus(RO - 0.01, RF, -0.18, -0.072), M.steel));
    ch.add(part(annulus(RO - 0.01, RF, -1.3, -1.18), M.steel));
    glassShell(RO, -1.18, -0.18, ch);
    ch.add(part(new THREE.BoxGeometry(1.22, 0.025, 2 * RS).translate(-0.67, 0, 0), M.valve));   // pass partition
    nozzle(-0.68, false, ch);     // tube-side inlet (pass 1, lower half)
    nozzle(-0.68, true, ch);      // tube-side outlet (pass 2, upper half)
    const chBolts = boltRing(16, 0.725, -0.25, 0.25);
    root.add(chBolts);

    const cc = new THREE.Group();                                   // channel cover
    root.add(cc);
    cc.add(part(annulus(0.5, RF - 0.03, -1.312, -1.3), M.rubber, { edges: false }));
    cc.add(part(cylX(RF, -1.42, -1.312, 64), M.steel));
    const ccBolts = boltRing(16, 0.725, -1.5, -1.12);
    root.add(ccBolts);

    // ================= flow, once it is in service =================
    const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
    const tubeFlow = stream([V(-0.68, -1.05), V(-0.68, -0.4), V(-0.3, -0.25), V(1.5, -0.25), V(3.5, -0.25), V(5.08, -0.25),
      V(5.36, -0.12), V(5.36, 0.12), V(5.08, 0.25), V(3.5, 0.25), V(1.5, 0.25), V(-0.3, 0.25), V(-0.68, 0.4), V(-0.68, 1.05)],
    HUES.blue, { count: 70, size: 6, parent: root });
    const zig = [V(4.4, 1.05, 0.3), V(4.45, 0.4, 0.3)];
    for (let k = BAFFLES.length - 1; k >= 0; k--) {
      const y = cutTop(k) ? 0.44 : -0.44;
      zig.push(V(BAFFLES[k] + 0.25, 0, 0.3), V(BAFFLES[k], y, 0.3));
    }
    zig.push(V(0.42, -0.1, 0.3), V(0.42, -1.05, 0.3));
    const shellFlow = stream(zig, HUES.red, { count: 70, size: 6, parent: root });
    for (const f of [tubeFlow, shellFlow]) f.mat.depthTest = false;

    // ---------- pose: everything from the one build angle ----------
    let last = null;
    const show = (o, phi, a) => { o.visible = phi >= a; };
    function pose(theta) {
      const phi = state.phi[0];
      const P = (a, b) => smooth(a, b, phi);
      // phase 1: bundle
      ts.position.y = (1 - P(0, 15)) * 1.0;
      show(rods, phi, 15); rods.position.x = (1 - P(15, 30)) * 1.3;
      baffles.forEach((g, k) => {
        const a = 30 + k * 7, x = BAFFLES[k];
        show(g, phi, a); g.position.x = x + (1 - P(a, a + 11)) * (5.3 - x);
      });
      tubeGroups.forEach((g, k) => {
        const a = 76 + k * 6;
        show(g, phi, a); g.scale.x = Math.max(0.002, P(a, a + 10));
      });
      show(fts, phi, 116); fts.position.x = FX + (1 - P(116, 128)) * 0.8;
      // phase 2: shell, then pull the bundle in
      show(shell, phi, 135); shell.position.y = (1 - P(135, 158)) * 1.5;
      bundle.position.x = BX * (1 - P(158, 215));
      // phase 3: floating head
      show(ringTop, phi, 215); show(ringBot, phi, 215);
      const rr = (1 - P(215, 233)) * 0.9;
      ringTop.position.y = rr; ringBot.position.y = -rr;
      show(fh, phi, 236); fh.position.x = (1 - P(236, 258)) * 1.0;
      show(fhBolts, phi, 262); fhBolts.position.x = (1 - P(262, 282)) * 0.6;
      // phase 4: close up
      show(sc, phi, 285); sc.position.x = (1 - P(285, 299)) * 1.1;
      show(scBolts, phi, 298); scBolts.position.x = (1 - P(298, 306)) * 0.6;
      show(ch, phi, 306); ch.position.x = -(1 - P(306, 320)) * 1.2;
      show(chBolts, phi, 319); chBolts.position.x = -(1 - P(319, 326)) * 0.6;
      show(cc, phi, 326); cc.position.x = -(1 - P(326, 338)) * 1.0;
      show(ccBolts, phi, 337); ccBolts.position.x = -(1 - P(337, 344)) * 0.6;
      // in service: flow moves with theta, not with wall time, so pausing and scrubbing stay honest
      const on = state.layers.flow ? P(344, 350) : 0;
      for (const f of [tubeFlow, shellFlow]) { f.mat.opacity = on * 0.9; f.points.visible = on > 0.01; }
      let d = last == null ? 0 : theta - last;
      if (Math.abs(d) > 90) d = 0;
      last = theta;
      if (on > 0.01) { tubeFlow.advance(d * 0.012); shellFlow.advance(d * 0.009); }
    }

    // callouts only point at parts that are already there
    const tmp = new THREE.Vector3();
    const hide = (v) => { camera.getWorldDirection(tmp); return v.copy(camera.position).addScaledVector(tmp, -1); };
    const when = (a, f) => (v) => (state.phi[0] >= a + 4 ? f(v) : hide(v));

    return {
      root,
      pose,
      setLayer(key, on) { if (key === 'shell') glassBits.forEach((o) => { o.visible = on; }); },
      callouts: [
        { n: 1, name: 'Channel cover (A)', at: when(326, (v) => cc.localToWorld(v.set(-1.42, 0.62, 0.35))) },
        { n: 2, name: 'Channel + pass partition', at: when(306, (v) => ch.localToWorld(v.set(-0.95, 0, 0.55))) },
        { n: 3, name: 'Stationary tubesheet', at: when(0, (v) => ts.localToWorld(v.set(0, 0.72, 0.2))) },
        { n: 4, name: 'Tie rods + spacers', at: when(15, (v) => bundle.localToWorld(v.set(1.1, 0.2, 0.5))) },
        { n: 5, name: 'Baffles', at: when(34, (v) => baffles[0].localToWorld(v.set(0, -0.35, 0.42))) },
        { n: 6, name: 'Tubes', at: when(76, (v) => tubeGroups[4].localToWorld(v.set(TUBE_L * 0.42, -0.2, 0.3))) },
        { n: 7, name: 'Floating tubesheet', at: when(116, (v) => fts.localToWorld(v.set(0, -0.4, 0.3))) },
        { n: 8, name: 'Shell (E)', at: when(135, (v) => shell.localToWorld(v.set(2.5, 0.5, 0.38))) },
        { n: 9, name: 'Split backing ring', at: when(215, (v) => ringTop.localToWorld(v.set(4.92, 0.54, 0.2))) },
        { n: 10, name: 'Floating head cover', at: when(236, (v) => fh.localToWorld(v.set(5.38, -0.2, 0.25))) },
        { n: 11, name: 'Shell cover (S)', at: when(285, (v) => sc.localToWorld(v.set(5.4, 0.45, 0.5))) },
        { n: 12, name: 'Saddles', at: when(135, (v) => shell.localToWorld(v.set(3.8, -0.95, 0.55))) },
      ],
      readouts: [
        { label: 'Step', value: ({ phi }) => `${stepOf(phi) + 1} of ${S.length}` },
        { label: 'Now', value: ({ phi }) => S[stepOf(phi)].n },
        { label: 'Bundle', value: ({ phi }) => (phi < 158 ? 'on the stands' : phi < 215 ? { text: 'going in', cls: 'on' } : 'home') },
        { label: 'Bolts in', value: ({ phi }) => { const b = boltsIn(phi); return b === 60 ? { text: '60 / 60', cls: 'on' } : `${b} / 60`; } },
      ],
    };
  },
};
