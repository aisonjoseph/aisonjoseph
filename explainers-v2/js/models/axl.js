/* =========================================================================
   Mechanism: assembling a TEMA AXL exchanger.
     A = channel with removable flat cover (front), X = cross-flow shell,
     L = fixed tubesheet with a removable-cover channel at the rear, like A.
   Both tubesheets are welded to the shell, so the bundle is built inside it and
   cannot be pulled; the shell side is cleaned chemically. The X shell has no cross
   baffles: shell-side fluid crosses the tubes once, top to bottom, which keeps the
   pressure drop low (vacuum condensers, low-pressure gas coolers).
   Driver theta = build progress. Proportions illustrative.
   ========================================================================= */
import { HUES, smooth, K, RS, RO, RF, schedule, tubeLayout, makeLib, gates } from './tema-lib.js';

const XR = 4.82;                                   // rear tubesheet face
const SUPPORTS = [1.6, 3.2];
const INLETS = [1.4, 3.4];
const RODS = [[0.5, 0.2], [0.5, -0.2], [-0.5, 0.2], [-0.5, -0.2]];
const ROWS = tubeLayout(0.47, 0.05);
const NT = ROWS.reduce((n, r) => n + r.pts.length, 0);
const S = [
  { n: 'Shell set on saddles', a: 0, b: 15, parts: 1 },
  { n: 'Front tubesheet welded', a: 15, b: 40, parts: 1 },
  { n: 'Tie rods + support plates in', a: 40, b: 70, parts: 6 },
  { n: 'Rear tubesheet welded', a: 70, b: 95, parts: 1 },
  { n: 'Tubes pushed through', a: 95, b: 145, parts: NT },
  { n: 'Tube ends expanded', a: 145, b: 170, parts: 0 },
  { n: 'Shell-side hydrotest', a: 170, b: 200, parts: 0 },
  { n: 'Front channel (A) bolted', a: 200, b: 240, parts: 18 },
  { n: 'Front cover bolted', a: 240, b: 270, parts: 18 },
  { n: 'Rear channel (L) bolted', a: 270, b: 300, parts: 18 },
  { n: 'Rear cover bolted', a: 300, b: 330, parts: 18 },
  { n: 'Vapour in, condensate out', a: 330, b: 360, parts: 0 },
];
const PH = [0, 95, 200, 270];
const { stepOf, partsIn, total } = schedule(S);

export default {
  id: 'axl',
  meta: {
    pageTitle: 'How a TEMA AXL Exchanger Is Assembled', fig: 'Fig. 11',
    caption: 'TEMA AXL · removable channel · cross-flow shell · fixed tubesheet rear channel',
    title: 'How a <em>cross-flow</em> exchanger goes together',
    lede: 'A: front channel with a removable cover. X: a cross-flow shell, no baffles, one pass across the tubes. L: fixed rear tubesheet with its own removable-cover channel. Both tubesheets are welded in, so the bundle is built inside the shell. Proportions illustrative.',
    titleBlock: { title: 'AXL exchanger', dwg: 'HX-AXL-011', scale: 'NTS' }, alt: 'Interactive 3D assembly of a TEMA AXL heat exchanger', layout: 'sheet',
  },
  cycle: 360, start: 2,
  phases: [
    { name: 'Shell + tubesheets', nick: 'weld', list: 'Shell', short: 'SHELL', key: 'Shell, tubesheets, supports', color: HUES.blue,
      text: 'Here the shell comes first. The front tubesheet is welded to it, the tie rods and support plates go in from the open end, then the rear tubesheet is welded on. With both ends fixed there is no bundle to pull out later.' },
    { name: 'Tubes', nick: 'roll', list: 'Tubes', short: 'TUBES', key: 'Tubes, expanding, hydrotest', color: HUES.ochre,
      text: 'Each straight tube is pushed through both tubesheets and the support plates, then expanded into both tubesheets. With the heads still off, the shell side is hydrotested so every tube joint can be seen.' },
    { name: 'Front head (A)', nick: 'A', list: 'Front', short: 'FRONT', key: 'Channel A + cover', color: HUES.red,
      text: 'The A channel, with its pass partition and both tube-side nozzles, bolts to the extended front tubesheet; the flat cover closes it. Fluid goes out along the lower tubes and back along the upper ones.' },
    { name: 'Rear head (L)', nick: 'L', list: 'Rear', short: 'REAR', key: 'Channel L, then service', color: HUES.grey,
      text: 'The L rear channel is the return chamber, bolted to the rear tubesheet with its own flat cover, so both tube ends can be reached for cleaning. In service, vapour enters across the top, condenses on the tubes and leaves as liquid at the bottom.' },
  ],
  bounds: () => PH,
  instances: { count: 1, label: 'Exchanger', short: 'HX', offset: [0] },
  driver: { inputLabel: 'Crew pace', inputHint: 'Build steps per minute.', input: 0.4, target: (x) => 4 + 26 * x, inputFormat: (x) => `${Math.round(4 + 26 * x)} steps/min`, inertia: 2, degPerSec: (spm) => (spm / 60) * (360 / S.length) },
  speeds: [4, 2, 1], speed: 2,
  gauge: { max: 100, minor: 5, major: 20, label: 'ASSEMBLED · %', unit: '%', value: (s) => (100 * partsIn(s.phi[0])) / total, readout: (v) => Math.round(v) },
  plot: { label: 'Parts in place vs build progress', x: (phi) => phi / 360, y: (phi) => partsIn(phi), yUnit: 'parts', xTicks: ['start', 'progress', 'done'], yMin: total },
  chart: { label: 'Build chart', note: 'Drag to scrub through the build. Each tick is one step.', markers: S.filter((s) => !PH.includes(s.a)).map((s) => ({ at: s.a, kind: 'tick' })) },
  layers: [{ key: 'shell', label: 'Shell + channels', on: true }, { key: 'flow', label: 'Flow', on: true }],
  actions: [{ label: 'Explode', run: () => window.__sheet?.jumpTo(1, -1) }, { label: 'Assembled', run: () => window.__sheet?.jumpTo(345, 0) }],
  view: { target: [1.85, 0, 0], dir: [-0.55, 0.5, 1], radius: 4.3, radiusFigure: 4.2, radiusCompact: 6.2, minDist: 4, maxDist: 60, box: [[-1.6, -1.15, -0.9], [6.4, 1.3, 0.9]] },
  compactCallouts: [1, 3, 4, 6, 8],

  build(kit, { state }) {
    const { THREE, stream } = kit;
    const root = new THREE.Group(); root.scale.x = K; kit.scene.add(root);
    const L = makeLib(kit, root);
    const { part, M, toon, cylX, box, annulus, merge, glass, nozzle, saddle, straightTubes, channelA } = L;

    // shell (X): barrel, inlet nozzles across the top with impingement plates, condensate outlet, saddles
    const shell = new THREE.Group(); root.add(shell);
    glass(cylX(RO, 0.06, XR - 0.06, 64, true), shell);
    for (const x of INLETS) { nozzle(x, true, RO - 0.03, 1.05, shell, 0.2); shell.add(part(box(0.5, 0.025, 0.5, x, 0.54, 0).scale(1 / K, 1, 1).translate(x - x / K, 0, 0), M.valve)); }
    nozzle(2.4, false, -RO + 0.02, -1.02, shell, 0.12);
    saddle(1.0, RO, 0, -1.08, shell); saddle(3.8, RO, 0, -1.08, shell);
    const weldMat = toon('#a4afbe');
    const tsF = new THREE.Group(); tsF.add(part(cylX(RF, -0.06, 0.06, 64), M.alloy), part(new THREE.TorusGeometry(RO + 0.01, 0.035, 8, 72).rotateY(Math.PI / 2).translate(0.07, 0, 0), weldMat, { edges: false })); root.add(tsF);
    const tsR = new THREE.Group(); tsR.add(part(cylX(RF, XR - 0.06, XR + 0.06, 64), M.alloy), part(new THREE.TorusGeometry(RO + 0.01, 0.035, 8, 72).rotateY(Math.PI / 2).translate(XR - 0.07, 0, 0), weldMat, { edges: false })); root.add(tsR);
    // cage: tie rods + support plates
    const cage = new THREE.Group(); root.add(cage);
    cage.add(part(merge(RODS.map(([y, z]) => cylX(0.018, 0.06, 3.3, 10).translate(0, y, z))), M.dark, { edges: false }));
    for (const x of SUPPORTS) cage.add(part(cylX(RS - 0.02, x - 0.015, x + 0.015, 48), M.valve));
    // tubes, in four groups pushed in from the rear
    const groups = [[0, 1, 2], [3, 4, 5], [6, 7], [8, 9, 10, 11]].map((ix) => ix.flatMap((i) => (ROWS[i] ? ROWS[i].pts : [])));
    const tubes = groups.filter((g) => g.length).map((pts) => { const g = straightTubes(pts, -0.08, XR + 0.08); root.add(g); return g; });
    const rollMat = toon(HUES.red);
    const rollF = part(cylX(0.5, -0.075, -0.06, 48), rollMat, { edges: false }), rollR = part(cylX(0.5, XR + 0.06, XR + 0.075, 48), rollMat, { edges: false });
    root.add(rollF, rollR);
    const water = new THREE.Mesh(cylX(RS - 0.01, 0.07, XR - 0.07, 48), toon(HUES.blue, { transparent: true, opacity: 0, depthWrite: false })); water.renderOrder = 1; root.add(water);

    const A = channelA(); root.add(A.ch, A.cover, A.bolts, A.coverBolts);
    const rear = new THREE.Group(); rear.position.x = XR; rear.scale.x = -1; root.add(rear);
    const Lh = channelA({ partition: false, nozzles: false, len: 0.7 }); rear.add(Lh.ch, Lh.cover, Lh.bolts, Lh.coverBolts);

    // flow: tube side two passes, cooling water; shell side vapour down across the tubes
    const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
    const tubeFlow = stream([V(-0.68, -1.05), V(-0.68, -0.4), V(-0.3, -0.25), V(2.4, -0.25), V(XR + 0.1, -0.25), V(XR + 0.45, 0), V(XR + 0.1, 0.25), V(2.4, 0.25), V(-0.3, 0.25), V(-0.68, 0.4), V(-0.68, 1.05)], HUES.blue, { count: 70, size: 6, parent: root });
    const vap = [];
    for (const x of INLETS) for (const dx of [-0.35, 0, 0.35]) vap.push(stream([V(x, 1.1, 0.3), V(x, 0.6, 0.3), V(x + dx * 1.6, 0.3, 0.35), V(x + dx * 1.4, -0.4, 0.35), V(2.4, -0.62, 0.3), V(2.4, -1.05, 0.3)], HUES.red, { count: 14, size: 5, parent: root }));
    for (const f of [tubeFlow, ...vap]) f.mat.depthTest = false;

    let last = null;
    const show = (o, phi, a) => { o.visible = phi >= a; };
    function pose(theta) {
      const phi = state.phi[0], P = (a, b) => smooth(a, b, phi);
      shell.position.y = (1 - P(0, 14)) * 1.6;
      show(tsF, phi, 15); tsF.position.x = -(1 - P(15, 30)) * 1.2; weldMat.color.set(phi < 40 && phi > 28 ? '#e5482f' : '#a4afbe');
      show(cage, phi, 40); cage.position.x = (1 - P(40, 68)) * 4.6;
      show(tsR, phi, 70); tsR.position.x = (1 - P(70, 85)) * 1.2;
      if (phi > 85 && phi < 95) weldMat.color.set('#e5482f');
      tubes.forEach((g, k) => { const a = 95 + k * 11; show(g, phi, a); g.position.x = (1 - P(a, a + 14)) * 5.2; });
      const roll = phi >= 145 && phi < 172; rollF.visible = rollR.visible = roll; rollMat.opacity = 1;
      water.visible = phi >= 170 && phi < 202; water.material.opacity = 0.22 * P(170, 180) * (1 - P(192, 200));
      show(A.ch, phi, 200); A.ch.position.x = -(1 - P(200, 230)) * 1.4;
      show(A.bolts, phi, 230); A.bolts.position.x = -(1 - P(230, 240)) * 0.6;
      show(A.cover, phi, 240); A.cover.position.x = -(1 - P(240, 262)) * 1.0;
      show(A.coverBolts, phi, 262); A.coverBolts.position.x = -(1 - P(262, 270)) * 0.6;
      show(Lh.ch, phi, 270); Lh.ch.position.x = -(1 - P(270, 292)) * 1.2;
      show(Lh.bolts, phi, 292); Lh.bolts.position.x = -(1 - P(292, 300)) * 0.6;
      show(Lh.cover, phi, 300); Lh.cover.position.x = -(1 - P(300, 322)) * 1.0;
      show(Lh.coverBolts, phi, 322); Lh.coverBolts.position.x = -(1 - P(322, 330)) * 0.6;
      const on = state.layers.flow ? P(332, 342) : 0;
      for (const f of [tubeFlow, ...vap]) { f.mat.opacity = on * 0.9; f.points.visible = on > 0.01; }
      let d = last == null ? 0 : theta - last; if (Math.abs(d) > 90) d = 0; last = theta;
      if (on > 0.01) { tubeFlow.advance(d * 0.012); vap.forEach((f) => f.advance(d * 0.012)); }
    }
    const { when } = gates(kit, state);
    return {
      root, pose,
      setLayer(key, on) { if (key === 'shell') L.glassBits.forEach((o) => { o.visible = on; }); },
      callouts: [
        { n: 1, name: 'Front channel + cover (A)', at: when(202, (v) => A.ch.localToWorld(v.set(-0.8, 0, 0.55))) },
        { n: 2, name: 'Front tubesheet, welded', at: when(17, (v) => tsF.localToWorld(v.set(0, 0.72, 0.2))) },
        { n: 3, name: 'Cross-flow shell (X)', at: when(0, (v) => shell.localToWorld(v.set(2.4, 0.42, 0.45))) },
        { n: 4, name: 'Vapour inlets + impingement plates', at: when(0, (v) => shell.localToWorld(v.set(INLETS[1], 1.0, 0.2))) },
        { n: 5, name: 'Support plates (no baffles)', at: when(44, (v) => cage.localToWorld(v.set(SUPPORTS[0], -0.4, 0.38))) },
        { n: 6, name: 'Straight tubes', at: when(99, (v) => tubes[1].localToWorld(v.set(2.6, 0.25, 0.3))) },
        { n: 7, name: 'Rear tubesheet, welded', at: when(72, (v) => tsR.localToWorld(v.set(XR, -0.72, 0.2))) },
        { n: 8, name: 'Rear channel + cover (L)', at: when(272, (v) => rear.localToWorld(v.set(-0.55, 0, 0.55))) },
        { n: 9, name: 'Condensate outlet', at: when(0, (v) => shell.localToWorld(v.set(2.4, -0.95, 0.15))) },
      ],
      readouts: [
        { label: 'Step', value: ({ phi }) => `${stepOf(phi) + 1} of ${S.length}` },
        { label: 'Now', value: ({ phi }) => S[stepOf(phi)].n },
        { label: 'Tube joints', value: ({ phi }) => (phi < 145 ? 'not yet' : phi < 170 ? { text: 'expanding into both sheets', cls: 'on' } : phi < 200 ? { text: 'visible under shell test', cls: 'hot' } : 'expanded, covered by heads') },
        { label: 'Bundle', value: () => 'fixed: cannot be pulled' },
      ],
    };
  },
};
