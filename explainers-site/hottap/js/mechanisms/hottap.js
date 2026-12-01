/* =========================================================================
   Mechanism: hot tapping a 12-inch branch on a live 24-inch pipeline with a
   1200-class tapping machine.
   Machine data from T.D. Williamson's 1200 RC page and 1200 bulletin: 4- to 20-inch
   taps (1200 RC), 100 bar max working pressure, 72 in (1829 mm) boring bar travel,
   fixed feed 0.004 in per revolution, compensation cylinders on the RC version;
   typical set-up pipeline > tapping fitting > SANDWICH-type valve > adapter > machine,
   pilot drill inside a shell cutter. The page is not a TDW product page: no branding.
   Procedure order (fitting, welds, NDT, valve, machine, pressure test, open valve, tap,
   retract, close valve, bleed, remove machine with coupon) from public hot-tapping guides.
   Scene units: 1 = 100 mm. Pipe axis = x, branch axis = y.
   ========================================================================= */
import { HUES, smooth, clamp01 } from '../kit.js';
import { threadedPart } from '../threads.js';

const R_RUN = 3.048, R_IN = 2.953;                 // 24 in OD 609.6, 9.53 mm wall
const R_BR = 1.62, R_BRI = 1.52;                   // 12 in branch nozzle (323.9 OD)
const FL = { R: 2.415, BC: 2.159, H: 0.127, T: 0.3 };   // 12 in Class 150 flange (illustrative thickness)
const Y_FL = 5.2, Y_V0 = 5.5, Y_V1 = 7.0, Y_A1 = 9.4, Y_M1 = 16.0;
const RC = 1.4, CUT_H = 1.2, PILOT = 1.3;          // shell cutter radius, height, pilot projection below the teeth
const Y_RET = 10.5;                                // cutter teeth when retracted inside the machine
const Y_TOUCH = R_RUN;                             // teeth meet the crown of the pipe
const Y_THRU = Math.sqrt(R_IN * R_IN - RC * RC) - 0.05;  // cut through at the sides of the saddle
const IN = 25.4;
const C = { survey: '#3c4a5c', prep: HUES.grey, set: HUES.ochre, tap: HUES.red, done: HUES.blue };

// ---------- schedule ----------
const S = [
  { n: 'UT survey of main line', a: 0, b: 25 },
  { n: 'Split tee halves on', a: 25, b: 35 },
  { n: 'Welding the fitting', a: 35, b: 55 },
  { n: 'NDT of the welds', a: 55, b: 68 },
  { n: 'Tapping valve on', a: 68, b: 80 },
  { n: 'Adapter on', a: 80, b: 95 },
  { n: 'Machine on, cutter up', a: 95, b: 120 },
  { n: 'Pressure test the stack', a: 120, b: 150 },
  { n: 'Open the valve', a: 150, b: 170 },
  { n: 'Lower in to the pipe', a: 170, b: 190 },
  { n: 'Pilot drill', a: 190, b: 205 },
  { n: 'Shell cutter cuts', a: 205, b: 265 },
  { n: 'Coupon cut free', a: 265, b: 280 },
  { n: 'Retract past the valve', a: 280, b: 305 },
  { n: 'Close the valve', a: 305, b: 318 },
  { n: 'Bleed the stack', a: 318, b: 328 },
  { n: 'Remove the machine', a: 328, b: 345 },
  { n: 'Branch ready', a: 345, b: 360 },
];
const PH = [0, 25, 80, 170, 280];
// API RP 2201 figures shown on the page (secondary sources; check the standard): 4.8 mm (3/16 in) minimum wall for most
// in-service welding, special precautions below 6.4 mm (1/4 in); flow kept moving to cool the weld (liquids typically
// about 0.4 to 1.2 m/s). The 9.3 mm minimum UT reading and 1.2 m/s line velocity are illustrative.
const WALL_MIN = 4.8, WALL_UT = 9.3, VEL = 1.2;
const stepOf = (phi) => { let k = 0; for (let j = 0; j < S.length; j++) if (phi >= S[j].a) k = j; return k; };
// cutter teeth height (scene y) as a function of the procedure angle
function teeth(phi) {
  if (phi < 170) return Y_RET;
  if (phi < 190) return Y_RET + (Y_TOUCH + PILOT - Y_RET) * smooth(170, 190, phi);           // pilot tip reaches the pipe
  if (phi < 205) return Y_TOUCH + PILOT - (PILOT - 0.0) * smooth(190, 205, phi);           // pilot drills, teeth come down to the crown
  if (phi < 265) return Y_TOUCH + (Y_THRU - Y_TOUCH) * ((phi - 205) / 60);                 // fixed feed: linear
  if (phi < 280) return Y_THRU;
  if (phi < 305) return Y_THRU + (Y_RET - Y_THRU) * smooth(280, 305, phi);
  return Y_RET;
}
const travelIn = (phi) => ((Y_RET - teeth(phi)) * 100) / IN;           // boring bar travel from retracted, inches
const cutFrac = (phi) => clamp01((Y_TOUCH - teeth(phi)) / (Y_TOUCH - Y_THRU));
const revs = (phi) => (phi < 205 ? 0 : Math.round(((Math.min(Y_TOUCH - teeth(phi), Y_TOUCH - Y_THRU) * 100) / IN) / 0.004));

export default {
  id: 'hottap',
  meta: {
    pageTitle: 'Hot Tapping a 24-inch Pipeline',
    fig: 'Fig. 07',
    caption: 'Hot tap · 12 in branch on a live 24 in line · 1200-class tapping machine',
    title: 'Hot tapping a <em>live</em> pipeline',
    lede: 'A 12-inch branch cut into a 24-inch line while it keeps flowing, after a UT survey and the API RP 2201 checks. Machine figures from T.D. Williamson\'s 1200 RC data (72 in boring bar, 0.004 in per rev feed, 100 bar max); fitting, valve and stack proportions are illustrative.',
    titleBlock: { title: 'Hot tap 24×12', dwg: 'HT-2412-007', scale: 'NTS' },
    alt: 'Interactive 3D hot tap of a 12 inch branch on a 24 inch pipeline',
    layout: 'sheet',
  },
  cycle: 360,
  start: 2,
  phases: [
    { name: 'Survey + limits', nick: 'check', list: 'Survey', short: 'SURVEY', key: 'UT survey, API 2201 checks', color: C.survey,
      text: 'Before any welding, the main line is UT surveyed where the tee and its welds will sit, for wall thickness and laminations. API RP 2201 generally wants at least 4.8 mm (3/16 in) of wall, with special precautions below 6.4 mm, so the arc cannot burn through; this line reads 9.3 mm. The line must keep flowing to carry weld heat away, and hot tapping is avoided on oxygen, caustic, H2S, hydrogen at high partial pressure and flammable mixtures.' },
    { name: 'Fitting', nick: 'weld', list: 'Fitting', short: 'FITTING', key: 'Fitting, welds, valve', color: C.prep,
      text: 'Two halves of a full-encirclement split tee close round the flowing pipe and are welded to it: the long seams first, then the end fillets, with the line still in service. The welds are inspected, and a full-bore tapping valve is bolted to the branch flange.' },
    { name: 'Set-up', nick: 'stack', list: 'Set-up', short: 'SET-UP', key: 'Adapter, machine, test', color: C.set,
      text: 'An adapter and the tapping machine go on top of the valve with the cutter pulled up inside. The whole stack is pressure tested against the closed valve, then the valve is opened so the cutter can pass straight through it.' },
    { name: 'Tap', nick: 'cut', list: 'Tap', short: 'TAP', key: 'Pilot and shell cutter', color: C.tap,
      text: 'The boring bar lowers the cutter to the pipe. The pilot drill goes through first, then the shell cutter cuts a saddle-shaped coupon at a fixed 0.004 in per revolution. Wires on the pilot catch the coupon so it cannot fall into the line.' },
    { name: 'Retract', nick: 'lift', list: 'Retract', short: 'RETRACT', key: 'Retract, close, remove', color: C.done,
      text: 'The cutter and coupon come back up above the valve, the valve is closed, and the stack is bled down. The machine comes off with the coupon still on the pilot, leaving a live, valved 12-inch branch ready for new piping.' },
  ],
  bounds: () => PH,
  instances: { count: 1, label: 'Tap', short: 'Tap', offset: [0] },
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
  gauge: { max: 72, minor: 2, major: 12, label: 'BORING BAR · in', unit: 'in', value: (s) => travelIn(s.phi[0]), readout: (v) => v.toFixed(1) },
  plot: { label: 'Boring bar travel through the procedure', x: (phi) => phi / 360, y: (phi) => travelIn(phi), yUnit: 'in', xTicks: ['start', 'procedure', 'done'], yMin: 72 },
  chart: { label: 'Procedure', note: 'Drag to scrub. The line keeps flowing the whole time.', markers: S.filter((s) => !PH.includes(s.a)).map((s) => ({ at: s.a, kind: 'tick' })) },
  layers: [{ key: 'glass', label: 'See-through', on: true }, { key: 'flow', label: 'Line flow', on: true }],
  actions: [
    { label: 'Jump to the cut', run: () => window.__sheet?.jumpTo(230, 0) },
  ],
  view: { target: [0.8, 9.0, 0], dir: [0.75, 0.32, 1], radius: 14.2, radiusFigure: 13.6, radiusCompact: 16, minDist: 8, maxDist: 120,
    box: [[-7, -3.4, -3.4], [8.5, 20.5, 3.4]] },
  compactCallouts: [1, 2, 4, 6, 9, 11],

  build(kit, { state }) {
    const { THREE, part, ghost, M, xCyl, scene, camera, stream, toon } = kit;
    const root = new THREE.Group(); scene.add(root);
    const glassBits = [];
    const D2R = Math.PI / 180;
    const cylY = (r, y0, y1, seg = 48) => new THREE.CylinderGeometry(r, r, y1 - y0, seg).translate(0, (y0 + y1) / 2, 0);
    const cylX = (r, x0, x1, seg = 48) => xCyl(r, x1 - x0, seg).translate((x0 + x1) / 2, 0, 0);
    const box = (sx, sy, sz, x, y, z) => new THREE.BoxGeometry(sx, sy, sz).translate(x, y, z);
    const lathe = (pts, seg = 64) => { const g = new THREE.LatheGeometry([...pts, pts[0]].map(([r, y]) => new THREE.Vector2(r, y)), seg); const n = g.toNonIndexed(); n.computeVertexNormals(); return n; };
    const tubeY = (ri, ro, y0, y1, seg = 64) => lathe([[ri, y0], [ro, y0], [ro, y1], [ri, y1]], seg);
    function flangeY(y0, y1, rIn) {
      const s = new THREE.Shape(); s.absarc(0, 0, FL.R, 0, Math.PI * 2, false);
      const h = new THREE.Path(); h.absarc(0, 0, rIn, 0, Math.PI * 2, true); s.holes.push(h);
      for (let k = 0; k < 12; k++) { const a = (k + 0.5) / 12 * Math.PI * 2; const p = new THREE.Path(); p.absarc(FL.BC * Math.cos(a), FL.BC * Math.sin(a), FL.H, 0, Math.PI * 2, true); s.holes.push(p); }
      return new THREE.ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false, curveSegments: 40 }).rotateX(-Math.PI / 2).translate(0, y0, 0);
    }
    function bolts(y0, y1) {
      const rods = [];
      for (let k = 0; k < 12; k++) { const a = (k + 0.5) / 12 * Math.PI * 2, x = FL.BC * Math.cos(a), z = FL.BC * Math.sin(a); rods.push({ a: [x, y0, z], b: [x, y1, z], r: 0.1 }); }
      return threadedPart(kit, rods, M.dark);
    }
    function mergeG(geos) {
      const pos = [], nor = [];
      for (const g0 of geos) { const g = g0.index ? g0.toNonIndexed() : g0; const p = g.attributes.position.array, n = g.attributes.normal.array; for (let k = 0; k < p.length; k++) { pos.push(p[k]); nor.push(n[k]); } }
      const out = new THREE.BufferGeometry();
      out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      return out;
    }
    function glass(geo, parent, th = 30) {
      const m = new THREE.Mesh(geo, M.glass); m.renderOrder = 2;
      const gh = ghost(geo, th); parent.add(m, gh); glassBits.push(m); return m;
    }

    // ================= the live 24-inch line =================
    const run = new THREE.Group(); root.add(run);
    run.add(part(cylX(R_RUN, -9, -4.3, 72), M.steel), part(cylX(R_RUN, 4.3, 9, 72), M.steel));
    glass(cylX(R_RUN, -4.3, 4.3, 72).toNonIndexed(), run);
    // the line the cutter will follow on the pipe wall
    const cutPts = []; for (let k = 0; k <= 96; k++) { const a = k / 96 * Math.PI * 2, x = RC * Math.cos(a), z = RC * Math.sin(a); cutPts.push(new THREE.Vector3(x, Math.sqrt(R_RUN * R_RUN - z * z) + 0.005, z)); }
    const cutLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(cutPts), new THREE.LineDashedMaterial({ color: 0xe5482f, dashSize: 0.12, gapSize: 0.08 }));
    cutLine.computeLineDistances(); run.add(cutLine);
    const flow = stream([new THREE.Vector3(-9, 0.6, 1.1), new THREE.Vector3(0, 0.6, 1.1), new THREE.Vector3(9, 0.6, 1.1)], HUES.blue, { count: 40, size: 5, parent: root });
    const flow2 = stream([new THREE.Vector3(-9, -1.0, -0.8), new THREE.Vector3(0, -1.0, -0.8), new THREE.Vector3(9, -1.0, -0.8)], HUES.blue, { count: 40, size: 5, parent: root });

    // ================= full-encirclement split tee =================
    const sleeveHalf = (top) => {
      const g = new THREE.CylinderGeometry(3.32, 3.32, 8.0, 64, 1, true, top ? -Math.PI / 2 : Math.PI / 2, Math.PI).rotateZ(Math.PI / 2);
      return g;
    };
    const teeTop = new THREE.Group(), teeBot = new THREE.Group();
    glass(sleeveHalf(true), teeTop);
    glass(tubeY(R_BRI, 1.8, 2.9, Y_FL), teeTop);
    teeTop.add(part(flangeY(Y_FL, Y_FL + FL.T, R_BRI), M.steel, { edges: 25 }));
    glass(sleeveHalf(false), teeBot);
    root.add(teeTop, teeBot);
    // welds: two long seams at the sides, two end fillets
    const hotMat = toon('#a4afbe');
    const welds = new THREE.Group();
    welds.add(part(box(8.0, 0.12, 0.1, 0, 0, 3.34), hotMat, { edges: false }), part(box(8.0, 0.12, 0.1, 0, 0, -3.34), hotMat, { edges: false }));
    for (const x of [-4.0, 4.0]) welds.add(part(new THREE.TorusGeometry(3.25, 0.08, 8, 72).rotateY(Math.PI / 2).translate(x, 0, 0), hotMat, { edges: false }));
    root.add(welds);
    const probe = part(box(0.35, 0.25, 0.35, 0, 0, 0), toon(HUES.blue), { edges: 20 });
    const utPts = [];
    for (let i = 0; i <= 16; i++) for (let j = 0; j <= 10; j++) { const x = -4.4 + i * 0.55, a = (-75 + j * 15) * D2R; utPts.push(x, R_RUN * Math.cos(a) + 0.03, R_RUN * Math.sin(a) + 0.03 * Math.sign(Math.sin(a))); }
    const utGeo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(utPts, 3));
    const utGrid = new THREE.Points(utGeo, new THREE.PointsMaterial({ color: 0x2f7de1, size: 6, sizeAttenuation: false }));
    const UT_N = utPts.length / 3; root.add(utGrid);
    root.add(probe);

    // ================= tapping valve (full bore, gate slides sideways) =================
    const valve = new THREE.Group(); root.add(valve);
    glass(box(9.0, Y_V1 - Y_V0, 4.6, 2.0, (Y_V0 + Y_V1) / 2, 0), valve);
    valve.add(part(flangeY(Y_V0, Y_V0 + 0.25, R_BRI), M.steel, { edges: 25 }), part(flangeY(Y_V1 - 0.25, Y_V1, R_BRI), M.steel, { edges: 25 }));
    valve.add(part(cylX(0.08, 6.5, 8.6).translate(0, (Y_V0 + Y_V1) / 2, 0), M.valve));
    const vwheel = new THREE.Group();
    vwheel.add(part(new THREE.TorusGeometry(0.75, 0.06, 8, 48).rotateY(Math.PI / 2), M.dark, { edges: false }));
    vwheel.add(part(cylX(0.06, -0.05, 0.05).scale(1, 12, 12), M.dark, { edges: false }));
    vwheel.position.set(8.6, (Y_V0 + Y_V1) / 2, 0); valve.add(vwheel);
    const gate = part(box(3.5, 0.5, 3.5, 0, (Y_V0 + Y_V1) / 2, 0), M.alloy);
    valve.add(gate);
    const vbolts = bolts(Y_FL - 0.05, Y_V0 + 0.4); root.add(vbolts);

    // ================= adapter + tapping machine =================
    const stack = new THREE.Group(); root.add(stack);
    const adapter = new THREE.Group(); stack.add(adapter);
    adapter.add(part(tubeY(1.6, 1.9, Y_V1 + 0.3, Y_A1 - 0.3), M.steel), part(flangeY(Y_V1, Y_V1 + 0.3, 1.6), M.steel, { edges: 25 }), part(flangeY(Y_A1 - 0.3, Y_A1, 1.6), M.steel, { edges: 25 }));
    const machine = new THREE.Group(); stack.add(machine);
    glass(cylY(1.75, Y_A1 + 0.3, Y_M1, 64), machine);
    machine.add(part(flangeY(Y_A1, Y_A1 + 0.3, 1.6), M.steel, { edges: 25 }));
    machine.add(part(box(4.2, 2.0, 3.0, 0, Y_M1 + 1.0, 0), M.alloy));                                     // drive head / gearbox
    machine.add(part(cylY(0.45, Y_M1 + 2.0, Y_M1 + 3.4, 32).translate(-1.1, 0, 0), M.dark), part(cylY(0.45, Y_M1 + 2.0, Y_M1 + 3.4, 32).translate(1.1, 0, 0), M.dark));   // drive and feed motors
    const comp = new THREE.Group();                                                                         // compensation cylinders (RC)
    for (const x of [-2.4, 2.4]) { comp.add(part(cylY(0.35, Y_A1 + 1.0, Y_M1 - 1.0, 32).translate(x, 0, 0), M.valve)); comp.add(part(box(0.7, 0.15, 0.3, x * 0.85, Y_A1 + 1.2, 0), M.steel), part(box(0.7, 0.15, 0.3, x * 0.85, Y_M1 - 1.2, 0), M.steel)); }
    machine.add(comp);
    const mbolts = bolts(Y_V1 - 0.1, Y_V1 + 0.45), abolts = bolts(Y_A1 - 0.45, Y_A1 + 0.45);
    adapter.add(mbolts); machine.add(abolts);
    // boring bar, cutter holder, shell cutter, pilot drill with coupon-retaining wires
    const cutter = new THREE.Group(); stack.add(cutter);
    cutter.add(part(cylY(0.5, CUT_H + 0.5, 13, 32), M.valve));                                            // boring bar (local: teeth at y = 0)
    cutter.add(part(cylY(1.2, CUT_H, CUT_H + 0.5, 48), M.alloy));                                        // cutter holder
    cutter.add(part(tubeY(RC - 0.08, RC + 0.04, 0, CUT_H, 72), M.steel));                                // shell cutter
    const teethG = []; for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2; teethG.push(box(0.08, 0.12, 0.2, 0, -0.04, 0).rotateY(-a).translate(RC * Math.cos(a), 0, RC * Math.sin(a))); }
    cutter.add(part(mergeG(teethG), M.dark, { edges: false }));
    cutter.add(part(cylY(0.2, -PILOT + 0.25, CUT_H, 24), M.valve), part(new THREE.ConeGeometry(0.2, 0.25, 24).rotateX(Math.PI).translate(0, -PILOT + 0.125, 0), M.valve));
    for (const s of [1, -1]) cutter.add(part(new THREE.TorusGeometry(0.22, 0.025, 6, 16, Math.PI).rotateY(Math.PI / 2).translate(0, -PILOT + 0.45, 0).rotateY(s > 0 ? 0 : Math.PI / 2), M.dark, { edges: false }));
    // coupon: the saddle of pipe wall inside the cutter circle
    const coupon = (() => {
      const R0 = RC - 0.02, nr = 10, na = 48, pos = [];
      const P = (rho, a, outer) => { const x = rho * Math.cos(a), z = rho * Math.sin(a); return [x, Math.sqrt((outer ? R_RUN : R_IN) ** 2 - z * z), z]; };
      for (let i = 0; i < nr; i++) for (let j = 0; j < na; j++) {
        const r0 = R0 * i / nr, r1 = R0 * (i + 1) / nr, a0 = j / na * Math.PI * 2, a1 = (j + 1) / na * Math.PI * 2;
        for (const outer of [true, false]) {
          const q = [P(r0, a0, outer), P(r1, a0, outer), P(r1, a1, outer), P(r0, a1, outer)];
          const tri = outer ? [q[0], q[2], q[1], q[0], q[3], q[2]] : [q[0], q[1], q[2], q[0], q[2], q[3]];
          tri.forEach((v) => pos.push(...v));
        }
      }
      for (let j = 0; j < na; j++) {
        const a0 = j / na * Math.PI * 2, a1 = (j + 1) / na * Math.PI * 2;
        const o0 = P(R0, a0, true), o1 = P(R0, a1, true), i0 = P(R0, a0, false), i1 = P(R0, a1, false);
        [o0, i0, i1, o0, i1, o1].forEach((v) => pos.push(...v));
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
      return part(g, toon('#dde3ec', { side: THREE.DoubleSide }), { edges: 40 });
    })();
    root.add(coupon);
    // new branch spool after the machine comes off
    const spool = new THREE.Group(); root.add(spool);
    spool.add(part(flangeY(Y_V1, Y_V1 + 0.3, R_BRI), M.steel, { edges: 25 }), part(tubeY(R_BRI, R_BR, Y_V1 + 0.3, Y_V1 + 3.2), M.steel), bolts(Y_V1 - 0.1, Y_V1 + 0.45));

    // ---------- pose ----------
    const hot = new THREE.Color('#e5482f'), cool = new THREE.Color('#a4afbe');
    let last = null;
    function pose(theta, dt) {
      const phi = state.phi[0];
      const P = (a, b) => smooth(a, b, phi);
      // fitting
      // UT survey: the probe walks the grid of readings, rows of points appear behind it
      utGrid.visible = phi < 40; utGeo.setDrawRange(0, Math.round(UT_N * clamp01(phi / 22)));
      teeTop.visible = phi >= 25; teeBot.visible = phi >= 25;
      teeTop.position.y = (1 - P(25, 33)) * 5; teeBot.position.y = -(1 - P(27, 35)) * 5;
      const w = P(35, 55);
      welds.visible = phi >= 35; welds.scale.set(Math.max(0.01, w), 1, 1);
      hotMat.color.copy(cool).lerp(hot, phi < 55 ? 1 - Math.max(0, (phi - 45) / 20) : Math.max(0, 1 - (phi - 55) / 10));
      probe.visible = phi < 22 || (phi >= 55 && phi < 68);
      if (phi < 22) { const u = phi / 22, col = Math.floor(u * 17) % 17, a = (-75 + 150 * ((u * 17) % 1)) * D2R; probe.position.set(-4.4 + col * 0.55, R_RUN * Math.cos(a) + 0.15, R_RUN * Math.sin(a) + 0.15); }
      else if (probe.visible) { const u = (phi - 55) / 13; probe.position.set(-4 + 8 * u, 0.2, 3.5); }
      // valve: bolted on, then the gate slides open and later closes
      valve.visible = phi >= 65; valve.position.y = (1 - P(65, 78)) * 4; vbolts.visible = phi >= 74;
      const open = P(150, 168) * (1 - P(305, 317));
      gate.position.x = open * 4.6; vwheel.rotation.x = open * 6 * Math.PI;
      // adapter and machine come down, and go away with the coupon at the end
      const off = P(328, 345);
      adapter.visible = phi >= 80; adapter.position.y = (1 - P(80, 94)) * 5 + off * 9; adapter.position.x = off * 6;
      machine.visible = phi >= 95; machine.position.y = (1 - P(95, 118)) * 7 + off * 9; machine.position.x = off * 6;
      const yt = teeth(phi);
      cutter.visible = phi >= 95; cutter.position.set(off * 6, yt + (1 - P(95, 118)) * 7 + off * 9, 0);
      cutter.rotation.y = phi >= 190 && phi < 270 ? -(phi - 190) * 0.6 : cutter.rotation.y;
      // coupon: part of the pipe until cut free, then rides up on the pilot
      const freed = phi >= 265;
      coupon.visible = phi >= 205 && phi < 345;
      coupon.position.set(freed ? off * 6 : 0, freed ? yt - Y_THRU + off * 9 : 0, 0);
      cutLine.visible = phi >= 205 && phi < 345;
      spool.visible = phi >= 345; spool.position.y = (1 - P(345, 356)) * 4;
      // line flow, tied to theta so scrubbing is consistent
      const on = state.layers.flow;
      for (const f of [flow, flow2]) { f.mat.opacity = on ? 0.85 : 0; f.points.visible = on; }
      let d = last == null ? 0 : theta - last; if (Math.abs(d) > 90) d = 0; last = theta;
      if (on) { const s = 0.004 + d * 0.004; flow.advance(Math.max(0.002, s)); flow2.advance(Math.max(0.002, s)); }
    }

    const tmp = new THREE.Vector3();
    const hide = (v) => { camera.getWorldDirection(tmp); return v.copy(camera.position).addScaledVector(tmp, -1); };
    const during = (a, b, f) => (v) => { const p = state.phi[0]; return p >= a && p < b ? f(v) : hide(v); };
    return {
      root, pose,
      setLayer(key, on) { if (key === 'glass') glassBits.forEach((m) => { m.visible = on; }); },
      callouts: [
        { n: 1, name: '24 in line, flowing', at: during(0, 360, (v) => v.set(-7.5, 2.4, 1.8)) },
        { n: 2, name: 'Split tee (full encirclement)', at: during(30, 360, (v) => v.set(-3.0, 2.2, 2.4)) },
        { n: 13, name: 'UT survey grid', at: during(4, 25, (v) => v.set(-2.2, R_RUN * Math.cos(0.5), R_RUN * Math.sin(0.5))) },
        { n: 3, name: 'Welds', at: during(38, 80, (v) => v.set(2.0, 0.1, 3.4)) },
        { n: 4, name: '12 in branch flange', at: during(30, 360, (v) => v.set(-1.6, Y_FL + 0.3, 1.6)) },
        { n: 5, name: 'Tapping valve (full bore)', at: during(70, 360, (v) => v.set(6.0, Y_V1, 2.3)) },
        { n: 6, name: 'Adapter', at: during(88, 328, (v) => adapter.localToWorld(v.set(-1.3, 8.2, 1.3))) },
        { n: 7, name: 'Tapping machine housing', at: during(100, 335, (v) => machine.localToWorld(v.set(-1.2, 14.5, 1.2))) },
        { n: 8, name: 'Compensation cylinders', at: during(100, 335, (v) => machine.localToWorld(v.set(2.4, 12.5, 0.35))) },
        { n: 9, name: 'Shell cutter', at: during(100, 335, (v) => cutter.localToWorld(v.set(RC, 0.6, 0))) },
        { n: 10, name: 'Pilot drill + coupon wires', at: during(100, 335, (v) => cutter.localToWorld(v.set(0.2, -PILOT + 0.5, 0))) },
        { n: 11, name: 'Coupon', at: during(205, 345, (v) => coupon.localToWorld(v.set(0.6, Math.sqrt(R_RUN ** 2 - 0.36) , 0.6))) },
        { n: 12, name: 'New branch spool', at: during(350, 360, (v) => v.set(-1.62, Y_V1 + 2.2, 0.6)) },
      ],
      readouts: [
        { label: 'Now', value: ({ phi }) => S[stepOf(phi)].n },
        { label: 'Wall (UT)', value: ({ phi }) => (phi < 22 ? `scanning · ${Math.round(clamp01(phi / 22) * 187)} of 187 points` : { text: `${WALL_UT} mm min ≥ ${WALL_MIN} mm`, cls: 'on' }) },
        { label: 'Line flow', value: ({ phi }) => (phi >= 120 && phi < 150 ? { text: 'live · stack under test', cls: 'hot' } : phi >= 35 && phi < 55 ? { text: `${VEL} m/s · cooling the weld`, cls: 'on' } : `${VEL} m/s · live`) },
        { label: 'Cut', value: ({ phi }) => (phi < 205 ? `bar ${Math.round(travelIn(phi) * IN)} of 1829 mm` : phi < 265 ? `${Math.round(cutFrac(phi) * 100)} % · ${revs(phi)} revs` : { text: `through · ${revs(265)} revs`, cls: 'on' }) },
      ],
    };
  },
};
