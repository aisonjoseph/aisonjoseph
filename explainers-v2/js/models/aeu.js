/* =========================================================================
   Mechanism: assembling a TEMA AEU exchanger.
     A = channel with removable flat cover, E = one-pass shell, U = U-tube bundle.
   One stationary tubesheet clamped between the channel and shell flanges; the
   U-bends are free, so tubes grow without stress. The bundle pulls out from the front.
   Driver theta = build progress, 360 = one build. Proportions illustrative.
   ========================================================================= */
import { HUES, smooth, K, RS, RO, RF, schedule, tubeLayout, makeLib, gates } from './tema-lib.js';

const BX = -5.9, XB = 4.0, SHELL_END = 4.62;
const BAFFLES = [0.7, 1.25, 1.8, 2.35, 2.9, 3.45];
const cutTop = (k) => (BAFFLES.length - 1 - k) % 2 === 1;
const RODS = [[0.2, 0.5], [0.2, -0.5], [-0.2, 0.5], [-0.2, -0.5]];
const ROWS = tubeLayout(0.47, 0.05).filter((r) => r.y > 0);           // U-tubes: each +y row pairs with -y
const NT = ROWS.reduce((n, r) => n + r.pts.length, 0);
const S = [
  { n: 'Tubesheet stood up', a: 0, b: 12, parts: 1 },
  { n: 'Tie rods screwed in', a: 12, b: 24, parts: 4 },
  { n: 'Baffles + spacers on', a: 24, b: 60, parts: 30 },
  { n: 'U-tubes slid in', a: 60, b: 115, parts: NT },
  { n: 'Shell set on saddles', a: 115, b: 135, parts: 1 },
  { n: 'Bundle pushed in', a: 135, b: 190, parts: 0 },
  { n: 'Channel + partition on', a: 190, b: 230, parts: 2 },
  { n: 'Through-bolts tightened', a: 230, b: 260, parts: 16 },
  { n: 'Channel cover on', a: 260, b: 300, parts: 2 },
  { n: 'Cover bolts tightened', a: 300, b: 330, parts: 16 },
  { n: 'Ready for service', a: 330, b: 360, parts: 0 },
];
const PH = [0, 115, 190, 260];
const { stepOf, partsIn, total } = schedule(S);

export default {
  id: 'aeu',
  meta: {
    pageTitle: 'How a TEMA AEU Exchanger Is Assembled', fig: 'Fig. 09',
    caption: 'TEMA AEU · removable channel · one-pass shell · U-tube bundle',
    title: 'How a <em>U-tube</em> exchanger goes together',
    lede: 'A: channel with a removable flat cover. E: one-pass shell. U: a bundle of U-tubes on one tubesheet, free to grow when hot. Length drawn short; proportions illustrative.',
    titleBlock: { title: 'AEU exchanger', dwg: 'HX-AEU-009', scale: 'NTS' }, alt: 'Interactive 3D assembly of a TEMA AEU heat exchanger', layout: 'sheet',
  },
  cycle: 360, start: 2,
  phases: [
    { name: 'Build the bundle', nick: 'stack', list: 'Bundle', short: 'BUNDLE', key: 'U-tube bundle', color: HUES.ochre,
      text: 'The bundle starts at its only tubesheet. Tie rods and spacers fix the baffles, then the U-tubes go in row by row from the bend end, both legs at once. With nothing holding the bends, each tube can grow freely when it gets hot.' },
    { name: 'Into the shell', nick: 'slide', list: 'Insert', short: 'INSERT', key: 'Shell + insertion', color: HUES.blue,
      text: 'The E shell has a welded dished head at the far end, so there is no rear head to remove. The bundle slides in from the front until the tubesheet meets the shell flange.' },
    { name: 'Channel', nick: 'clamp', list: 'Channel', short: 'CHANNEL', key: 'Channel + bolting', color: HUES.red,
      text: 'The A channel, with its pass partition and both tube-side nozzles, goes on with a gasket each side of the tubesheet. Through-bolts clamp channel flange, tubesheet and shell flange together.' },
    { name: 'Cover + service', nick: 'close', list: 'Cover', short: 'COVER', key: 'Cover, then flow', color: HUES.grey,
      text: 'The flat channel cover closes the front. Take just the cover off to inspect the tube ends; take the channel off to pull the bundle. The inside of a U-bend cannot be cleaned mechanically, so AEU suits a clean tube-side fluid.' },
  ],
  bounds: () => PH,
  instances: { count: 1, label: 'Exchanger', short: 'HX', offset: [0] },
  driver: { inputLabel: 'Crew pace', inputHint: 'Build steps per minute.', input: 0.4, target: (x) => 4 + 26 * x, inputFormat: (x) => `${Math.round(4 + 26 * x)} steps/min`, inertia: 2, degPerSec: (spm) => (spm / 60) * (360 / S.length) },
  speeds: [4, 2, 1], speed: 2,
  gauge: { max: 100, minor: 5, major: 20, label: 'ASSEMBLED · %', unit: '%', value: (s) => (100 * partsIn(s.phi[0])) / total, readout: (v) => Math.round(v) },
  plot: { label: 'Parts in place vs build progress', x: (phi) => phi / 360, y: (phi) => partsIn(phi), yUnit: 'parts', xTicks: ['start', 'progress', 'done'], yMin: total },
  chart: { label: 'Build chart', note: 'Drag to scrub through the build. Each tick is one step.', markers: S.filter((s) => !PH.includes(s.a)).map((s) => ({ at: s.a, kind: 'tick' })) },
  layers: [{ key: 'shell', label: 'Shell + channel', on: true }, { key: 'flow', label: 'Flow', on: true }],
  actions: [{ label: 'Explode', run: () => window.__sheet?.jumpTo(1, -1) }, { label: 'Assembled', run: () => window.__sheet?.jumpTo(345, 0) }],
  view: { target: [-0.9, 0, 0], dir: [-0.6, 0.5, 1], radius: 5.0, radiusFigure: 4.9, radiusCompact: 7.4, minDist: 4, maxDist: 60, box: [[-5.4, -1.15, -0.85], [4.1, 1.05, 0.85]] },
  compactCallouts: [1, 3, 5, 6, 8],

  build(kit, { state }) {
    const { THREE, stream } = kit;
    const root = new THREE.Group(); root.scale.x = K; kit.scene.add(root);
    const L = makeLib(kit, root);
    const { part, M, cylX, box, annulus, segment, dish, merge, glass, nozzle, saddle, uTube, channelA } = L;

    // bundle
    const bundle = new THREE.Group(); bundle.position.x = BX; root.add(bundle);
    const ts = part(cylX(RF, -0.06, 0.06, 64), M.alloy); bundle.add(ts);
    const rods = part(merge(RODS.map(([y, z]) => cylX(0.018, 0.06, 3.5, 10).translate(0, y, z))), M.dark, { edges: false }); bundle.add(rods);
    const baffles = BAFFLES.map((x, k) => {
      const g = new THREE.Group(); g.add(part(segment(0.585, 0.3, cutTop(k), -0.015, 0.015), M.valve));
      const prev = k === 0 ? 0.06 : BAFFLES[k - 1] + 0.015;
      g.add(part(merge(RODS.map(([y, z]) => cylX(0.04, prev - x, -0.015, 12).translate(0, y, z))), M.dark, { edges: false }));
      g.position.x = x; bundle.add(g); return g;
    });
    const groups = [[0, 1], [2, 3], [4], [5, 6]].map((ix) => ix.flatMap((i) => (ROWS[i] ? [ROWS[i]] : [])));
    const tubes = groups.filter((g) => g.length).map((rows) => { const g = part(merge(rows.flatMap((r) => r.pts.map(([y, z]) => uTube(y, z, -0.06, XB)))), M.copper, { edges: false }); bundle.add(g); return g; });

    // shell: front flange, barrel, welded dished head, saddles, shell nozzles
    const shell = new THREE.Group(); root.add(shell);
    shell.add(part(annulus(RO - 0.01, RF, 0.06, 0.18), M.steel));
    glass(cylX(RO, 0.18, SHELL_END, 64, true), shell); glass(dish(RO, 0.34, SHELL_END), shell, 60);
    nozzle(3.9, true, RO - 0.02, 1.02, shell); nozzle(0.42, false, -RO + 0.02, -1.02, shell);
    saddle(1.0, RO, 0, -1.08, shell); saddle(3.7, RO, 0, -1.08, shell);

    const A = channelA(); root.add(A.ch, A.cover, A.bolts, A.coverBolts);

    // flow
    const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
    const tubeFlow = stream([V(-0.68, -1.05), V(-0.68, -0.4), V(-0.3, -0.25), V(2, -0.25), V(XB, -0.25), V(XB + 0.3, 0), V(XB, 0.25), V(2, 0.25), V(-0.3, 0.25), V(-0.68, 0.4), V(-0.68, 1.05)], HUES.red, { count: 70, size: 6, parent: root });
    const zig = [V(3.9, 1.05, 0.32), V(3.9, 0.4, 0.32)];
    for (let k = BAFFLES.length - 1; k >= 0; k--) zig.push(V(BAFFLES[k] + 0.25, 0, 0.32), V(BAFFLES[k], cutTop(k) ? 0.44 : -0.44, 0.32));
    zig.push(V(0.42, -0.1, 0.32), V(0.42, -1.05, 0.32));
    const shellFlow = stream(zig, HUES.blue, { count: 70, size: 6, parent: root });
    for (const f of [tubeFlow, shellFlow]) f.mat.depthTest = false;

    let last = null;
    const show = (o, phi, a) => { o.visible = phi >= a; };
    function pose(theta) {
      const phi = state.phi[0], P = (a, b) => smooth(a, b, phi);
      ts.position.y = (1 - P(0, 12)) * 1.0;
      show(rods, phi, 12); rods.position.x = (1 - P(12, 24)) * 1.3;
      baffles.forEach((g, k) => { const a = 24 + k * 5.5, x = BAFFLES[k]; show(g, phi, a); g.position.x = x + (1 - P(a, a + 9)) * (4.3 - x); });
      tubes.forEach((g, k) => { const a = 60 + k * 13; show(g, phi, a); g.position.x = (1 - P(a, a + 16)) * 4.6; });
      show(shell, phi, 115); shell.position.y = (1 - P(115, 135)) * 1.6;
      bundle.position.x = BX * (1 - P(135, 190));
      show(A.ch, phi, 190); A.ch.position.x = -(1 - P(190, 228)) * 1.4;
      show(A.bolts, phi, 230); A.bolts.position.x = -(1 - P(230, 258)) * 0.6;
      show(A.cover, phi, 260); A.cover.position.x = -(1 - P(260, 296)) * 1.0;
      show(A.coverBolts, phi, 300); A.coverBolts.position.x = -(1 - P(300, 326)) * 0.6;
      const on = state.layers.flow ? P(332, 342) : 0;
      for (const f of [tubeFlow, shellFlow]) { f.mat.opacity = on * 0.9; f.points.visible = on > 0.01; }
      let d = last == null ? 0 : theta - last; if (Math.abs(d) > 90) d = 0; last = theta;
      if (on > 0.01) { tubeFlow.advance(d * 0.012); shellFlow.advance(d * 0.009); }
    }
    const { when } = gates(kit, state);
    return {
      root, pose,
      setLayer(key, on) { if (key === 'shell') L.glassBits.forEach((o) => { o.visible = on; }); },
      callouts: [
        { n: 1, name: 'Channel cover (A)', at: when(262, (v) => A.cover.localToWorld(v.set(-1.42, 0.62, 0.35))) },
        { n: 2, name: 'Channel + pass partition', at: when(192, (v) => A.ch.localToWorld(v.set(-0.8, 0, 0.55))) },
        { n: 3, name: 'Stationary tubesheet', at: when(0, (v) => ts.localToWorld(v.set(0, 0.72, 0.2))) },
        { n: 4, name: 'Tie rods + spacers', at: when(14, (v) => bundle.localToWorld(v.set(1.0, 0.2, 0.5))) },
        { n: 5, name: 'Baffles', at: when(28, (v) => baffles[0].localToWorld(v.set(0, -0.35, 0.42))) },
        { n: 6, name: 'U-tubes, bends free', at: when(64, (v) => tubes[0].localToWorld(v.set(XB + 0.3, 0.2, 0.1))) },
        { n: 7, name: 'Shell (E)', at: when(117, (v) => shell.localToWorld(v.set(2.2, 0.5, 0.38))) },
        { n: 8, name: 'Welded rear head', at: when(117, (v) => shell.localToWorld(v.set(SHELL_END + 0.22, 0.2, 0.3))) },
        { n: 9, name: 'Saddles', at: when(117, (v) => shell.localToWorld(v.set(3.7, -0.95, 0.55))) },
        { n: 10, name: 'Through-bolts', at: when(232, (v) => A.bolts.localToWorld(v.set(0.2, -0.51, 0.51))) },
      ],
      readouts: [
        { label: 'Step', value: ({ phi }) => `${stepOf(phi) + 1} of ${S.length}` },
        { label: 'Now', value: ({ phi }) => S[stepOf(phi)].n },
        { label: 'Bundle', value: ({ phi }) => (phi < 135 ? 'on the stands' : phi < 190 ? { text: 'going in', cls: 'on' } : 'home') },
        { label: 'Tube ends', value: ({ phi }) => (phi < 260 ? 'open to the channel' : phi < 300 ? 'cover going on' : { text: 'closed: remove cover to inspect', cls: 'on' }) },
      ],
    };
  },
};
