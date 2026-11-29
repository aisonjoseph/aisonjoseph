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
  helixY, flangedEnds, studsY, nutsY, studsX, handwheel, packing, flowArrow, toon, FL, clamp01, smooth, cylZ, rectFlangeY, studsAt, nutsAt,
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
  view: { target: [0, 2.5, 0], dist: 16 },
  build() {
    const L = 2.29, HB = 2.6, LIFT = 1.12, TURNS = 13;
    // bonnet joint: a rounded-rectangle flange, narrow along the pipe so it clears the end flanges
    // (their inner faces are 89 mm from the centre on this 229 mm valve), long across it
    const GBF = { hx: 0.74, hz: 1.02, pts: [[-0.6, -0.84], [-0.6, -0.42], [-0.6, 0.42], [-0.6, 0.84], [0.6, -0.84], [0.6, -0.42], [0.6, 0.42], [0.6, 0.84]] };
    GBF.holes = GBF.pts.map(([x, z]) => [x, z, 0.05]);
    const body = group(
      flangedEnds(L),
      glass(tubeX(0.51, 0.6, -1.0, -0.62)), glass(tubeX(0.51, 0.6, 0.62, 1.0)),
      glass(revY([[0, -0.86], [0.45, -0.86], [0.74, -0.6], [0.74, 0.95], [0.64, 0.95], [0.64, -0.5], [0.4, -0.74], [0, -0.74]])),
      part(rectFlangeY(GBF.hx, GBF.hz, 0.2, 0.95, 1.07, 0.64, GBF.holes), M.steel, { edges: 25 }),
    );
    const seatL = part(tubeX(0.38, 0.54, -0.04, 0.04), M.valve); seatL.rotation.z = 5 * D2R; seatL.position.x = -0.24;
    const seatR = part(tubeX(0.38, 0.54, -0.04, 0.04), M.valve); seatR.rotation.z = -5 * D2R; seatR.position.x = 0.24;
    const seats = group(seatL, seatR);
    const wg = new THREE.CylinderGeometry(0.56, 0.56, 0.36, 48).rotateZ(Math.PI / 2);
    const p = wg.attributes.position;
    for (let k = 0; k < p.count; k++) p.setX(k, p.getX(k) * (0.18 + p.getY(k) * 0.0875) / 0.18);
    wg.computeVertexNormals();
    const wedge = inner(part(wg, M.alloy), part(box(0.18, 0.26, 0.22, 0, 0.62, 0), M.alloy));
    // the bonnet has a chamber the wedge rises into, so the stuffing box and yoke sit higher (D = 0.65)
    const D = 0.65;
    const stem = inner(part(cylY(0.085, 0.62, 3.75 + D, 24), M.valve), part(box(0.22, 0.07, 0.2, 0, 0.63, 0), M.valve), helixY(0.088, 2.6 + D, 3.7 + D, 14));
    const bonnet = group(
      part(rectFlangeY(GBF.hx, GBF.hz, 0.2, 1.085, 1.2, 0.64, GBF.holes), M.steel, { edges: 25 }),
      glass(revY([[0.62, 1.2], [0.72, 1.2], [0.72, 1.76], [0.36, 2.0], [0.28, 2.0], [0.62, 1.74]])),
      part(revY([[0.1, 2.0], [0.34, 2.0], [0.3, 1.6 + D], [0.3, 1.95 + D], [0.2, 1.95 + D], [0.2, 1.62 + D], [0.1, 1.62 + D]]), M.steel, { edges: 25 }),
      part(box(0.12, 1.02, 0.18, -0.37, 2.45 + D, 0), M.steel), part(box(0.12, 1.02, 0.18, 0.37, 2.45 + D, 0), M.steel),
      part(box(0.86, 0.08, 0.22, 0, 1.97 + D, 0), M.steel), part(box(0.86, 0.1, 0.22, 0, 2.98 + D, 0), M.steel),
      part(holedDisc('y', 0.26, 0.12, 2.93 + D, 3.06 + D), M.steel),
    );
    const gasket = part(rectFlangeY(GBF.hx - 0.05, GBF.hz - 0.05, 0.16, 1.07, 1.085, 0.64), M.rubber, { edges: false });
    const studs = studsAt(GBF.pts, 0.98, 1.36, 0.045);
    const nuts = nutsAt(GBF.pts, 1.2, 0.09, 0.16);
    const pack = packing(0.09, 0.2, 1.62 + D, 1.9 + D, 4);
    const gland = group(part(tubeY(0.09, 0.19, 1.9 + D, 2.04 + D), M.valve), part(holedDisc('y', 0.27, 0.09, 2.04 + D, 2.1 + D, [[0.2, 0, 0.03], [-0.2, 0, 0.03]]), M.valve),
      nutsY(2, 0.2, 2.1 + D, 0.06, 0.09, 0));
    const ynut = inner(part(cylY(0.15, 3.06 + D, 3.24 + D, 6), M.dark, { edges: 20 }));
    const wheel = inner(handwheel(0.6, 3.3 + D), part(cylY(0.07, 3.36 + D, 3.44 + D, 6), M.dark, { edges: 20 }));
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
        { name: 'Wedge', obj: wedge, p: [0, 0.2, 0.3] }, { name: 'Stem', obj: stem, p: [0, 3.05, 0.08] },
        { name: 'Bonnet + yoke', obj: bonnet, p: [0.37, 3.05, 0.09] }, { name: 'Bonnet gasket', obj: gasket, p: [0.9, 1.08, 0.2] },
        { name: 'Studs + nuts', obj: nuts, p: [-0.6, 1.25, 0.6] }, { name: 'Packing', obj: pack[3], p: [0.19, 2.53, 0.05] },
        { name: 'Gland', obj: gland, p: [0.27, 2.72, 0] }, { name: 'Yoke nut', obj: ynut, p: [0.14, 3.8, 0.05] },
        { name: 'Handwheel', obj: wheel, p: [-0.55, 3.95, 0.2] },
      ],
    };
  },
};

/* a horizontal plate (in x and z) at height y0..y1 with an optional round hole at the origin */
function plateY(x0, x1, z0, z1, y0, y1, holeR = 0) {
  const sh = new THREE.Shape(); sh.moveTo(x0, -z1); sh.lineTo(x1, -z1); sh.lineTo(x1, -z0); sh.lineTo(x0, -z0); sh.closePath();
  if (holeR) { const h = new THREE.Path(); h.absarc(0, 0, holeR, 0, Math.PI * 2, true); sh.holes.push(h); }
  return new THREE.ExtrudeGeometry(sh, { depth: y1 - y0, bevelEnabled: false, curveSegments: 32 }).rotateX(-Math.PI / 2).translate(0, y0, 0);
}
const lanes = (fn, ys, zs) => ys.flatMap((y) => zs.map((z) => fn(y, z)));

/* ============================== GLOBE ============================== */
const globe = {
  id: 'globe', name: 'Globe valve', kind: 'Z-pattern, bolted bonnet, plug disc',
  blurb: 'A disc lifts straight off a horizontal seat. The flow turns twice on its way through, which is why it throttles well.',
  facts: { ftf: '292 mm', motion: 'Multi-turn, rising rotating stem', travel: '≈ 6 turns (illustrative)', flow: 'One way: arrow on body, usually under the seat',
    throttle: 'Yes: the best of these for throttling', dp: 'High (flow turns through the seat)', shutoff: 'Good', use: 'Flow control, bypasses, frequent operation' },
  steps: [
    { n: 'Body', t: 'The Z-pattern body: a partition wall and seat deck split the inlet chamber below from the outlet chamber above.' },
    { n: 'Seat ring', t: 'The seat ring screws into the deck. All the closing happens on this one horizontal seat.' },
    { n: 'Stem into bonnet', t: 'The stem threads up through the bonnet and its yoke bushing from below.' },
    { n: 'Disc onto stem', t: 'The disc goes on the end of the stem and the disc nut holds it. It can swivel, so it seats square while the stem turns.' },
    { n: 'Bonnet gasket', t: 'A new gasket goes on the body\'s bonnet flange.' },
    { n: 'Lower the bonnet', t: 'Bonnet, stem and disc go down together; the disc lands on the seat.' },
    { n: 'Bonnet studs', t: 'Studs and nuts clamp the bonnet, tightened evenly in a cross pattern.' },
    { n: 'Packing', t: 'Packing rings go into the stuffing box around the stem.' },
    { n: 'Gland', t: 'The gland and its flange press the packing; two nuts set the load.' },
    { n: 'Handwheel', t: 'The handwheel fixes to the top of the stem. Here the wheel and stem rise together as they turn.' },
    { n: 'Operate', t: 'Turn the handwheel: the stem screws up through the yoke bushing and lifts the disc. Flow goes in under the seat, up through it and out.' },
  ],
  view: { target: [0, 1.8, 0], dist: 13.5 },
  build() {
    const L = 2.92, HB = 2.4, LIFT = 0.3, TURNS = 6;
    const holes = ring(8, 0.8).map(([x, z]) => [x, z, 0.05]);
    const body = group(
      flangedEnds(L),
      glass(tubeX(0.51, 0.6, -1.2, -0.62)), glass(tubeX(0.51, 0.6, 0.62, 1.2)),
      glass(revY([[0, -0.9], [0.5, -0.9], [0.9, -0.5], [0.9, 0.55], [0.6, 0.9], [0.5, 0.9], [0.8, 0.5], [0.8, -0.45], [0.45, -0.8], [0, -0.8]])),
      glass(box(0.05, 0.85, 1.5, -0.32, 0.42, 0)), glass(plateY(-0.32, 0.32, -0.75, 0.75, -0.03, 0.03, 0.32)), glass(box(0.05, 0.8, 1.5, 0.32, -0.4, 0)),
      part(holedDisc('y', 0.95, 0.52, 0.9, 1.02, holes), M.steel, { edges: 25 }),
      flowArrow(0.9, 0, -0.62, 0.93),
    );
    const seat = part(tubeY(0.22, 0.32, -0.03, 0.07), M.valve);
    const disc = inner(part(revY([[0, 0.07], [0.26, 0.07], [0.3, 0.11], [0.3, 0.2], [0.12, 0.25], [0, 0.25]]), M.alloy), part(cylY(0.1, 0.25, 0.31, 6), M.dark, { edges: 20 }));
    const stem = inner(part(cylY(0.075, 0.3, 3.2, 20), M.valve), helixY(0.078, 2.3, 3.1, 10));
    const bonnet = group(
      part(holedDisc('y', 0.95, 0.1, 1.035, 1.15, holes), M.steel, { edges: 25 }),
      part(revY([[0.1, 1.15], [0.32, 1.15], [0.26, 1.5], [0.26, 1.8], [0.18, 1.8], [0.18, 1.52], [0.1, 1.52]]), M.steel, { edges: 25 }),
      part(box(0.11, 0.76, 0.16, -0.33, 2.18, 0), M.steel), part(box(0.11, 0.76, 0.16, 0.33, 2.18, 0), M.steel),
      part(box(0.77, 0.07, 0.2, 0, 1.82, 0), M.steel), part(box(0.77, 0.08, 0.2, 0, 2.56, 0), M.steel),
      part(holedDisc('y', 0.2, 0.08, 2.52, 2.68), M.copper),
    );
    const gasket = part(tubeY(0.52, 0.85, 1.02, 1.035), M.rubber, { edges: false });
    const studs = studsY(8, 0.8, 0.94, 1.3, 0.045), nuts = nutsY(8, 0.8, 1.15, 0.09, 0.16);
    const pack = packing(0.075, 0.18, 1.52, 1.78, 4);
    const gland = group(part(tubeY(0.075, 0.17, 1.78, 1.9), M.valve), part(holedDisc('y', 0.25, 0.075, 1.9, 1.95, [[0.19, 0, 0.03], [-0.19, 0, 0.03]]), M.valve), nutsY(2, 0.19, 1.95, 0.05, 0.08, 0));
    const wheel = inner(handwheel(0.5, 3.05), part(cylY(0.07, 3.1, 3.18, 6), M.dark, { edges: 20 }));
    const root = group(body, seat, disc, stem, bonnet, gasket, studs, nuts, ...pack, gland, wheel);
    const parts = [
      { obj: body, keys: [[0, [0, -2, 0]], [0.8, [0, 0, 0]]] },
      { obj: seat, keys: [[1, [0, 1.8, 0], 3], [1.85, [0, 0, 0], 0]] },
      { obj: bonnet, keys: [[2, [0, HB + 2, 0]], [2.5, [0, HB, 0]], [5, [0, HB, 0]], [5.9, [0, 0, 0]]] },
      { obj: stem, keys: [[2.3, [0, HB - 1.3, 0], 4], [2.95, [0, HB, 0], 0], [5, [0, HB, 0]], [5.9, [0, 0, 0]]] },
      { obj: disc, keys: [[3, [0, HB - 0.9, 0]], [3.85, [0, HB, 0]], [5, [0, HB, 0]], [5.9, [0, 0, 0]]] },
      { obj: gasket, keys: [[4, [0, 1.2, 0]], [4.8, [0, 0, 0]]] },
      { obj: studs, keys: [[6, [0, 0.8, 0]], [6.5, [0, 0, 0]]] },
      { obj: nuts, keys: [[6.35, [0, 0.6, 0], 3], [6.9, [0, 0, 0], 0]] },
      ...pack.map((r, k) => ({ obj: r, keys: [[7 + k * 0.15, [0, 2.2, 0]], [7.5 + k * 0.15, [0, 0, 0]]] })),
      { obj: gland, keys: [[8, [0, 1.0, 0]], [8.8, [0, 0, 0]]] },
      { obj: wheel, keys: [[9, [0, 1.2, 0]], [9.8, [0, 0, 0]]] },
    ];
    return {
      root, parts,
      operate(o) {
        const lift = LIFT * o, rot = -o * TURNS * Math.PI * 2;
        for (const g of [disc, stem, wheel]) g.userData.inner.position.y = lift;
        stem.userData.inner.rotation.y = rot; wheel.userData.inner.rotation.y = rot;
      },
      flow(o) {
        if (o < 0.02) return { paths: [], rate: 0 };
        const h = LIFT * o;
        return { paths: lanes((y, z) => [V(-1.9, y, z), V(-0.75, y - 0.15, z), V(-0.2, -0.5, z), V(0, -0.2, z), V(0, 0.12 + h, z), V(0.22, 0.5, z), V(0.75, 0.3 + y * 0.2, z), V(1.9, y, z)], [-0.1, 0.12], [-0.15, 0.15]), rate: o };
      },
      readout(o, fwd) { return `stem ${Math.round(LIFT * o * 100)} mm up · ${(TURNS * o).toFixed(1)} of ${TURNS} turns${fwd ? '' : ' · flow against the arrow'}`; },
      labels: [
        { name: 'Body + seat deck', obj: body, p: [-0.75, -0.55, 0.45] }, { name: 'Seat ring', obj: seat, p: [0.3, 0.02, 0.1] },
        { name: 'Disc + disc nut', obj: disc, p: [0.3, 0.16, 0] }, { name: 'Stem', obj: stem, p: [0, 2.2, 0.07] },
        { name: 'Bonnet + yoke', obj: bonnet, p: [0.33, 2.2, 0.08] }, { name: 'Bonnet gasket', obj: gasket, p: [0.85, 1.03, 0.2] },
        { name: 'Studs + nuts', obj: nuts, p: [-0.56, 1.2, 0.56] }, { name: 'Packing', obj: pack[3], p: [0.18, 1.75, 0.05] },
        { name: 'Gland', obj: gland, p: [0.25, 1.93, 0] }, { name: 'Handwheel', obj: wheel, p: [-0.48, 3.05, 0.2] },
      ],
    };
  },
};

/* ============================== BUTTERFLY ============================== */
const butterfly = {
  id: 'butterfly', name: 'Butterfly valve', kind: 'Double-flanged, concentric, rubber-lined',
  blurb: 'A disc on a shaft turns a quarter turn. Short and light, but the disc always sits in the flow.',
  facts: { ftf: '127 mm (illustrative)', motion: 'Quarter-turn (90°), lever or gearbox', travel: '90°', flow: 'Typically bidirectional (concentric)',
    throttle: 'Limited, in the mid range', dp: 'Low to moderate (disc stays in the bore)', shutoff: 'Good on the rubber liner', use: 'Water, large lines, low pressure' },
  steps: [
    { n: 'Body', t: 'A short double-flanged body with a neck for the shaft on top and a boss for its lower end below.' },
    { n: 'Liner', t: 'The rubber liner is pressed in. It is the seat, and its lips also seal against the pipe flanges.' },
    { n: 'Disc', t: 'The disc goes in edge-on through the bore, then turns square inside the liner.' },
    { n: 'Shaft', t: 'The shaft goes down from the top, through the disc hubs and into the lower boss.' },
    { n: 'Taper pins', t: 'Two taper pins lock the disc to the shaft so they turn as one.' },
    { n: 'Bottom cover', t: 'A cover closes the lower boss under the shaft end.' },
    { n: 'Packing + gland', t: 'Packing around the shaft in the neck, held by the gland.' },
    { n: 'Notch plate + lever', t: 'The notch plate and lever go on top. The lever sits across the pipe when shut and along it when open.' },
    { n: 'Operate', t: 'A quarter turn takes the disc from square across the bore to edge-on. Even fully open, the disc is still in the stream.' },
  ],
  view: { target: [0, 0.55, 0], dist: 9, dir: [1.7, 0.6, 0.85] },   // looking along the pipe so the disc shows through the bore
  build() {
    const L = 1.27;
    const body = group(
      flangedEnds(L),
      glass(tubeX(0.51, 0.7, -0.38, 0.38)),
      part(tubeY(0.13, 0.2, 0.68, 1.25), M.steel), part(holedDisc('y', 0.34, 0.13, 1.25, 1.31, ring(4, 0.26).map(([x, z]) => [x, z, 0.03])), M.steel),
      part(cylY(0.17, -1.0, -0.68), M.steel),
    );
    const liner = group(part(tubeX(0.49, 0.51, -0.36, 0.36), M.rubber, { edges: false }), part(tubeX(0.49, 0.62, 0.36, 0.38), M.rubber, { edges: false }), part(tubeX(0.49, 0.62, -0.38, -0.36), M.rubber, { edges: false }));
    const discG = new THREE.SphereGeometry(0.48, 48, 24).scale(0.16, 1, 1);
    const disc = inner(part(discG, M.alloy), part(cylY(0.085, 0.3, 0.47), M.alloy), part(cylY(0.085, -0.47, -0.3), M.alloy));
    const shaft = inner(part(cylY(0.055, -0.95, 1.55, 20), M.valve), part(box(0.09, 0.08, 0.09, 0, 1.58, 0), M.valve));
    const pins = inner(part(cylX(0.02, -0.12, 0.12, 10).translate(0, 0.4, 0), M.dark, { edges: false }), part(cylX(0.02, -0.12, 0.12, 10).translate(0, -0.4, 0), M.dark, { edges: false }));
    const bottom = part(holedDisc('y', 0.24, 0, -1.07, -1.0), M.steel);
    const pack = packing(0.055, 0.13, 1.0, 1.22, 3);
    const gland = part(holedDisc('y', 0.2, 0.055, 1.31, 1.37), M.valve);
    const plate = part(holedDisc('y', 0.42, 0.06, 1.4, 1.43), M.dark, { edges: 20 });
    const lever = inner(part(box(0.1, 0.06, 1.25, 0, 1.5, 0.62), M.dark), part(cylZ(0.06, 1.0, 1.3).translate(0, 1.5, 0), toon(HUES.red), { edges: false }));
    const root = group(body, liner, disc, shaft, pins, bottom, ...pack, gland, plate, lever);
    const parts = [
      { obj: body, keys: [[0, [0, -2, 0]], [0.8, [0, 0, 0]]] },
      { obj: liner, keys: [[1, [-1.6, 0, 0]], [1.85, [0, 0, 0]]] },
      { obj: disc, keys: [[2, [1.8, 0, 0], 0, 90], [2.65, [0, 0, 0], 0, 90], [2.95, [0, 0, 0], 0, 0]] },
      { obj: shaft, keys: [[3, [0, 1.9, 0], 2], [3.85, [0, 0, 0], 0]] },
      { obj: pins, keys: [[4, [0, 0, 0.9]], [4.7, [0, 0, 0]]] },
      { obj: bottom, keys: [[5, [0, -0.8, 0]], [5.7, [0, 0, 0]]] },
      ...pack.map((r, k) => ({ obj: r, keys: [[6 + k * 0.15, [0, 1.2, 0]], [6.5 + k * 0.15, [0, 0, 0]]] })),
      { obj: gland, keys: [[6.4, [0, 0.8, 0]], [6.9, [0, 0, 0]]] },
      { obj: plate, keys: [[7, [0, 1.0, 0]], [7.5, [0, 0, 0]]] },
      { obj: lever, keys: [[7.3, [0, 1.0, 0]], [7.85, [0, 0, 0]]] },
    ];
    return {
      root, parts,
      operate(o) { for (const g of [disc, shaft, pins, lever]) g.userData.inner.rotation.y = -o * Math.PI / 2; },
      flow(o) {
        if (o < 0.06) return { paths: [], rate: 0 };
        const w = 0.12 + 0.2 * o;
        return { paths: lanes((y, z) => [V(-1.9, y, z * 0.8), V(-0.5, y, z * 0.85), V(0, y, z + Math.sign(z) * w * 0.5), V(0.5, y, z * 0.85), V(1.9, y, z * 0.8)], [-0.28, 0.12], [-0.28, 0.28]), rate: Math.sin(o * Math.PI / 2) };
      },
      readout(o) { return `disc ${Math.round(o * 90)}° of 90°${o > 0.97 ? ' · open, still in the stream' : o < 0.03 ? ' · shut' : ''}`; },
      labels: [
        { name: 'Body', obj: body, p: [0, 0.95, 0.2] }, { name: 'Rubber liner', obj: liner, p: [0, -0.5, 0.2] },
        { name: 'Disc', obj: disc, p: [0, 0.15, 0.05] }, { name: 'Shaft', obj: shaft, p: [0, 0.9, 0.06] },
        { name: 'Taper pins', obj: pins, p: [0.12, 0.4, 0] }, { name: 'Bottom cover', obj: bottom, p: [0.2, -1.04, 0.1] },
        { name: 'Packing + gland', obj: gland, p: [0.2, 1.34, 0] }, { name: 'Lever', obj: lever, p: [0, 1.5, 1.15] },
      ],
    };
  },
};

/* ============================== PLUG ============================== */
const plug = {
  id: 'plug', name: 'Plug valve', kind: 'Sleeved, non-lubricated, short pattern',
  blurb: 'A tapered plug with a rectangular port turns a quarter turn inside a PTFE sleeve.',
  facts: { ftf: '229 mm (short pattern)', motion: 'Quarter-turn (90°), wrench', travel: '90°', flow: 'Typically bidirectional',
    throttle: 'Limited', dp: 'Low to moderate (rectangular port)', shutoff: 'Tight on the sleeve', use: 'Slurries, gas, chemicals, frequent on/off' },
  steps: [
    { n: 'Body', t: 'The body has a tapered bore across the flow for the plug, and a top flange for the cover.' },
    { n: 'Sleeve', t: 'The PTFE sleeve goes into the tapered bore. It is the seat all round the plug.' },
    { n: 'Plug', t: 'The tapered plug, with its rectangular port and integral stem, drops into the sleeve.' },
    { n: 'Diaphragm', t: 'A diaphragm seals the top of the plug chamber against the cover.' },
    { n: 'Top cap', t: 'The top cap bolts down, pressing the diaphragm and seating the taper in the sleeve.' },
    { n: 'Stop collar + wrench', t: 'A stop collar limits the turn to 90°, and the wrench fits the square on the stem.' },
    { n: 'Operate', t: 'A quarter turn lines the port up with the pipe. The wrench sits along the pipe when open.' },
  ],
  view: { target: [0, 0.4, 0], dist: 10.5 },
  build() {
    const L = 2.29;
    // cover joint: rounded rectangle that stays inside the end flanges' inner faces (89 mm from centre)
    const PCF = { hx: 0.84, hz: 1.05, pts: [[-0.5, -0.9], [0, -0.93], [0.5, -0.9], [-0.5, 0.9], [0, 0.93], [0.5, 0.9]] };
    const holes6 = PCF.pts.map(([x, z]) => [x, z, 0.04]);
    const body = group(
      flangedEnds(L),
      glass(tubeX(0.51, 0.6, -1.0, -0.6)), glass(tubeX(0.51, 0.6, 0.6, 1.0)),
      glass(revY([[0, -0.95], [0.55, -0.95], [0.76, -0.75], [0.82, 0.85], [0.62, 0.85], [0.58, -0.8], [0, -0.8]])),
      part(rectFlangeY(PCF.hx, PCF.hz, 0.22, 0.85, 0.97, 0.62, holes6), M.steel, { edges: 25 }),
    );
    const sleeve = part(revY([[0.5, -0.76], [0.54, -0.76], [0.6, 0.76], [0.56, 0.76]]), M.ceramic, { edges: false });
    const rAt = (y) => 0.5 + (y + 0.76) * (0.06 / 1.52) - 0.012;
    const a = Math.acos(0.2 / 0.53);
    const plugBody = group(
      part(coneY(rAt(0.4), rAt(0.74), 0.4, 0.74), M.alloy), part(coneY(rAt(-0.74), rAt(-0.4), -0.74, -0.4), M.alloy),
      part(new THREE.CylinderGeometry(rAt(0.4), rAt(-0.4), 0.8, 24, 1, false, -a, 2 * a), M.alloy),
      part(new THREE.CylinderGeometry(rAt(0.4), rAt(-0.4), 0.8, 24, 1, false, Math.PI - a, 2 * a), M.alloy),
      part(box(0.98, 0.8, 0.012, 0, 0, 0.2), M.alloy), part(box(0.98, 0.8, 0.012, 0, 0, -0.2), M.alloy),
      part(cylY(0.1, 0.74, 1.18, 20), M.alloy), part(box(0.15, 0.12, 0.15, 0, 1.24, 0), M.alloy),
    );
    const plugG = inner(plugBody);
    const diaphragm = part(tubeY(0.1, 0.64, 0.76, 0.79), M.rubber, { edges: false });
    const cap = part(rectFlangeY(PCF.hx, PCF.hz, 0.22, 0.97, 1.07, 0.1, holes6), M.steel, { edges: 25 });
    const bolts = group(studsAt(PCF.pts, 0.86, 1.16, 0.035), nutsAt(PCF.pts, 1.07, 0.07, 0.12));
    const collar = part(holedDisc('y', 0.24, 0.1, 1.08, 1.14, []), M.dark, { edges: 20 });
    const wrench = inner(part(box(1.5, 0.07, 0.12, 0.65, 1.24, 0), M.dark), part(cylX(0.06, 1.15, 1.42).translate(0, 1.24, 0), toon(HUES.red), { edges: false }));
    const root = group(body, sleeve, plugG, diaphragm, cap, bolts, collar, wrench);
    const parts = [
      { obj: body, keys: [[0, [0, -2, 0]], [0.8, [0, 0, 0]]] },
      { obj: sleeve, keys: [[1, [0, 2.0, 0]], [1.85, [0, 0, 0]]] },
      { obj: plugG, keys: [[2, [0, 2.4, 0]], [2.9, [0, 0, 0]]] },
      { obj: diaphragm, keys: [[3, [0, 1.2, 0]], [3.7, [0, 0, 0]]] },
      { obj: cap, keys: [[4, [0, 1.3, 0]], [4.6, [0, 0, 0]]] },
      { obj: bolts, keys: [[4.4, [0, 0.7, 0], 2], [4.95, [0, 0, 0], 0]] },
      { obj: collar, keys: [[5, [0, 0.9, 0]], [5.5, [0, 0, 0]]] },
      { obj: wrench, keys: [[5.3, [0, 0.9, 0]], [5.85, [0, 0, 0]]] },
    ];
    return {
      root, parts,
      operate(o) { const r = -(1 - o) * Math.PI / 2; plugG.userData.inner.rotation.y = r; wrench.userData.inner.rotation.y = r; },
      flow(o) {
        if (o < 0.1) return { paths: [], rate: 0 };
        return { paths: lanes((y, z) => [V(-1.9, y, z), V(-0.5, y, z), V(0.5, y, z), V(1.9, y, z)], [-0.2, 0.15], [-0.11, 0.11]), rate: o };
      },
      readout(o) { return `plug ${Math.round(o * 90)}° of 90°${o > 0.97 ? ' · port in line' : o < 0.03 ? ' · shut' : ''}`; },
      labels: [
        { name: 'Body', obj: body, p: [-0.8, -0.4, 0.4] }, { name: 'PTFE sleeve', obj: sleeve, p: [0.4, -0.55, 0.38] },
        { name: 'Tapered plug', obj: plugG, p: [0.0, 0.55, 0.35] }, { name: 'Diaphragm', obj: diaphragm, p: [0.6, 0.78, 0.2] },
        { name: 'Top cap + bolts', obj: cap, p: [-0.6, 1.05, 0.5] }, { name: 'Stop collar', obj: collar, p: [0.22, 1.11, 0.05] },
        { name: 'Wrench', obj: wrench, p: [1.2, 1.24, 0] },
      ],
    };
  },
};

/* ============================== BALL ============================== */
const ball = {
  id: 'ball', name: 'Ball valve', kind: 'Floating ball, two-piece split body, full port',
  blurb: 'A ball with a full-size hole turns a quarter turn between two soft seats. The line pressure pushes the ball onto the downstream seat.',
  facts: { ftf: '229 mm', motion: 'Quarter-turn (90°), lever', travel: '90°', flow: 'Typically bidirectional',
    throttle: 'Not recommended (seat damage)', dp: 'Very low (full port)', shutoff: 'Tight, soft seats', use: 'Isolation, fast on/off, gas and liquids' },
  steps: [
    { n: 'Main body', t: 'The main piece of the split body, with one flange, the stem neck, and the body-joint flange.' },
    { n: 'Stem from inside', t: 'The stem, with its thrust washer, goes in from inside the body. Its shoulder can\'t pass the neck, so pressure can\'t blow it out.' },
    { n: 'First seat', t: 'A PTFE seat ring goes into the main body.' },
    { n: 'Ball', t: 'The ball goes in turned to shut, so its slot drops over the tang on the stem.' },
    { n: 'Second seat + gasket', t: 'The second seat sits against the ball, and a gasket goes on the body joint.' },
    { n: 'End piece', t: 'The end piece (body connector) closes the body and the studs pull it up, squeezing both seats onto the ball.' },
    { n: 'Packing + gland nut', t: 'Stem packing, held by the gland nut.' },
    { n: 'Stop plate + lever', t: 'A stop plate limits the travel to 90°, and the lever goes on with its nut. Lever along the pipe means open.' },
    { n: 'Operate', t: 'A quarter turn swings the bore in line with the pipe: full port, almost no pressure drop.' },
  ],
  view: { target: [0, 0.35, 0], dist: 10.5 },
  build() {
    const L = 2.29;
    const fe = flangedEnds(L), [d0, r0, h0, d1, r1, h1] = [...fe.children];
    const bodyHoles = ring(6, 0.88).map(([y, z]) => [y, z, 0.04]);
    const body = group(d0, r0, h0,
      glass(revX([[0.51, -1.0], [0.66, -1.0], [0.88, -0.6], [0.88, 0.45], [0.51, 0.45]])),
      part(holedDisc('x', 1.0, 0.62, 0.33, 0.45, bodyHoles), M.steel, { edges: 25 }),
      part(tubeY(0.2, 0.3, 0.72, 1.25), M.steel),
    );
    const endp = group(d1, r1, h1,
      glass(revX([[0.51, 0.465], [0.88, 0.465], [0.88, 0.6], [0.66, 1.0], [0.51, 1.0]])),
      part(holedDisc('x', 1.0, 0.51, 0.465, 0.57, bodyHoles), M.steel, { edges: 25 }),
    );
    const R = 0.62, xs = Math.sqrt(R * R - 0.51 * 0.51), arc = [];
    for (let k = 0; k <= 24; k++) { const x = -xs + (2 * xs * k) / 24; arc.push([Math.sqrt(R * R - x * x), x]); }
    const ballG = inner(part(revX([...arc, [0.51, xs], [0.51, -xs]]), M.alloy), part(box(0.1, 0.07, 0.32, 0, 0.58, 0), M.dark, { edges: false }));
    const seat1 = part(tubeX(0.5, 0.6, -0.44, -0.36), M.ceramic), seat2 = part(tubeX(0.5, 0.6, 0.36, 0.44), M.ceramic);
    const stem = inner(part(cylY(0.11, 0.6, 1.5, 20), M.valve), part(cylY(0.17, 0.6, 0.68, 24), M.valve), part(box(0.07, 0.08, 0.26, 0, 0.58, 0), M.valve), part(box(0.16, 0.1, 0.16, 0, 1.55, 0), M.valve));
    const washer = part(tubeY(0.11, 0.17, 0.68, 0.71), M.ceramic, { edges: false });
    const gasket = part(tubeX(0.62, 0.95, 0.45, 0.465), M.rubber, { edges: false });
    const studs = studsX(6, 0.88, 0.28, 0.64, 0.04);
    const pack = packing(0.11, 0.2, 1.0, 1.2, 3);
    const glandNut = part(cylY(0.25, 1.25, 1.33, 6), M.dark, { edges: 20 });
    const lever = inner(part(holedDisc('y', 0.3, 0.12, 1.34, 1.37), M.dark, { edges: 20 }), part(box(1.6, 0.06, 0.12, 0.7, 1.43, 0), M.dark), part(cylX(0.065, 1.15, 1.5).translate(0, 1.43, 0), toon(HUES.red), { edges: false }), part(cylY(0.09, 1.46, 1.53, 6), M.dark, { edges: 20 }));
    const root = group(body, endp, ballG, seat1, seat2, stem, washer, gasket, studs, ...pack, glandNut, lever);
    const parts = [
      { obj: body, keys: [[0, [0, -2, 0]], [0.8, [0, 0, 0]]] },
      { obj: stem, keys: [[1, [0, -0.8, 0]], [1.3, [0, -0.8, 0]], [1.85, [0, 0, 0]]] },
      { obj: washer, keys: [[1, [0, -0.8, 0]], [1.3, [0, -0.8, 0]], [1.85, [0, 0, 0]]] },
      { obj: seat1, keys: [[2, [1.8, 0, 0]], [2.8, [0, 0, 0]]] },
      { obj: ballG, keys: [[3, [2.0, 0, 0]], [3.9, [0, 0, 0]]] },
      { obj: seat2, keys: [[4, [1.4, 0, 0]], [4.6, [0, 0, 0]]] },
      { obj: gasket, keys: [[4.3, [1.2, 0, 0]], [4.85, [0, 0, 0]]] },
      { obj: endp, keys: [[5, [1.8, 0, 0]], [5.7, [0, 0, 0]]] },
      { obj: studs, keys: [[5.5, [0.9, 0, 0]], [5.95, [0, 0, 0]]] },
      ...pack.map((r, k) => ({ obj: r, keys: [[6 + k * 0.15, [0, 1.2, 0]], [6.5 + k * 0.15, [0, 0, 0]]] })),
      { obj: glandNut, keys: [[6.45, [0, 0.8, 0], 2], [6.95, [0, 0, 0], 0]] },
      { obj: lever, keys: [[7, [0, 1.0, 0]], [7.85, [0, 0, 0]]] },
    ];
    return {
      root, parts,
      operate(o) { const r = -(1 - o) * Math.PI / 2; for (const g of [ballG, stem, lever]) g.userData.inner.rotation.y = r; },
      flow(o) {
        if (o < 0.12) return { paths: [], rate: 0 };
        const s = Math.min(1, (o - 0.12) / 0.6);
        return { paths: lanes((y, z) => [V(-1.9, y, z), V(-0.5, y, z), V(0, y * (0.5 + 0.5 * s), z * (0.5 + 0.5 * s)), V(0.5, y, z), V(1.9, y, z)], [-0.25, 0.2], [-0.25, 0.25]), rate: o ** 1.5 };
      },
      readout(o) { return `ball ${Math.round(o * 90)}° of 90°${o > 0.97 ? ' · full port' : o < 0.03 ? ' · shut' : ''}`; },
      labels: [
        { name: 'Main body', obj: body, p: [-0.75, -0.6, 0.35] }, { name: 'Stem (blow-out proof)', obj: stem, p: [0, 1.0, 0.11] },
        { name: 'Seats (PTFE)', obj: seat1, p: [-0.4, -0.55, 0.1] }, { name: 'Ball', obj: ballG, p: [0, 0.3, 0.52] },
        { name: 'Body gasket', obj: gasket, p: [0.46, 0.8, 0.3] }, { name: 'End piece', obj: endp, p: [0.75, -0.6, 0.35] },
        { name: 'Studs', obj: studs, p: [0.6, 0.6, 0.62] }, { name: 'Gland nut', obj: glandNut, p: [0.24, 1.29, 0] },
        { name: 'Lever', obj: lever, p: [1.3, 1.43, 0] },
      ],
    };
  },
};

/* ============================== SWING CHECK ============================== */
const check = {
  id: 'check', name: 'Swing check valve', kind: 'Bolted cover, hinged disc',
  blurb: 'No handle. Forward flow swings the disc up off its seat; any reverse flow swings it shut.',
  facts: { ftf: '292 mm', motion: 'Self-acting: no operator', travel: 'Disc swings with the flow', flow: 'One way only: arrow on body',
    throttle: 'No', dp: 'Low to moderate', shutoff: 'Against reverse flow', use: 'Stopping backflow at pump discharges' },
  steps: [
    { n: 'Body', t: 'The body with an inclined seat pocket and a bolted-cover opening on top.' },
    { n: 'Seat ring', t: 'The seat ring goes in, slightly tilted so the disc closes under its own weight.' },
    { n: 'Disc + hinge', t: 'The disc is fixed to the hinge arm with the disc nut. It can rock a little to seat square.' },
    { n: 'Hinge pin', t: 'The hinge pin goes through the hanger lugs and the hinge, so the disc hangs from it and swings freely.' },
    { n: 'Cover gasket', t: 'A new gasket goes on the cover flange.' },
    { n: 'Lower the cover', t: 'Cover, hanger and disc go down together; the disc lands on the seat.' },
    { n: 'Cover studs', t: 'Studs and nuts clamp the cover, tightened evenly in a cross pattern.' },
    { n: 'Operate', t: 'Turn on the flow: forward flow lifts the disc, reverse flow slams it shut. Use the arrows to reverse it.' },
  ],
  view: { target: [0, 1.0, 0], dist: 12 },
  build() {
    const L = 2.92, HB = 2.4, XP = -0.16, YP = 0.62;
    const holes = ring(8, 0.88).map(([x, z]) => [x, z, 0.05]);
    const body = group(
      flangedEnds(L),
      glass(tubeX(0.51, 0.6, -1.2, -0.62)), glass(tubeX(0.51, 0.6, 0.62, 1.2)),
      glass(revY([[0, -0.85], [0.5, -0.85], [0.85, -0.5], [0.85, 0.95], [0.75, 0.95], [0.75, -0.45], [0.45, -0.75], [0, -0.75]])),
      part(holedDisc('y', 1.0, 0.75, 0.95, 1.07, holes), M.steel, { edges: 25 }),
      flowArrow(0.9, 0, -0.58, 0.88),
    );
    const seat = part(tubeX(0.36, 0.5, -0.04, 0.04), M.valve); seat.rotation.z = -8 * D2R; seat.position.x = -0.25;
    const seatG = group(seat);
    const swing = new THREE.Group(); swing.position.set(XP, YP, 0); swing.rotation.z = -8 * D2R;
    swing.add(part(box(0.07, 0.62, 0.14, 0.02, -0.31, 0), M.alloy));
    swing.add(part(cylZ(0.06, -0.1, 0.1).translate(0.02, 0, 0), M.alloy));
    swing.add(part(cylX(0.46, -0.05, 0.05).translate(-0.04, -0.62, 0), M.alloy));
    swing.add(part(cylX(0.08, 0.05, 0.14, 6).translate(-0.04, -0.62, 0), M.dark, { edges: 20 }));
    const discA = inner(swing);
    const pin = part(cylZ(0.035, -0.45, 0.45).translate(XP, YP, 0), M.valve);
    const cover = group(
      part(holedDisc('y', 1.0, 0, 1.085, 1.2, holes), M.steel, { edges: 25 }), part(cylY(0.22, 1.2, 1.32), M.steel),
      part(box(0.14, 0.5, 0.06, XP, 0.84, 0.3), M.steel), part(box(0.14, 0.5, 0.06, XP, 0.84, -0.3), M.steel),
    );
    const gasket = part(tubeY(0.75, 0.95, 1.07, 1.085), M.rubber, { edges: false });
    const studs = studsY(8, 0.88, 0.98, 1.36, 0.045), nuts = nutsY(8, 0.88, 1.2, 0.09, 0.16);
    const root = group(body, seatG, discA, pin, cover, gasket, studs, nuts);
    const parts = [
      { obj: body, keys: [[0, [0, -2, 0]], [0.8, [0, 0, 0]]] },
      { obj: seatG, keys: [[1, [0, 1.8, 0]], [1.85, [0, 0, 0]]] },
      { obj: discA, keys: [[2, [0, HB + 1.4, 0]], [2.85, [0, HB, 0]], [5, [0, HB, 0]], [5.9, [0, 0, 0]]] },
      { obj: cover, keys: [[3, [0, HB + 1.6, 0]], [3.5, [0, HB, 0]], [5, [0, HB, 0]], [5.9, [0, 0, 0]]] },
      { obj: pin, keys: [[3.4, [0, HB, 1.3]], [3.95, [0, HB, 0]], [5, [0, HB, 0]], [5.9, [0, 0, 0]]] },
      { obj: gasket, keys: [[4, [0, 1.2, 0]], [4.8, [0, 0, 0]]] },
      { obj: studs, keys: [[6, [0, 0.8, 0]], [6.5, [0, 0, 0]]] },
      { obj: nuts, keys: [[6.35, [0, 0.6, 0], 3], [6.9, [0, 0, 0], 0]] },
    ];
    const ang = (o, fwd) => (fwd ? 62 * smooth(0, 0.55, o) : 0);
    return {
      root, parts,
      operate(o, fwd) { discA.userData.inner.position.set(XP, YP, 0); swing.position.set(0, 0, 0); discA.userData.inner.rotation.z = ang(o, fwd) * D2R; },
      flow(o, fwd) {
        if (!fwd || o < 0.04) return { paths: [], rate: 0 };
        return { paths: lanes((y, z) => [V(-1.9, y, z), V(-0.5, y, z), V(0.15, y - 0.22, z), V(0.8, y, z), V(1.9, y, z)], [-0.3, 0.05], [-0.22, 0.22]), rate: o };
      },
      readout(o, fwd) { return fwd ? (o < 0.04 ? 'no flow · disc on its seat' : `disc lifted ${Math.round(ang(o, fwd))}° by forward flow`) : 'reverse flow · disc held shut'; },
      labels: [
        { name: 'Body', obj: body, p: [-0.75, -0.55, 0.4] }, { name: 'Seat ring', obj: seatG, p: [-0.26, -0.45, 0.1] },
        { name: 'Disc + hinge arm', obj: discA, p: [-0.2, -0.62, 0.2] }, { name: 'Hinge pin', obj: pin, p: [XP, YP, 0.45] },
        { name: 'Cover + hanger', obj: cover, p: [0.6, 1.2, 0.6] }, { name: 'Cover gasket', obj: gasket, p: [0.95, 1.08, 0.2] },
        { name: 'Studs + nuts', obj: nuts, p: [-0.62, 1.25, 0.62] },
      ],
    };
  },
};

export const VALVES = [gate, globe, butterfly, plug, ball, check];
