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
  helixY, flangedEnds, studsY, nutsY, studsX, handwheel, packing, flowArrow, toon, FL, clamp01, smooth, cylZ, rectFlangeY, ovalFlangeY, studsAt, nutsAt,
} from '../valve-lib.js';

const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
const inner = (...kids) => { const g = group(...kids); const h = new THREE.Group(); h.add(g); h.userData.inner = g; return h; };   // handle (assembly) > inner (operation)
const straight = (y, zs = [-0.25, 0, 0.25], x0 = -1.9, x1 = 1.9) => zs.map((z) => [V(x0, y, z), V(-0.6, y, z), V(0.6, y, z), V(x1, y, z)]);

/* ============================== GATE ============================== */
// L&T Valves API 600 gate valve, Class 150, Fig. 113-8 (catalogue p. 10). Part numbers in labels follow L&T's list.
const gate = {
  id: 'gate', name: 'Gate valve', kind: 'OS&Y, bolted bonnet, flexible wedge (API 600)',
  blurb: 'A one-piece flexible wedge rises out of the bore on a non-rotating stem. Full bore when open, for on/off service.',
  facts: { ftf: '229 mm', motion: 'Multi-turn, rising non-rotating stem (OS&Y)', travel: '≈ 13 turns (illustrative)', flow: 'Typically bidirectional',
    throttle: 'No: on/off only', dp: 'Very low (straight full bore)', shutoff: 'Good', use: 'Isolation in liquid and gas lines',
    weight: '53 kg (L&T, flanged)',
    lt: 'Height open B 584 mm · handwheel Ø254 mm · oval flat-face body-bonnet joint with graphite gasket (SS insert) · five packing rings · yoke integral with bonnet' },
  steps: [
    { n: 'Body (01)', t: 'Cast WCB body, NPS 4 Class 150, 229 mm face-to-face. Integral guide ribs inside match the guide slots in the wedge. The body-bonnet joint is oval on Class 150 gate valves.' },
    { n: 'Body seat rings (02)', t: 'Two hard-faced seat rings, seal-welded into the body so there is no leak path behind them. Each is tilted to match the wedge taper.' },
    { n: 'Back-seat bush + stem (09, 04)', t: 'The back-seat bush is threaded into the bonnet and tab-welded. The one-piece ACME-threaded stem goes in from below until its back-seat shoulder meets the bush.' },
    { n: 'Wedge onto stem (03)', t: 'The forged T-head on the stem engages the T-slot in the one-piece flexible wedge, so the stem pushes close to the wedge centre.' },
    { n: 'Gasket (05)', t: 'Flat-face graphite gasket with a stainless insert on the oval bonnet joint (Class 150).' },
    { n: 'Lower the bonnet (06)', t: 'Bonnet (with its integral yoke), stem and wedge go down together; the wedge slots ride on the body guide ribs into the seats.' },
    { n: 'Studs + stud nuts (07, 08)', t: 'B7 studs and 2H nuts clamp the bonnet, tightened evenly in a cross pattern.' },
    { n: 'Packing (10)', t: 'Five packing rings (die-formed graphite with braided end rings) go into the flat-bottomed stuffing box.' },
    { n: 'Gland, flange, eyebolts (11–15)', t: 'Gland and gland flange press the packing. Hinged eyebolts, held by groove pins, swing up and their nuts set the packing load.' },
    { n: 'Yoke sleeve, retainer nut (16–18)', t: 'The yoke sleeve (stem nut) threads onto the stem in the yoke head; the retainer nut holds it and a grease fitting lubricates it. It can be replaced without changing the bonnet.' },
    { n: 'Handwheel + nut (19, 20)', t: 'The Ø254 mm handwheel keys onto the yoke sleeve and the handwheel nut holds it. It turns the sleeve; the stem rises without turning.' },
    { n: 'Operate', t: 'Turn the handwheel: the stem rises (584 mm to the top when open) and the wedge lifts clear of the bore. Use it fully open or fully shut.' },
  ],
  view: { target: [0, 2.9, 0], dist: 18.5 },
  build() {
    const L = 2.29, HB = 2.6, LIFT = 1.12, TURNS = 13, D = 0.95;
    // oval body-bonnet joint (L&T, Class 150 gate): narrow along the pipe so it clears the end flanges (inner faces 89 mm from centre)
    const OV = { ax: 0.74, az: 1.02 };
    OV.pts = [40, 75, 105, 140, 220, 255, 285, 320].map((t) => [0.61 * Math.cos(t * D2R), 0.88 * Math.sin(t * D2R)]);
    OV.holes = OV.pts.map(([x, z]) => [x, z, 0.05]);
    const body = group(
      flangedEnds(L),
      glass(tubeX(0.51, 0.6, -1.0, -0.62)), glass(tubeX(0.51, 0.6, 0.62, 1.0)),
      glass(revY([[0, -0.86], [0.45, -0.86], [0.74, -0.6], [0.74, 0.95], [0.64, 0.95], [0.64, -0.5], [0.4, -0.74], [0, -0.74]])),
      part(box(0.06, 1.35, 0.07, 0, 0.2, 0.6), M.steel), part(box(0.06, 1.35, 0.07, 0, 0.2, -0.6), M.steel),       // guide ribs
      part(ovalFlangeY(OV.ax, OV.az, 0.95, 1.07, 0.64, OV.holes), M.steel, { edges: 25 }),
    );
    const seatL = part(tubeX(0.38, 0.54, -0.04, 0.04), M.valve); seatL.rotation.z = 5 * D2R; seatL.position.x = -0.24;
    const seatR = part(tubeX(0.38, 0.54, -0.04, 0.04), M.valve); seatR.rotation.z = -5 * D2R; seatR.position.x = 0.24;
    const seats = group(seatL, seatR);
    const wg = new THREE.CylinderGeometry(0.56, 0.56, 0.36, 48).rotateZ(Math.PI / 2);
    const p = wg.attributes.position;
    for (let k = 0; k < p.count; k++) p.setX(k, p.getX(k) * (0.18 + p.getY(k) * 0.0875) / 0.18);
    wg.computeVertexNormals();
    const wedge = inner(part(wg, M.alloy), part(box(0.18, 0.26, 0.22, 0, 0.62, 0), M.alloy),
      part(box(0.1, 0.9, 0.05, 0, 0, 0.55), M.dark, { edges: false }), part(box(0.1, 0.9, 0.05, 0, 0, -0.55), M.dark, { edges: false }));   // guide slots
    const stem = inner(part(cylY(0.085, 0.62, 3.75 + D, 24), M.valve), part(box(0.22, 0.07, 0.2, 0, 0.63, 0), M.valve),
      part(coneY(0.085, 0.13, 0.78, 0.86), M.valve), helixY(0.088, 2.6 + D, 3.7 + D, 14));
    const bush = part(tubeY(0.09, 0.17, 1.98, 2.07), M.valve);
    const bonnet = group(
      part(ovalFlangeY(OV.ax, OV.az, 1.085, 1.2, 0.64, OV.holes), M.steel, { edges: 25 }),
      glass(revY([[0.62, 1.2], [0.72, 1.2], [0.72, 1.76], [0.36, 2.0], [0.28, 2.0], [0.62, 1.74]])),
      part(revY([[0.1, 2.0], [0.34, 2.0], [0.3, 1.6 + D], [0.3, 1.95 + D], [0.2, 1.95 + D], [0.2, 1.62 + D], [0.1, 1.62 + D]]), M.steel, { edges: 25 }),
      part(box(0.1, 0.1, 0.08, 0, 1.9 + D, 0.27), M.steel), part(box(0.1, 0.1, 0.08, 0, 1.9 + D, -0.27), M.steel),      // eyebolt lugs
      part(box(0.12, 1.02, 0.18, -0.37, 2.45 + D, 0), M.steel), part(box(0.12, 1.02, 0.18, 0.37, 2.45 + D, 0), M.steel),
      part(box(0.86, 0.08, 0.22, 0, 1.97 + D, 0), M.steel), part(box(0.86, 0.1, 0.22, 0, 2.98 + D, 0), M.steel),
      part(holedDisc('y', 0.26, 0.13, 2.93 + D, 3.06 + D), M.steel),
    );
    const gasket = part(ovalFlangeY(OV.ax - 0.05, OV.az - 0.05, 1.07, 1.085, 0.64), M.rubber, { edges: false });
    const studs = studsAt(OV.pts, 0.98, 1.36, 0.045);
    const nuts = nutsAt(OV.pts, 1.2, 0.09, 0.16);
    const pack = packing(0.09, 0.2, 1.62 + D, 1.9 + D, 5);
    const EB = [[0, 0.27], [0, -0.27]];
    const gland = group(part(tubeY(0.09, 0.19, 1.9 + D, 2.04 + D), M.valve),
      part(holedDisc('y', 0.34, 0.09, 2.04 + D, 2.1 + D, EB.map(([x, z]) => [x, z, 0.03])), M.valve),
      studsAt(EB, 1.88 + D, 2.24 + D, 0.022),                                                        // hinged eyebolts
      part(merge(EB.map(([x, z]) => cylX(0.018, -0.08, 0.08, 8).translate(0, 1.9 + D, z))), M.dark, { edges: false }),   // groove pins
      nutsAt(EB, 2.1 + D, 0.05, 0.08));
    const sleeve = inner(part(cylY(0.13, 2.93 + D, 3.32 + D, 24), M.copper), helixY(0.132, 2.95 + D, 3.05 + D, 2));
    const retainer = group(part(cylY(0.21, 3.06 + D, 3.14 + D, 6), M.dark, { edges: 20 }),
      part(cylX(0.025, 0.26, 0.36, 8).translate(0, 3.0 + D, 0), M.dark, { edges: false }));        // grease fitting
    const wheel = inner(handwheel(1.22, 3.24 + D), part(cylY(0.07, 3.3 + D, 3.38 + D, 6), M.dark, { edges: 20 }));
    const root = group(body, seats, wedge, stem, bush, bonnet, gasket, studs, nuts, ...pack, gland, sleeve, retainer, wheel);
    const parts = [
      { obj: body, keys: [[0, [0, -2, 0]], [0.8, [0, 0, 0]]] },
      { obj: seats, keys: [[1, [0, 2.4, 0]], [1.8, [0, 0, 0]]] },
      { obj: bonnet, keys: [[2, [0, HB + 2, 0]], [2.4, [0, HB, 0]], [5, [0, HB, 0]], [5.9, [0, 0, 0]]] },
      { obj: bush, keys: [[2.15, [0, HB - 0.7, 0], 2], [2.5, [0, HB, 0], 0], [5, [0, HB, 0]], [5.9, [0, 0, 0]]] },
      { obj: stem, keys: [[2.5, [0, HB - 1.4, 0]], [2.95, [0, HB, 0]], [5, [0, HB, 0]], [5.9, [0, 0, 0]]] },
      { obj: wedge, keys: [[3, [0, HB, 1.3]], [3.85, [0, HB, 0]], [5, [0, HB, 0]], [5.9, [0, 0, 0]]] },
      { obj: gasket, keys: [[4, [0, 1.2, 0]], [4.8, [0, 0, 0]]] },
      { obj: studs, keys: [[6, [0, 0.8, 0]], [6.5, [0, 0, 0]]] },
      { obj: nuts, keys: [[6.35, [0, 0.6, 0], 3], [6.9, [0, 0, 0], 0]] },
      ...pack.map((r, k) => ({ obj: r, keys: [[7 + k * 0.12, [0, 2.2, 0]], [7.45 + k * 0.12, [0, 0, 0]]] })),
      { obj: gland, keys: [[8, [0, 1.0, 0]], [8.8, [0, 0, 0]]] },
      { obj: sleeve, keys: [[9, [0, 1.0, 0], 3], [9.6, [0, 0, 0], 0]] },
      { obj: retainer, keys: [[9.4, [0, 0.6, 0], 2], [9.9, [0, 0, 0], 0]] },
      { obj: wheel, keys: [[10, [0, 1.2, 0]], [10.8, [0, 0, 0]]] },
    ];
    return {
      root, parts,
      operate(o) {
        const lift = LIFT * o, rot = -o * TURNS * Math.PI * 2;
        wedge.userData.inner.position.y = lift; stem.userData.inner.position.y = lift;
        wheel.userData.inner.rotation.y = rot; sleeve.userData.inner.rotation.y = rot;
      },
      flow(o) {
        const top = Math.min(0.51, -0.56 + LIFT * o), band = top + 0.51;
        if (band < 0.04) return { paths: [], rate: 0 };
        const y = -0.51 + band / 2;
        return { paths: straight(y, [-0.3 * Math.min(1, band), 0, 0.3 * Math.min(1, band)]), rate: band / 1.02 };
      },
      readout(o) { return `stem ${Math.round(LIFT * o * 100)} mm up · ${(TURNS * o).toFixed(1)} of ${TURNS} turns`; },
      labels: [
        { name: 'Body (01)', obj: body, p: [-0.7, -0.6, 0.4] }, { name: 'Body seat rings (02)', obj: seats, p: [0.24, -0.45, 0.1] },
        { name: 'Wedge (03)', obj: wedge, p: [0, 0.2, 0.3] }, { name: 'Stem (04)', obj: stem, p: [0, 3.3, 0.08] },
        { name: 'Gasket (05)', obj: gasket, p: [0.7, 1.08, 0.2] }, { name: 'Bonnet + yoke (06)', obj: bonnet, p: [0.37, 3.4, 0.09] },
        { name: 'Studs + nuts (07, 08)', obj: nuts, p: [-0.5, 1.25, 0.6] }, { name: 'Back-seat bush (09)', obj: bush, p: [0.17, 2.02, 0] },
        { name: 'Packing (10)', obj: pack[4], p: [0.19, 1.85 + D, 0.05] }, { name: 'Gland + eyebolts (11–15)', obj: gland, p: [0.3, 2.07 + D, 0] },
        { name: 'Yoke sleeve (16)', obj: sleeve, p: [0.13, 3.25 + D, 0] }, { name: 'Retainer nut (18)', obj: retainer, p: [0.2, 3.1 + D, 0.1] },
        { name: 'Handwheel + nut (19, 20)', obj: wheel, p: [-1.15, 3.24 + D, 0.3] },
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
// L&T Valves globe valve, Class 150, Fig. 413-8 (catalogue p. 12).
const globe = {
  id: 'globe', name: 'Globe valve', kind: 'Z-pattern, bolted bonnet, ball-type disc (BS 1873)',
  blurb: 'A ball-type disc lifts straight off a horizontal seat. The flow turns twice on its way through, which is why it throttles well.',
  facts: { ftf: '292 mm', motion: 'Multi-turn, rising rotating stem', travel: '≈ 6 turns (illustrative)', flow: 'One way: arrow on body, usually under the seat',
    throttle: 'Yes: the best of these for throttling', dp: 'High (flow turns through the seat)', shutoff: 'Good', use: 'Flow control, bypasses, frequent operation',
    weight: '66 kg (L&T, flanged)',
    lt: 'Height open B 477 mm · handwheel Ø254 mm · circular male-female joint, spiral-wound gasket · threaded shoulder-type seat ring, tab-welded · yoke bush A439 D2' },
  steps: [
    { n: 'Body (01)', t: 'The Z-pattern body: a partition wall and seat deck split the inlet chamber below from the outlet chamber above.' },
    { n: 'Body seat ring (02)', t: 'A shoulder-type seat ring with a wide taper screws into the deck and is secured by a tab-weld. Slots on top let it be removed in place.' },
    { n: 'Back-seat bush + stem (11, 05)', t: 'The back-seat bush is threaded into the bonnet; the stem threads up through the bonnet and yoke bush from below.' },
    { n: 'Disc, washer, stem nut (03, 04, 06)', t: 'The ball-type disc and disc washer go on the end of the stem, held by the disc stem nut. The disc can swivel, so it seats evenly while the stem turns.' },
    { n: 'Gasket (07)', t: 'Spiral-wound gasket on the circular male-female body-bonnet joint.' },
    { n: 'Lower the bonnet (08)', t: 'Bonnet, stem and disc go down together; the male spigot enters the body recess and the disc lands on the seat.' },
    { n: 'Studs + nuts (09, 10)', t: 'B7 studs and 2H nuts clamp the bonnet, tightened evenly in a cross pattern.' },
    { n: 'Packing (12)', t: 'Five packing rings go into the stuffing box around the stem.' },
    { n: 'Gland, flange, eyebolts (13–17)', t: 'Gland and gland flange on the packing; hinged eyebolts on groove pins carry the nuts that set the load.' },
    { n: 'Handwheel, washer, nut (19–21)', t: 'The Ø254 mm handwheel fixes to the top of the stem with a washer and nut. Wheel and stem rise together as they turn.' },
    { n: 'Operate', t: 'Turn the handwheel: the stem screws up through the yoke bush and lifts the disc (477 mm to the top when open). Flow goes in under the seat, up through it and out.' },
  ],
  view: { target: [0, 2.3, 0], dist: 17 },
  build() {
    const L = 2.92, HB = 2.4, LIFT = 0.3, TURNS = 6, N = 0.45, Y = 0.84, G = N + Y;
    const holes = ring(8, 0.8).map(([x, z]) => [x, z, 0.05]);
    const body = group(
      flangedEnds(L),
      glass(tubeX(0.51, 0.6, -1.2, -0.62)), glass(tubeX(0.51, 0.6, 0.62, 1.2)),
      glass(revY([[0, -0.9], [0.5, -0.9], [0.9, -0.5], [0.9, 0.55], [0.6, 0.9], [0.5, 0.9], [0.8, 0.5], [0.8, -0.45], [0.45, -0.8], [0, -0.8]])),
      glass(box(0.05, 0.85, 1.5, -0.32, 0.42, 0)), glass(plateY(-0.32, 0.32, -0.75, 0.75, -0.03, 0.03, 0.32)), glass(box(0.05, 0.8, 1.5, 0.32, -0.4, 0)),
      part(holedDisc('y', 0.95, 0.57, 0.9, 1.02, holes), M.steel, { edges: 25 }),
      flowArrow(0.9, 0, -0.62, 0.93),
    );
    const seat = group(part(revY([[0.22, -0.07], [0.36, -0.07], [0.36, -0.03], [0.32, -0.03], [0.32, 0.07], [0.22, 0.07]]), M.valve),
      part(box(0.04, 0.02, 0.08, 0.27, 0.08, 0), M.dark, { edges: false }), part(box(0.04, 0.02, 0.08, -0.27, 0.08, 0), M.dark, { edges: false }));
    const disc = inner(part(revY([[0, 0.04], [0.12, 0.045], [0.22, 0.07], [0.28, 0.12], [0.3, 0.18], [0.3, 0.24], [0.12, 0.26], [0, 0.26]]), M.alloy),
      part(tubeY(0.08, 0.16, 0.26, 0.28), M.valve, { edges: false }), part(cylY(0.11, 0.28, 0.36, 6), M.dark, { edges: 20 }));
    const stem = inner(part(cylY(0.075, 0.3, 3.2 + G, 20), M.valve), part(coneY(0.075, 0.12, 0.79, 0.85), M.valve), helixY(0.078, 2.3 + G, 3.1 + G, 10));
    const bush = part(tubeY(0.08, 0.15, 1.15, 1.24), M.valve);
    const bonnet = group(
      part(holedDisc('y', 0.95, 0.1, 1.035, 1.15, holes), M.steel, { edges: 25 }),
      part(tubeY(0.5, 0.56, 0.97, 1.035), M.steel, { edges: 25 }),                                    // male spigot
      part(revY([[0.1, 1.15], [0.32, 1.15], [0.26, 1.5], [0.26, 1.8 + N], [0.18, 1.8 + N], [0.18, 1.52 + N], [0.1, 1.52 + N]]), M.steel, { edges: 25 }),
      part(box(0.1, 0.1, 0.08, 0, 1.75 + N, 0.25), M.steel), part(box(0.1, 0.1, 0.08, 0, 1.75 + N, -0.25), M.steel),
      part(box(0.11, 0.76 + Y, 0.16, -0.33, 1.8 + N + (0.76 + Y) / 2, 0), M.steel), part(box(0.11, 0.76 + Y, 0.16, 0.33, 1.8 + N + (0.76 + Y) / 2, 0), M.steel),
      part(box(0.77, 0.07, 0.2, 0, 1.82 + N, 0), M.steel), part(box(0.77, 0.08, 0.2, 0, 2.56 + G, 0), M.steel),
      part(holedDisc('y', 0.2, 0.08, 2.52 + G, 2.68 + G), M.copper),                                // yoke bush
    );
    const gasket = group(part(tubeY(0.57, 0.85, 1.02, 1.035), M.rubber, { edges: false }), part(tubeY(0.85, 0.9, 1.02, 1.035), M.steel, { edges: false }));
    const studs = studsY(8, 0.8, 0.94, 1.3, 0.045), nuts = nutsY(8, 0.8, 1.15, 0.09, 0.16);
    const pack = packing(0.075, 0.18, 1.52 + N, 1.78 + N, 5);
    const EB = [[0, 0.25], [0, -0.25]];
    const gland = group(part(tubeY(0.075, 0.17, 1.78 + N, 1.9 + N), M.valve),
      part(holedDisc('y', 0.32, 0.075, 1.9 + N, 1.95 + N, EB.map(([x, z]) => [x, z, 0.03])), M.valve),
      studsAt(EB, 1.72 + N, 2.08 + N, 0.022),
      part(merge(EB.map(([x, z]) => cylX(0.018, -0.08, 0.08, 8).translate(0, 1.75 + N, z))), M.dark, { edges: false }),
      nutsAt(EB, 1.95 + N, 0.05, 0.08));
    const wheel = inner(handwheel(1.22, 3.05 + G), part(tubeY(0.075, 0.13, 3.1 + G, 3.12 + G), M.dark, { edges: false }), part(cylY(0.07, 3.12 + G, 3.2 + G, 6), M.dark, { edges: 20 }));
    const root = group(body, seat, disc, stem, bush, bonnet, gasket, studs, nuts, ...pack, gland, wheel);
    const parts = [
      { obj: body, keys: [[0, [0, -2, 0]], [0.8, [0, 0, 0]]] },
      { obj: seat, keys: [[1, [0, 1.8, 0], 3], [1.85, [0, 0, 0], 0]] },
      { obj: bonnet, keys: [[2, [0, HB + 2, 0]], [2.4, [0, HB, 0]], [5, [0, HB, 0]], [5.9, [0, 0, 0]]] },
      { obj: bush, keys: [[2.15, [0, HB - 0.6, 0], 2], [2.5, [0, HB, 0], 0], [5, [0, HB, 0]], [5.9, [0, 0, 0]]] },
      { obj: stem, keys: [[2.5, [0, HB - 1.3, 0], 4], [2.95, [0, HB, 0], 0], [5, [0, HB, 0]], [5.9, [0, 0, 0]]] },
      { obj: disc, keys: [[3, [0, HB - 0.9, 0]], [3.85, [0, HB, 0]], [5, [0, HB, 0]], [5.9, [0, 0, 0]]] },
      { obj: gasket, keys: [[4, [0, 1.2, 0]], [4.8, [0, 0, 0]]] },
      { obj: studs, keys: [[6, [0, 0.8, 0]], [6.5, [0, 0, 0]]] },
      { obj: nuts, keys: [[6.35, [0, 0.6, 0], 3], [6.9, [0, 0, 0], 0]] },
      ...pack.map((r, k) => ({ obj: r, keys: [[7 + k * 0.12, [0, 2.2, 0]], [7.45 + k * 0.12, [0, 0, 0]]] })),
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
        { name: 'Body (01)', obj: body, p: [-0.75, -0.55, 0.45] }, { name: 'Body seat ring (02)', obj: seat, p: [0.36, -0.05, 0.1] },
        { name: 'Disc + stem nut (03–06)', obj: disc, p: [0.3, 0.16, 0] }, { name: 'Stem (05)', obj: stem, p: [0, 2.2 + G, 0.07] },
        { name: 'Gasket (07)', obj: gasket, p: [0.88, 1.03, 0.2] }, { name: 'Bonnet + yoke (08)', obj: bonnet, p: [0.33, 2.2 + G, 0.08] },
        { name: 'Studs + nuts (09, 10)', obj: nuts, p: [-0.56, 1.2, 0.56] }, { name: 'Back-seat bush (11)', obj: bush, p: [0.15, 1.2, 0] },
        { name: 'Packing (12)', obj: pack[4], p: [0.18, 1.75 + N, 0.05] }, { name: 'Gland + eyebolts (13–17)', obj: gland, p: [0.3, 1.93 + N, 0] },
        { name: 'Yoke bush (18)', obj: bonnet, p: [0.2, 2.6 + G, 0] }, { name: 'Handwheel (19–21)', obj: wheel, p: [-1.15, 3.05 + G, 0.3] },
      ],
    };
  },
};

/* ============================== BUTTERFLY ============================== */
const butterfly = {
  id: 'butterfly', name: 'Butterfly valve', kind: 'Double-flanged, concentric, rubber-lined',
  blurb: 'A disc on a shaft turns a quarter turn. Short and light, but the disc always sits in the flow.',
  facts: { ftf: '127 mm (illustrative)', motion: 'Quarter-turn (90°), lever or gearbox', travel: '90°', flow: 'Typically bidirectional (concentric)',
    throttle: 'Limited, in the mid range', dp: 'Low to moderate (disc stays in the bore)', shutoff: 'Good on the rubber liner', use: 'Water, large lines, low pressure', weight: 'Not in the L&T documents' },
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
    throttle: 'Limited', dp: 'Low to moderate (rectangular port)', shutoff: 'Tight on the sleeve', use: 'Slurries, gas, chemicals, frequent on/off', weight: 'Not in the L&T documents' },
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
// L&T Valves two-piece full-bore ball valve, Class 150, ISO 17292 (process ball valve catalogue p. 6 and 9).
const ball = {
  id: 'ball', name: 'Ball valve', kind: 'Two-piece, full bore, floating ball (ISO 17292)',
  blurb: 'A solid ball with a full-size hole turns a quarter turn between two soft seats. Line pressure pushes the floating ball onto the downstream seat.',
  facts: { ftf: '229 mm', motion: 'Quarter-turn (90°), wrench', travel: '90°', flow: 'Typically bidirectional',
    throttle: 'Not recommended (seat damage)', dp: 'Very low (full bore)', shutoff: 'Tight, soft seats', use: 'Isolation, fast on/off, gas and liquids',
    weight: '31 kg (L&T, flanged)',
    lt: 'Bore 98 mm · centre to top of wrench E 235 mm · wrench 600 mm · torque 165 N·m · Cv 1970 · ISO 5211 F10 mounting pad' },
  steps: [
    { n: 'Body (1)', t: 'The main body of the two-piece valve: one flange, the stem neck with its integral ISO 5211 F10 mounting pad, and the joint flange for the connector.' },
    { n: 'Thrust seal + stem (6, 4)', t: 'Side-entry stem: it goes in from inside the body with its thrust seal. Its shoulder bears on a matching shoulder in the body, so line pressure can only push it tighter: blowout proof.' },
    { n: 'Seat, body side (3)', t: 'A soft seat ring goes into the body. L&T seats carry pressure-relieving slots that vent the cavity to the upstream side when shut.' },
    { n: 'Ball (2)', t: 'The mirror-finished solid stainless ball goes in turned to shut, so its slot drops over the tang on the stem.' },
    { n: 'Seat + body seal (3, 5)', t: 'The second seat sits against the ball, and the graphite body seal goes on the body joint.' },
    { n: 'Connector (1)', t: 'The connector closes the body; its studs pull it up and squeeze both seats onto the ball.' },
    { n: 'Packing, springs, gland nut (7)', t: 'Stem packing rings, then Belleville springs under the gland nut to keep the packing loaded as it wears and expands.' },
    { n: 'Stop plate + wrench', t: 'A stop plate limits the travel to 90°, and the 600 mm wrench goes on with its nut. Wrench along the pipe means open.' },
    { n: 'Operate', t: 'A quarter turn (about 165 N·m to break out) swings the 98 mm bore in line with the pipe: full bore, almost no pressure drop.' },
  ],
  view: { target: [1.4, 0.9, 0], dist: 15.5 },
  build() {
    const L = 2.29, BORE = 0.49;
    const fe = flangedEnds(L), [d0, r0, h0, d1, r1, h1] = [...fe.children];
    const jHoles = ring(6, 0.88).map(([y, z]) => [y, z, 0.04]);
    const pad = [[0.36, 0.36], [0.36, -0.36], [-0.36, 0.36], [-0.36, -0.36]];                  // ISO 5211 F10, 102 mm PCD
    const body = group(d0, r0, h0,
      glass(revX([[BORE, -1.0], [0.66, -1.0], [0.88, -0.6], [0.88, 0.45], [BORE, 0.45]])),
      part(holedDisc('x', 1.0, 0.62, 0.33, 0.45, jHoles), M.steel, { edges: 25 }),
      part(tubeY(0.2, 0.3, 0.72, 1.75), M.steel),
      part(rectFlangeY(0.6, 0.6, 0.12, 1.75, 1.85, 0.2, pad.map(([x, z]) => [x, z, 0.055])), M.steel, { edges: 25 }),
    );
    const conn = group(d1, r1, h1,
      glass(revX([[BORE, 0.465], [0.88, 0.465], [0.88, 0.6], [0.66, 1.0], [BORE, 1.0]])),
      part(holedDisc('x', 1.0, BORE, 0.465, 0.57, jHoles), M.steel, { edges: 25 }),
    );
    const R = 0.62, xs = Math.sqrt(R * R - BORE * BORE), arc = [];
    for (let k = 0; k <= 24; k++) { const x = -xs + (2 * xs * k) / 24; arc.push([Math.sqrt(R * R - x * x), x]); }
    const ballG = inner(part(revX([...arc, [BORE, xs], [BORE, -xs]]), M.ceramic), part(box(0.1, 0.07, 0.32, 0, 0.58, 0), M.dark, { edges: false }));
    const slots = (x) => [part(box(0.02, 0.05, 0.06, x, 0.53, 0), M.dark, { edges: false }), part(box(0.02, 0.05, 0.06, x, -0.53, 0), M.dark, { edges: false })];
    const seat1 = group(part(tubeX(0.46, 0.6, -0.44, -0.36), M.rubber), ...slots(-0.355));
    const seat2 = group(part(tubeX(0.46, 0.6, 0.36, 0.44), M.rubber), ...slots(0.355));
    const stem = inner(part(cylY(0.11, 0.6, 2.45, 20), M.valve), part(cylY(0.17, 0.6, 0.68, 24), M.valve), part(box(0.07, 0.08, 0.26, 0, 0.58, 0), M.valve), part(box(0.16, 0.1, 0.16, 0, 2.5, 0), M.valve));
    const thrust = part(tubeY(0.11, 0.17, 0.68, 0.72), M.rubber, { edges: false });
    const seal = part(tubeX(0.62, 0.95, 0.45, 0.465), M.rubber, { edges: false });
    const studs = studsX(6, 0.88, 0.28, 0.64, 0.04);
    const pack = packing(0.11, 0.2, 1.45, 1.72, 3);
    const glandNut = group(part(cylY(0.24, 1.85, 1.95, 6), M.dark, { edges: 20 }),
      part(coneY(0.22, 0.13, 1.95, 1.99), M.valve), part(coneY(0.13, 0.22, 1.99, 2.03), M.valve));   // Belleville springs
    const wrench = inner(part(holedDisc('y', 0.3, 0.12, 2.04, 2.07), M.dark, { edges: 20 }),
      part(box(0.3, 0.18, 0.3, 0, 2.17, 0), M.dark), part(box(6.0, 0.08, 0.12, 2.7, 2.25, 0), M.dark),
      part(cylX(0.07, 5.0, 5.7).translate(0, 2.25, 0), toon(HUES.red), { edges: false }), part(cylY(0.09, 2.29, 2.35, 6), M.dark, { edges: 20 }));
    const root = group(body, conn, ballG, seat1, seat2, stem, thrust, seal, studs, ...pack, glandNut, wrench);
    const parts = [
      { obj: body, keys: [[0, [0, -2, 0]], [0.8, [0, 0, 0]]] },
      { obj: stem, keys: [[1, [0, -0.8, 0]], [1.3, [0, -0.8, 0]], [1.85, [0, 0, 0]]] },
      { obj: thrust, keys: [[1, [0, -0.8, 0]], [1.3, [0, -0.8, 0]], [1.85, [0, 0, 0]]] },
      { obj: seat1, keys: [[2, [1.8, 0, 0]], [2.8, [0, 0, 0]]] },
      { obj: ballG, keys: [[3, [2.0, 0, 0]], [3.9, [0, 0, 0]]] },
      { obj: seat2, keys: [[4, [1.4, 0, 0]], [4.6, [0, 0, 0]]] },
      { obj: seal, keys: [[4.3, [1.2, 0, 0]], [4.85, [0, 0, 0]]] },
      { obj: conn, keys: [[5, [1.8, 0, 0]], [5.7, [0, 0, 0]]] },
      { obj: studs, keys: [[5.5, [0.9, 0, 0]], [5.95, [0, 0, 0]]] },
      ...pack.map((r, k) => ({ obj: r, keys: [[6 + k * 0.15, [0, 1.2, 0]], [6.5 + k * 0.15, [0, 0, 0]]] })),
      { obj: glandNut, keys: [[6.45, [0, 0.8, 0], 2], [6.95, [0, 0, 0], 0]] },
      { obj: wrench, keys: [[7, [0, 1.0, 0]], [7.85, [0, 0, 0]]] },
    ];
    return {
      root, parts,
      operate(o) { const r = -(1 - o) * Math.PI / 2; for (const g of [ballG, stem, wrench]) g.userData.inner.rotation.y = r; },
      flow(o) {
        if (o < 0.12) return { paths: [], rate: 0 };
        const s = Math.min(1, (o - 0.12) / 0.6);
        return { paths: lanes((y, z) => [V(-1.9, y, z), V(-0.5, y, z), V(0, y * (0.5 + 0.5 * s), z * (0.5 + 0.5 * s)), V(0.5, y, z), V(1.9, y, z)], [-0.25, 0.2], [-0.25, 0.25]), rate: o ** 1.5 };
      },
      readout(o) { return `ball ${Math.round(o * 90)}° of 90°${o > 0.97 ? ' · full bore' : o < 0.03 ? ' · shut' : ''}`; },
      labels: [
        { name: 'Body + F10 pad (1)', obj: body, p: [-0.75, -0.6, 0.35] }, { name: 'Stem, blowout proof (4)', obj: stem, p: [0, 1.0, 0.11] },
        { name: 'Seats (3)', obj: seat1, p: [-0.4, -0.55, 0.1] }, { name: 'Ball (2)', obj: ballG, p: [0, 0.3, 0.52] },
        { name: 'Body seal (5)', obj: seal, p: [0.46, 0.8, 0.3] }, { name: 'Connector (1)', obj: conn, p: [0.75, -0.6, 0.35] },
        { name: 'Studs', obj: studs, p: [0.6, 0.6, 0.62] }, { name: 'Gland nut + springs', obj: glandNut, p: [0.24, 1.9, 0] },
        { name: 'Wrench, 600 mm', obj: wrench, p: [4.0, 2.25, 0.06] },
      ],
    };
  },
};

/* ============================== SWING CHECK ============================== */
// L&T Valves swing check valve, Class 150, Fig. 713-8 (catalogue p. 14). Parts 01–12 plus hinge-pin covers.
const check = {
  id: 'check', name: 'Swing check valve', kind: 'Bolted cover, swing disc (BS 1868)',
  blurb: 'No handle. Forward flow swings the disc up off its seat; any reverse flow swings it shut.',
  facts: { ftf: '292 mm', motion: 'Self-acting: no operator', travel: 'Disc swings with the flow', flow: 'One way only: arrow on body',
    throttle: 'No', dp: 'Low to moderate', shutoff: 'Against reverse flow', use: 'Stopping backflow at pump discharges',
    weight: '49 kg (L&T, flanged)',
    lt: 'Centre to top of cover B 213 mm · hinge pin carried in the body, closed by hinge-pin covers · disc held to the hinge by nut and pin, free to rotate · seal-welded seat ring' },
  steps: [
    { n: 'Body (01)', t: 'A full-port body with no pockets from the inlet to the seat, roomy downstream so the disc can swing fully open.' },
    { n: 'Body seat ring (02)', t: 'The hard-faced seat ring is seal-welded in, slightly tilted so the disc closes under its own weight.' },
    { n: 'Disc onto hinge (03–07)', t: 'The disc and disc washer go on the hinge, held by the disc nut and locked by the disc nut pin. The disc stays free to rotate, which spreads the wear.' },
    { n: 'Hinge into body (04)', t: 'The hinge and disc go in through the cover opening and the hinge eye lines up with the bosses in the body.' },
    { n: 'Hinge pin (08)', t: 'The hinge pin goes in from the side, through the body boss and the hinge.' },
    { n: 'Hinge-pin covers', t: 'Hinge-pin covers and their bolts close the pin bores on each side of the body.' },
    { n: 'Gasket (09)', t: 'Spiral-wound gasket on the circular male-female cover joint.' },
    { n: 'Cover (10)', t: 'The cover goes on, its spigot entering the body recess.' },
    { n: 'Studs + nuts (11, 12)', t: 'B7 studs and 2H nuts clamp the cover (213 mm from the pipe centre to the top).' },
    { n: 'Operate', t: 'Turn on the flow: forward flow lifts the disc, reverse flow slams it shut. Use the arrows to reverse it.' },
  ],
  view: { target: [0, 1.0, 0], dist: 13 },
  build() {
    const L = 2.92, HB = 2.4, XP = -0.2, YP = 0.75;
    const holes = ring(8, 0.88).map(([x, z]) => [x, z, 0.05]);
    const body = group(
      flangedEnds(L),
      glass(tubeX(0.51, 0.6, -1.2, -0.62)), glass(tubeX(0.51, 0.6, 0.62, 1.2)),
      glass(revY([[0, -0.85], [0.5, -0.85], [0.85, -0.5], [0.85, 1.6], [0.75, 1.6], [0.75, -0.45], [0.45, -0.75], [0, -0.75]])),
      part(holedDisc('y', 1.0, 0.75, 1.6, 1.72, holes), M.steel, { edges: 25 }),
      part(cylZ(0.13, 0.74, 0.95).translate(XP, YP, 0), M.steel), part(cylZ(0.13, -0.95, -0.74).translate(XP, YP, 0), M.steel),   // hinge-pin bosses
      flowArrow(0.9, 0, -0.58, 0.88),
    );
    const seat = part(tubeX(0.36, 0.5, -0.04, 0.04), M.valve); seat.rotation.z = -8 * D2R; seat.position.x = -0.25;
    const seatG = group(seat);
    const swing = new THREE.Group(); swing.position.set(XP, YP, 0); swing.rotation.z = -8 * D2R;
    swing.add(part(box(0.07, 0.75, 0.14, 0.02, -0.375, 0), M.alloy));                                 // hinge arm
    swing.add(part(cylZ(0.07, -0.13, 0.13).translate(0.02, 0, 0), M.alloy));                          // hinge eye
    swing.add(part(cylX(0.46, -0.05, 0.05).translate(-0.04, -0.75, 0), M.alloy));                     // disc
    swing.add(part(cylX(0.12, 0.05, 0.08).translate(-0.04, -0.75, 0), M.valve, { edges: false }));   // disc washer
    swing.add(part(cylX(0.08, 0.08, 0.16, 6).translate(-0.04, -0.75, 0), M.dark, { edges: 20 }));    // disc nut
    swing.add(part(cylY(0.015, -0.86, -0.64).translate(0.08, 0, 0), M.dark, { edges: false }));       // disc nut pin
    const discA = inner(swing);
    const pin = part(cylZ(0.035, -0.95, 0.95).translate(XP, YP, 0), M.valve);
    const pcover = (s) => group(part(cylZ(0.16, s > 0 ? 0.95 : -1.0, s > 0 ? 1.0 : -0.95).translate(XP, YP, 0), M.steel),
      part(merge([-0.1, 0.1].map((dx) => cylZ(0.022, s > 0 ? 0.93 : -1.06, s > 0 ? 1.06 : -0.93, 8).translate(XP + dx, YP, 0))), M.dark, { edges: false }));
    const pcA = pcover(1), pcB = pcover(-1);
    const cover = group(part(holedDisc('y', 1.0, 0, 1.735, 1.95, holes), M.steel, { edges: 25 }), part(tubeY(0.68, 0.74, 1.66, 1.735), M.steel, { edges: 25 }));
    const gasket = group(part(tubeY(0.75, 0.95, 1.72, 1.735), M.rubber, { edges: false }), part(tubeY(0.95, 0.99, 1.72, 1.735), M.steel, { edges: false }));
    const studs = studsY(8, 0.88, 1.63, 2.13, 0.045), nuts = nutsY(8, 0.88, 1.95, 0.09, 0.16);
    const root = group(body, seatG, discA, pin, pcA, pcB, cover, gasket, studs, nuts);
    const parts = [
      { obj: body, keys: [[0, [0, -2, 0]], [0.8, [0, 0, 0]]] },
      { obj: seatG, keys: [[1, [0, 2.2, 0]], [1.85, [0, 0, 0]]] },
      { obj: discA, keys: [[2, [0, HB + 1.2, 0]], [2.85, [0, HB, 0]], [3, [0, HB, 0]], [3.9, [0, 0, 0]]] },
      { obj: pin, keys: [[4, [0, 0, 1.6]], [4.85, [0, 0, 0]]] },
      { obj: pcA, keys: [[5, [0, 0, 0.7]], [5.7, [0, 0, 0]]] },
      { obj: pcB, keys: [[5.2, [0, 0, -0.7]], [5.9, [0, 0, 0]]] },
      { obj: gasket, keys: [[6, [0, 1.2, 0]], [6.8, [0, 0, 0]]] },
      { obj: cover, keys: [[7, [0, 1.5, 0]], [7.85, [0, 0, 0]]] },
      { obj: studs, keys: [[8, [0, 0.9, 0]], [8.5, [0, 0, 0]]] },
      { obj: nuts, keys: [[8.35, [0, 0.6, 0], 3], [8.9, [0, 0, 0], 0]] },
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
        { name: 'Body (01)', obj: body, p: [-0.75, -0.55, 0.4] }, { name: 'Body seat ring (02)', obj: seatG, p: [-0.26, -0.45, 0.1] },
        { name: 'Disc + hinge (03–07)', obj: discA, p: [-0.2, -0.62, 0.2] }, { name: 'Hinge pin (08)', obj: pin, p: [XP, YP, 0.9] },
        { name: 'Hinge-pin cover', obj: pcA, p: [XP, YP + 0.1, 1.0] }, { name: 'Gasket (09)', obj: gasket, p: [0.95, 1.73, 0.2] },
        { name: 'Cover (10)', obj: cover, p: [0.6, 1.95, 0.6] }, { name: 'Studs + nuts (11, 12)', obj: nuts, p: [-0.62, 2.0, 0.62] },
      ],
    };
  },
};

export const VALVES = [gate, globe, butterfly, plug, ball, check];
