/* =========================================================================
   Mechanism: assembling a TEMA AKT kettle reboiler.
     A = channel with removable flat cover, K = kettle-type shell, T = pull-through
     floating head (the floating head cover bolts straight onto the floating tubesheet,
     so the whole bundle, head and all, pulls out through the shell).
   The kettle shell is enlarged above the bundle to leave a vapour space; a weir
   holds the liquid over the tubes. Driver theta = build progress. Proportions illustrative.
   ========================================================================= */
import { HUES, smooth, K, RS, RO, RF, schedule, tubeLayout, makeLib, gates } from './tema-lib.js';

const BX = -5.9;
const RK = 1.2, CY = RK - RO;                       // kettle radius; bottom tangent with the neck, so its centre sits CY above the axis
const X_NECK = 0.7, X_CONE = 1.3, X_END = 5.6, X_WEIR = 5.1;
const FX = 4.5, R_FTS = 0.57, R_BOLT = 0.505;       // floating tubesheet, its bolt circle for the head
const SUPPORTS = [1.1, 2.2, 3.3];
const RODS = [[0.3, 0.3], [0.3, -0.3], [-0.3, 0.3], [-0.3, -0.3]];
const ROWS = tubeLayout(0.42, 0.05);
const NT = ROWS.reduce((n, r) => n + r.pts.length, 0);
const LIQ = 0.78;                                    // liquid level (y) held by the weir
const S = [
  { n: 'Tubesheet stood up', a: 0, b: 10, parts: 1 },
  { n: 'Tie rods screwed in', a: 10, b: 20, parts: 4 },
  { n: 'Support plates on', a: 20, b: 42, parts: 3 },
  { n: 'Tubes pushed through', a: 42, b: 88, parts: NT },
  { n: 'Floating tubesheet on', a: 88, b: 105, parts: 1 },
  { n: 'Floating head gasket', a: 105, b: 115, parts: 1 },
  { n: 'Floating head cover bolted', a: 115, b: 150, parts: 13 },
  { n: 'Kettle shell set down', a: 150, b: 170, parts: 1 },
  { n: 'Bundle pulled in on rails', a: 170, b: 225, parts: 0 },
  { n: 'Channel + partition on', a: 225, b: 255, parts: 2 },
  { n: 'Through-bolts tightened', a: 255, b: 275, parts: 16 },
  { n: 'Channel cover bolted', a: 275, b: 310, parts: 18 },
  { n: 'Fill to the weir, boil', a: 310, b: 360, parts: 0 },
];
const PH = [0, 88, 150, 225];
const { stepOf, partsIn, total } = schedule(S);

export default {
  id: 'akt',
  meta: {
    pageTitle: 'How a TEMA AKT Kettle Reboiler Is Assembled', fig: 'Fig. 10',
    caption: 'TEMA AKT · removable channel · kettle shell · pull-through floating head',
    title: 'How a <em>kettle reboiler</em> goes together',
    lede: 'A: channel with a removable cover. K: a kettle shell, enlarged above the bundle for vapour, with a weir. T: a floating head bolted straight to the floating tubesheet, so the bundle pulls out whole. Proportions illustrative.',
    titleBlock: { title: 'AKT kettle', dwg: 'HX-AKT-010', scale: 'NTS' }, alt: 'Interactive 3D assembly of a TEMA AKT kettle reboiler', layout: 'sheet',
  },
  cycle: 360, start: 2,
  phases: [
    { name: 'Build the bundle', nick: 'stack', list: 'Bundle', short: 'BUNDLE', key: 'Straight-tube bundle', color: HUES.ochre,
      text: 'Straight tubes run between the stationary tubesheet and a floating tubesheet. A kettle needs no cross baffles: only support plates to carry the tubes, because the liquid outside them just boils in a pool.' },
    { name: 'Floating head (T)', nick: 'bolt', list: 'Float', short: 'FLOAT HEAD', key: 'Pull-through head', color: HUES.red,
      text: 'In a T head the floating head cover bolts straight onto the floating tubesheet, with no split ring. Its bolts need a ring of tubesheet outside the tubes, so the tube field is smaller than the tubesheet; in return the whole head fits through the shell.' },
    { name: 'Into the kettle', nick: 'slide', list: 'Insert', short: 'INSERT', key: 'Kettle + insertion', color: HUES.blue,
      text: 'The kettle shell steps up from a neck that fits the channel to a larger barrel; its bottom stays level so the bundle slides in on rails. The space above the bundle lets vapour separate from the boiling liquid.' },
    { name: 'Close + boil', nick: 'boil', list: 'Close', short: 'CLOSE', key: 'Channel, cover, boiling', color: HUES.grey,
      text: 'The A channel and its cover close the front. Liquid fills the kettle to the top of the weir, keeping the tubes covered; hot fluid in the tubes boils it, vapour leaves from the top, and liquid spilling over the weir is drawn off below.' },
  ],
  bounds: () => PH,
  instances: { count: 1, label: 'Kettle', short: 'HX', offset: [0] },
  driver: { inputLabel: 'Crew pace', inputHint: 'Build steps per minute.', input: 0.4, target: (x) => 4 + 26 * x, inputFormat: (x) => `${Math.round(4 + 26 * x)} steps/min`, inertia: 2, degPerSec: (spm) => (spm / 60) * (360 / S.length) },
  speeds: [4, 2, 1], speed: 2,
  gauge: { max: 100, minor: 5, major: 20, label: 'ASSEMBLED · %', unit: '%', value: (s) => (100 * partsIn(s.phi[0])) / total, readout: (v) => Math.round(v) },
  plot: { label: 'Parts in place vs build progress', x: (phi) => phi / 360, y: (phi) => partsIn(phi), yUnit: 'parts', xTicks: ['start', 'progress', 'done'], yMin: total },
  chart: { label: 'Build chart', note: 'Drag to scrub through the build. Each tick is one step.', markers: S.filter((s) => !PH.includes(s.a)).map((s) => ({ at: s.a, kind: 'tick' })) },
  layers: [{ key: 'shell', label: 'Kettle + channel', on: true }, { key: 'flow', label: 'Flow', on: true }],
  actions: [{ label: 'Explode', run: () => window.__sheet?.jumpTo(1, -1) }, { label: 'Boiling', run: () => window.__sheet?.jumpTo(345, 0) }],
  view: { target: [-0.6, 0.35, 0], dir: [-0.6, 0.5, 1], radius: 5.3, radiusFigure: 5.1, radiusCompact: 7.6, minDist: 4, maxDist: 60, box: [[-5.4, -1.2, -1.25], [4.6, 1.85, 1.25]] },
  compactCallouts: [1, 3, 5, 6, 8],

  build(kit, { state }) {
    const { THREE, stream } = kit;
    const root = new THREE.Group(); root.scale.x = K; kit.scene.add(root);
    const L = makeLib(kit, root);
    const { part, M, toon, cylX, box, annulus, segment, dish, merge, glass, nozzle, saddle, straightTubes, channelA, ringPts } = L;

    // bundle
    const bundle = new THREE.Group(); bundle.position.x = BX; root.add(bundle);
    const ts = part(cylX(RF, -0.06, 0.06, 64), M.alloy); bundle.add(ts);
    const rods = part(merge(RODS.map(([y, z]) => cylX(0.018, 0.06, 3.35, 10).translate(0, y, z))), M.dark, { edges: false }); bundle.add(rods);
    const supports = SUPPORTS.map((x) => { const g = part(cylX(R_FTS - 0.02, x - 0.015, x + 0.015, 48), M.valve); bundle.add(g); return g; });
    const groups = [[0, 1, 2], [3, 4], [5, 6], [7, 8, 9, 10]].map((ix) => ix.flatMap((i) => (ROWS[i] ? ROWS[i].pts : [])));
    const tubes = groups.filter((g) => g.length).map((pts) => { const g = straightTubes(pts, 0, FX + 0.11); g.position.x = -0.06; bundle.add(g); return g; });
    const fts = part(annulus(0, R_FTS, FX - 0.05, FX + 0.05, ringPts(12, R_BOLT).map(([y, z]) => [y, z, 0.025])), M.alloy); bundle.add(fts);
    const fhGasket = part(annulus(0.3, 0.47, FX + 0.05, FX + 0.062), M.rubber, { edges: false }); bundle.add(fhGasket);
    const fh = new THREE.Group(); bundle.add(fh);
    fh.add(part(annulus(0.3, R_FTS, FX + 0.062, FX + 0.15, ringPts(12, R_BOLT).map(([y, z]) => [y, z, 0.025])), M.steel));
    glass(dish(0.48, 0.3, FX + 0.15), fh, 60);
    const fhBolts = L.boltRing(12, R_BOLT, FX - 0.12, FX + 0.22); bundle.add(fhBolts);

    // kettle shell: front flange and neck, eccentric cone, barrel, dished end, weir, nozzles, saddles
    const shell = new THREE.Group(); root.add(shell);
    shell.add(part(annulus(RO - 0.01, RF, 0.06, 0.18), M.steel));
    glass(cylX(RO, 0.18, X_NECK, 64, true), shell);
    const cone = new THREE.CylinderGeometry(RK, RO, X_CONE - X_NECK, 64, 1, true).rotateZ(-Math.PI / 2).translate((X_NECK + X_CONE) / 2, 0, 0);
    { const p = cone.attributes.position; for (let k = 0; k < p.count; k++) p.setY(k, p.getY(k) + CY * (p.getX(k) - X_NECK) / (X_CONE - X_NECK)); cone.computeVertexNormals(); }
    glass(cone, shell);
    glass(cylX(RK, X_CONE, X_END, 72, true).translate(0, CY, 0), shell);
    glass(dish(RK, 0.45, X_END, 1, CY), shell, 60);
    const weir = part(segment(RK - 0.02, LIQ - CY, true, X_WEIR - 0.015, X_WEIR + 0.015, CY), M.valve); shell.add(weir);
    shell.add(part(box(X_WEIR - 0.5, 0.04, 0.06, (0.5 + X_WEIR) / 2, -RO + 0.06, 0.32), M.dark), part(box(X_WEIR - 0.5, 0.04, 0.06, (0.5 + X_WEIR) / 2, -RO + 0.06, -0.32), M.dark));   // bundle rails
    const top = CY + RK;
    nozzle(2.2, true, top - 0.03, top + 0.4, shell, 0.17); nozzle(4.1, true, top - 0.03, top + 0.4, shell, 0.17);   // vapour outlets
    nozzle(1.8, false, -RO + 0.03, -1.02, shell); nozzle(3.8, false, -RO + 0.03, -1.02, shell);                       // liquid feed
    nozzle(5.35, false, -RO + 0.05, -1.02, shell);                                                                     // liquid draw-off beyond the weir
    saddle(1.9, RK, CY, -1.1, shell, 0.9); saddle(4.4, RK, CY, -1.1, shell, 0.9);
    // liquid pool up to the weir, and a shallow pool beyond it
    const liqMat = toon(HUES.blue, { transparent: true, opacity: 0.16, depthWrite: false });
    const pool = new THREE.Mesh(segment(RK - 0.03, LIQ - CY, true, X_CONE - 0.05, X_WEIR - 0.02, CY), liqMat); pool.renderOrder = 1;
    const pool2 = new THREE.Mesh(segment(RK - 0.03, -0.35 - CY, true, X_WEIR + 0.02, X_END, CY), liqMat); pool2.renderOrder = 1;
    shell.add(pool, pool2);

    const A = channelA(); root.add(A.ch, A.cover, A.bolts, A.coverBolts);

    // flow: tube side (hot) two passes through the floating head; shell side vapour rising
    const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
    const tubeFlow = stream([V(-0.68, -1.05), V(-0.68, -0.4), V(-0.3, -0.22), V(2, -0.22), V(FX + 0.05, -0.22), V(FX + 0.32, 0), V(FX + 0.05, 0.22), V(2, 0.22), V(-0.3, 0.22), V(-0.68, 0.4), V(-0.68, 1.05)], HUES.red, { count: 70, size: 6, parent: root });
    const vap = [];
    for (const [x, z] of [[1.6, 0.25], [2.6, -0.2], [3.4, 0.3], [4.0, -0.25]]) vap.push(stream([V(x, 0.3, z), V(x + 0.15, LIQ, z), V((x < 3 ? 2.2 : 4.1), top - 0.2, 0), V((x < 3 ? 2.2 : 4.1), top + 0.45, 0)], HUES.blue, { count: 18, size: 5, parent: root }));
    for (const f of [tubeFlow, ...vap]) f.mat.depthTest = false;

    let last = null;
    const show = (o, phi, a) => { o.visible = phi >= a; };
    function pose(theta) {
      const phi = state.phi[0], P = (a, b) => smooth(a, b, phi);
      ts.position.y = (1 - P(0, 10)) * 1.0;
      show(rods, phi, 10); rods.position.x = (1 - P(10, 20)) * 1.3;
      supports.forEach((g, k) => { const a = 20 + k * 6; show(g, phi, a); g.position.x = (1 - P(a, a + 9)) * (4.0 - SUPPORTS[k]); });
      tubes.forEach((g, k) => { const a = 42 + k * 11; show(g, phi, a); g.scale.x = Math.max(0.002, P(a, a + 13)); });
      show(fts, phi, 88); fts.position.x = (1 - P(88, 103)) * 0.8;
      show(fhGasket, phi, 105); fhGasket.position.x = (1 - P(105, 114)) * 0.8;
      show(fh, phi, 115); fh.position.x = (1 - P(115, 135)) * 1.0;
      show(fhBolts, phi, 135); fhBolts.position.x = (1 - P(135, 149)) * 0.6;
      show(shell, phi, 150); shell.position.y = (1 - P(150, 170)) * 2.0;
      bundle.position.x = BX * (1 - P(170, 225));
      show(A.ch, phi, 225); A.ch.position.x = -(1 - P(225, 253)) * 1.4;
      show(A.bolts, phi, 255); A.bolts.position.x = -(1 - P(255, 273)) * 0.6;
      show(A.cover, phi, 275); A.cover.position.x = -(1 - P(275, 298)) * 1.0;
      show(A.coverBolts, phi, 298); A.coverBolts.position.x = -(1 - P(298, 309)) * 0.6;
      const fill = P(312, 330);
      pool.visible = fill > 0.01; liqMat.opacity = 0.18 * fill; pool2.visible = P(326, 336) > 0.01;
      const on = state.layers.flow ? P(330, 340) : 0;
      for (const f of [tubeFlow, ...vap]) { f.mat.opacity = on * 0.9; f.points.visible = on > 0.01; }
      let d = last == null ? 0 : theta - last; if (Math.abs(d) > 90) d = 0; last = theta;
      if (on > 0.01) { tubeFlow.advance(d * 0.012); vap.forEach((f) => f.advance(d * 0.02)); }
    }
    const { when } = gates(kit, state);
    return {
      root, pose,
      setLayer(key, on) { if (key === 'shell') L.glassBits.forEach((o) => { o.visible = on; }); },
      callouts: [
        { n: 1, name: 'Channel + cover (A)', at: when(227, (v) => A.ch.localToWorld(v.set(-0.8, 0, 0.55))) },
        { n: 2, name: 'Stationary tubesheet', at: when(0, (v) => ts.localToWorld(v.set(0, 0.72, 0.2))) },
        { n: 3, name: 'Support plates', at: when(24, (v) => supports[1].localToWorld(v.set(SUPPORTS[1], -0.4, 0.38))) },
        { n: 4, name: 'Straight tubes', at: when(46, (v) => tubes[2].localToWorld(v.set(2.6, 0, 0.3))) },
        { n: 5, name: 'Floating tubesheet', at: when(90, (v) => fts.localToWorld(v.set(FX, -0.45, 0.3))) },
        { n: 6, name: 'Floating head (T), bolted on', at: when(118, (v) => fh.localToWorld(v.set(FX + 0.3, 0.25, 0.2))) },
        { n: 7, name: 'Kettle shell (K)', at: when(152, (v) => shell.localToWorld(v.set(3.0, CY + RK * 0.75, RK * 0.6))) },
        { n: 8, name: 'Weir', at: when(152, (v) => shell.localToWorld(v.set(X_WEIR, LIQ - 0.05, 0.6))) },
        { n: 9, name: 'Vapour outlets', at: when(152, (v) => shell.localToWorld(v.set(4.1, top + 0.38, 0.2))) },
        { n: 10, name: 'Liquid draw-off', at: when(152, (v) => shell.localToWorld(v.set(5.35, -0.95, 0.2))) },
      ],
      readouts: [
        { label: 'Step', value: ({ phi }) => `${stepOf(phi) + 1} of ${S.length}` },
        { label: 'Now', value: ({ phi }) => S[stepOf(phi)].n },
        { label: 'Bundle', value: ({ phi }) => (phi < 150 ? 'on the stands' : phi < 225 ? { text: 'pulled in whole, head and all', cls: 'on' } : 'home on its rails') },
        { label: 'Kettle', value: ({ phi }) => (phi < 312 ? 'empty' : phi < 330 ? 'filling to the weir' : { text: 'tubes covered · boiling', cls: 'on' }) },
      ],
    };
  },
};
