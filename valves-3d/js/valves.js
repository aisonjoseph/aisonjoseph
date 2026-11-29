/* =========================================================================
   Valve definitions. Each valve:
     id, name, blurb, facts (typical, for the compare table), steps [{ n, t }]
     build() -> {
       root,
       parts:   [{ obj, keys: [[s, [dx,dy,dz], spin?], ...], label? }]  assembly keyframes in step units
       operate(open, fwd)   moves only the operating parts (inner groups) for opening 0..1
       flow(open, fwd)      -> { paths: [[Vector3...]], rate } for the particles (qualitative)
       readout(open, fwd)   -> short text for the operator position
       labels: [{ name, obj, p: [x,y,z] }]
     }
   NPS 4 Class 150, flanged. Face-to-face from ASME B16.10 (Wermac table): gate 229, plug short
   pattern 229, ball 229, globe and swing check 292. Butterfly double-flanged length is illustrative.
   Internal proportions, turns and strokes are illustrative.
   ========================================================================= */
import {
  THREE, M, HUES, D2R, part, glass, group, revY, revX, shellY, cylX, cylY, coneY, tubeX, tubeY, box, holedDisc, ring, merge,
  helixY, flangedEnds, studsY, nutsY, studsX, handwheel, packing, flowArrow, toon, FL, clamp01, smooth,
} from './lib.js';

const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
const inner = (...kids) => { const g = group(...kids); const h = new THREE.Group(); h.add(g); h.userData.inner = g; return h; };   // handle (assembly) > inner (operation)
const straight = (y, zs = [-0.25, 0, 0.25], x0 = -1.9, x1 = 1.9) => zs.map((z) => [V(x0, y, z), V(-0.6, y, z), V(0.6, y, z), V(x1, y, z)]);

/* ============================== GATE ============================== */
const gate = {
  id: 'gate', name: 'Gate valve', kind: 'OS&Y, bolted bonnet, flexible wedge',
  blurb: 'A wedge rises out of the bore on a non-rotating stem. Full bore when open, for on/off service.',
  facts: { ftf: '229 mm', motion: 'Multi-turn, rising non-rotating stem (OS&Y)', travel: '≈ 13 turns (illustrative)', flow: 'Typically bidirectional',
    throttle: 'No: on/off only', dp: 'Very low (straight full bore)', shutoff: 'Good', use: 'Isolation in liquid and gas lines' },
  steps: [
    { n: 'Body', t: 'The cast body with its two raised-face flanges (NPS 4 Class 150: 230 mm OD, 8 × 5/8 in bolts) and the bonnet flange on top.' },
    { n: 'Seat rings', t: 'Two seat rings go into the body, each tilted about 5° to match the taper of the wedge.' },
    { n: 'Stem into bonnet', t: 'The stem goes into the bonnet from below until its shoulder meets the backseat, which can seal the packing chamber when the valve is fully open.' },
    { n: 'Wedge onto stem', t: 'The wedge slides onto the T-head at the bottom of the stem. The flexible wedge can twist slightly to follow both seats.' },
    { n: 'Bonnet gasket', t: 'A new gasket goes on the body\'s bonnet flange.' },
    { n: 'Lower the bonnet', t: 'Bonnet, stem and wedge go down together as one assembly, with the wedge entering between the seats.' },
    { n: 'Bonnet studs', t: 'Studs and nuts clamp the bonnet to the body, tightened evenly in a cross pattern.' },
    { n: 'Packing', t: 'Packing rings go into the stuffing box around the stem, each joint staggered from the last.' },
    { n: 'Gland', t: 'The gland and its flange press on the packing; two eyebolt nuts set the packing load.' },
    { n: 'Yoke nut', t: 'The yoke (stem) nut threads onto the stem and is held in the top of the yoke. It turns; the stem does not.' },
    { n: 'Handwheel', t: 'The handwheel keys onto the yoke nut and a nut holds it. Turning it lifts the stem without the wheel rising.' },
    { n: 'Operate', t: 'Turn the handwheel: the stem rises, the wedge lifts clear of the bore. Use it fully open or fully shut.' },
  ],
  view: { target: [0, 2.1, 0], dist: 14 },
  build() {
    const L = 2.29, HB = 2.6, LIFT = 1.12, TURNS = 13;
    const body = group(
      flangedEnds(L),
      glass(tubeX(0.51, 0.6, -1.0, -0.62)), glass(tubeX(0.51, 0.6, 0.62, 1.0)),
      glass(revY([[0, -0.86], [0.45, -0.86], [0.74, -0.6], [0.74, 0.95], [0.64, 0.95], [0.64, -0.5], [0.4, -0.74], [0, -0.74]])),
      part(holedDisc('y', 1.0, 0.64, 0.95, 1.07, ring(8, 0.86).map(([x, z]) => [x, z, 0.05])), M.steel, { edges: 25 }),
    );
    const seatL = part(tubeX(0.38, 0.54, -0.04, 0.04), M.valve); seatL.rotation.z = 5 * D2R; seatL.position.x = -0.24;
    const seatR = part(tubeX(0.38, 0.54, -0.04, 0.04), M.valve); seatR.rotation.z = -5 * D2R; seatR.position.x = 0.24;
    const seats = group(seatL, seatR);
    const wg = new THREE.CylinderGeometry(0.56, 0.56, 0.36, 48).rotateZ(Math.PI / 2);
    const p = wg.attributes.position;
    for (let k = 0; k < p.count; k++) p.setX(k, p.getX(k) * (0.18 + p.getY(k) * 0.0875) / 0.18);
    wg.computeVertexNormals();
    const wedge = inner(part(wg, M.alloy), part(box(0.18, 0.26, 0.22, 0, 0.62, 0), M.alloy));
    const stem = inner(part(cylY(0.085, 0.62, 3.75, 24), M.valve), part(box(0.22, 0.07, 0.2, 0, 0.63, 0), M.valve), helixY(0.088, 2.6, 3.7, 14));
    const bonnet = group(
      part(holedDisc('y', 1.0, 0.1, 1.085, 1.2, ring(8, 0.86).map(([x, z]) => [x, z, 0.05])), M.steel, { edges: 25 }),
      part(revY([[0.1, 1.2], [0.36, 1.2], [0.3, 1.6], [0.3, 1.95], [0.2, 1.95], [0.2, 1.62], [0.1, 1.62]]), M.steel, { edges: 25 }),
      part(box(0.12, 1.02, 0.18, -0.37, 2.45, 0), M.steel), part(box(0.12, 1.02, 0.18, 0.37, 2.45, 0), M.steel),
      part(box(0.86, 0.08, 0.22, 0, 1.97, 0), M.steel), part(box(0.86, 0.1, 0.22, 0, 2.98, 0), M.steel),
      part(holedDisc('y', 0.26, 0.12, 2.93, 3.06), M.steel),
    );
    const gasket = part(tubeY(0.64, 0.92, 1.07, 1.085), M.rubber, { edges: false });
    const studs = studsY(8, 0.86, 0.98, 1.36, 0.045);
    const nuts = nutsY(8, 0.86, 1.2, 0.09, 0.16);
    const pack = packing(0.09, 0.2, 1.62, 1.9, 4);
    const gland = group(part(tubeY(0.09, 0.19, 1.9, 2.04), M.valve), part(holedDisc('y', 0.27, 0.09, 2.04, 2.1, [[0.2, 0, 0.03], [-0.2, 0, 0.03]]), M.valve),
      nutsY(2, 0.2, 2.1, 0.06, 0.09, 0));
    const ynut = inner(part(cylY(0.15, 3.06, 3.24, 6), M.dark, { edges: 20 }));
    const wheel = inner(handwheel(0.6, 3.3), part(cylY(0.07, 3.36, 3.44, 6), M.dark, { edges: 20 }));
    const root = group(body, seats, wedge, stem, bonnet, gasket, studs, nuts, ...pack, gland, ynut, wheel);
    const parts = [
      { obj: body, keys: [[0, [0, -2, 0]], [0.8, [0, 0, 0]]] },
      { obj: seats, keys: [[1, [0, 2.4, 0]], [1.8, [0, 0, 0]]] },
      { obj: bonnet, keys: [[2, [0, HB + 2, 0]], [2.5, [0, HB, 0]], [5, [0, HB, 0]], [5.9, [0, 0, 0]]] },
      { obj: stem, keys: [[2.3, [0, HB - 1.4, 0]], [2.95, [0, HB, 0]], [5, [0, HB, 0]], [5.9, [0, 0, 0]]] },
      { obj: wedge, keys: [[3, [0, HB, 1.3]], [3.85, [0, HB, 0]], [5, [0, HB, 0]], [5.9, [0, 0, 0]]] },
      { obj: gasket, keys: [[4, [0, 1.2, 0]], [4.8, [0, 0, 0]]] },
      { obj: studs, keys: [[6, [0, 0.8, 0]], [6.5, [0, 0, 0]]] },
      { obj: nuts, keys: [[6.35, [0, 0.6, 0], 3], [6.9, [0, 0, 0], 0]] },
      ...pack.map((r, k) => ({ obj: r, keys: [[7 + k * 0.15, [0, 2.2, 0]], [7.5 + k * 0.15, [0, 0, 0]]] })),
      { obj: gland, keys: [[8, [0, 1.0, 0]], [8.8, [0, 0, 0]]] },
      { obj: ynut, keys: [[9, [0, 1.0, 0], 3], [9.85, [0, 0, 0], 0]] },
      { obj: wheel, keys: [[10, [0, 1.2, 0]], [10.8, [0, 0, 0]]] },
    ];
    return {
      root, parts,
      operate(o) {
        const lift = LIFT * o;
        wedge.userData.inner.position.y = lift; stem.userData.inner.position.y = lift;
        wheel.userData.inner.rotation.y = -o * TURNS * Math.PI * 2;
        ynut.userData.inner.rotation.y = -o * TURNS * Math.PI * 2;
      },
      flow(o) {
        const top = Math.min(0.51, -0.56 + LIFT * o), band = top + 0.51;
        if (band < 0.04) return { paths: [], rate: 0 };
        const y = -0.51 + band / 2;
        return { paths: straight(y, [-0.3 * Math.min(1, band), 0, 0.3 * Math.min(1, band)]), rate: band / 1.02 };
      },
      readout(o) { return `stem ${Math.round(LIFT * o * 100)} mm up · ${(TURNS * o).toFixed(1)} of ${TURNS} turns`; },
      labels: [
        { name: 'Body', obj: body, p: [-0.7, -0.6, 0.4] }, { name: 'Seat rings', obj: seats, p: [0.24, -0.45, 0.1] },
        { name: 'Wedge', obj: wedge, p: [0, 0.2, 0.3] }, { name: 'Stem', obj: stem, p: [0, 2.4, 0.08] },
        { name: 'Bonnet + yoke', obj: bonnet, p: [0.37, 2.4, 0.09] }, { name: 'Bonnet gasket', obj: gasket, p: [0.9, 1.08, 0.2] },
        { name: 'Studs + nuts', obj: nuts, p: [-0.6, 1.25, 0.6] }, { name: 'Packing', obj: pack[3], p: [0.19, 1.88, 0.05] },
        { name: 'Gland', obj: gland, p: [0.27, 2.07, 0] }, { name: 'Yoke nut', obj: ynut, p: [0.14, 3.15, 0.05] },
        { name: 'Handwheel', obj: wheel, p: [-0.55, 3.3, 0.2] },
      ],
    };
  },
};

export const VALVES = [gate];
