/* =========================================================================
   Mechanism: a Liebherr LR 13000 crawler crane, PowerBoom + derrick set-up,
   upending a 1,500 t refinery reactor with a tailing crane and setting it on
   its foundation.
   Crane data from Liebherr's LR 13000 page: 3,000 t max at 12 m, 65,000 tm max
   load moment, main boom up to 144 m, derrick boom 54 m, central ballast 150 t,
   superstructure ballast up to 750 t, derrick ballast up to 1,500 t, 1,000 kW.
   Mammoet's LR 13000 load-chart datasheet: crawler base 19.8 x 14 m, P-boom (PDB)
   60 to 132 m, 400 t superstructure ballast on the P-boom charts.
   Liebherr LR 13000 brochure: derrick ballast 1,500 t at R 30 m (stepless 21-30 m), 25 t ballast
   plates sized to a 20 ft container, hook block 111 t with 2 x 15 sheaves, 52 mm hoist rope,
   two V8 diesel power packs of 500 kW each.
   Illustrative (not from a load chart): 72 m boom at 75 deg (21.6 m radius), track layout detail, reactor size and weight split,
   the tailing crane and transporter. Not a Liebherr product page: no branding.
   Model units are metres inside root, which is scaled to 1 scene unit = 10 m.
   ========================================================================= */
import { HUES, smooth, clamp01 } from '../kit.js';

const D2R = Math.PI / 180;
// ---------- crane ----------
const CR = { L: 19.8, W: 14 };                         // crawler base, Mammoet datasheet
const BOOM = 72, BETA = 75;                            // P-boom length (PDB range 60-132 m), working angle (illustrative)
const FOOT = [3, 6.2], DFOOT = [-1.5, 7.2];            // boom and derrick foot pins in the superstructure
const DER = 54, TRAY_R = 30;                           // derrick boom 54 m; 1,500 t derrick ballast at R 30 m (Liebherr brochure, range 21-30 m)
const DANG = Math.acos((-TRAY_R - DFOOT[0]) / DER) / D2R;   // derrick leans back so its head sits over the tray
const BW = 3.6, BGAP = 3.4;                            // each boom leg 3.6 m square, legs at z = +-3.4 (illustrative)
const R = FOOT[0] + BOOM * Math.cos(BETA * D2R);       // working radius ~21.6 m
const TIP_Y = FOOT[1] + BOOM * Math.sin(BETA * D2R);
const DH = [DFOOT[0] + DER * Math.cos(DANG * D2R), DFOOT[1] + DER * Math.sin(DANG * D2R)];   // derrick head
// ---------- load ----------
const W = 1500;                                        // reactor, t (illustrative, Liebherr quotes 1,500 t columns)
const LV = 45, RV = 3.25, TN = 39, CG = 20;            // length, radius, trunnion station, centre of gravity from base (illustrative)
const Y0 = 5.9, YB = 7.4;                              // axis height on the transporter, tail lug height after lift-off
const PED = 1.5, FZ = R;                              // foundation height, foundation at 90 deg slew
const ALPHA_TAIL = 80;                                 // tailing crane lets go here
const C = { setup: HUES.grey, rig: HUES.ochre, up: HUES.red, slew: HUES.blue, set: '#3c4a5c' };

const S = [
  { n: 'Mats and crawlers', a: 0, b: 14 },
  { n: 'Superstructure + central ballast', a: 14, b: 28 },
  { n: 'Ballast stacks + derrick tray', a: 28, b: 44 },
  { n: 'Raise the PowerBoom', a: 44, b: 70 },
  { n: 'Reactor arrives on transporter', a: 70, b: 88 },
  { n: 'Rig main hook + tailing crane', a: 88, b: 100 },
  { n: 'Take the weight', a: 100, b: 110 },
  { n: 'Lift off the transporter', a: 110, b: 120 },
  { n: 'Transporter out', a: 120, b: 130 },
  { n: 'Upend: hook up, tail walks in', a: 130, b: 196 },
  { n: 'Tailing crane lets go', a: 196, b: 210 },
  { n: 'Slew 90° over the foundation', a: 210, b: 280 },
  { n: 'Lower onto the anchor bolts', a: 280, b: 318 },
  { n: 'Unhook', a: 318, b: 340 },
  { n: 'Reactor set', a: 340, b: 360 },
];
const PH = [0, 70, 110, 210, 280];
const stepOf = (phi) => { let k = 0; for (let j = 0; j < S.length; j++) if (phi >= S[j].a) k = j; return k; };
const P = (phi, a, b) => smooth(a, b, phi);

// ---------- the lift as functions of the procedure angle ----------
const boomAng = (phi) => 3 + (BETA - 3) * P(phi, 44, 70);
const slew = (phi) => -90 * P(phi, 210, 280);
// reactor angle: 0 lying, ALPHA_TAIL at hand-over, 90 hanging plumb
function alpha(phi) {
  if (phi < 130) return 0;
  if (phi < 196) return ALPHA_TAIL * smooth(130, 196, phi);
  return ALPHA_TAIL + (90 - ALPHA_TAIL) * smooth(198, 210, phi);
}
// height of the tail lug (base of the skirt) while both cranes hold it
const tailY = (phi) => Y0 + (YB - Y0) * P(phi, 110, 120);
// height of the trunnion point under the main hook
function trunY(phi) {
  const a = alpha(Math.min(phi, 196)) * D2R;
  if (phi < 196) return tailY(phi) + TN * Math.sin(a);
  const yHand = YB + TN * Math.sin(ALPHA_TAIL * D2R);
  if (phi < 280) return yHand;
  return yHand + (PED + TN - yHand) * P(phi, 280, 316);
}
// share of the weight on the main hook (moments about the tail lug)
function mainLoad(phi) {
  const take = P(phi, 100, 110);
  if (phi < 196) return W * (CG / TN) * take;
  if (phi < 316) return W * (CG / TN + (1 - CG / TN) * P(phi, 196, 206));
  return W * (1 - P(phi, 314, 320));
}
const tailLoad = (phi) => (phi < 100 || phi >= 206 ? 0 : W * (1 - CG / TN) * (phi < 196 ? P(phi, 100, 110) : 1 - P(phi, 196, 206)));
const HB = 111, SPR = 40;                              // hook block 111 t (Liebherr brochure); spreader + slings (illustrative)
const gross = (phi) => (phi < 44 ? 0 : HB + (phi >= 88 && phi < 330 ? SPR : 0) + mainLoad(phi));
const moment = (phi) => gross(phi) * R;               // t*m at the working radius

export default {
  id: 'lr13000',
  meta: {
    pageTitle: 'Liebherr LR 13000: Lifting a 1,500 t Reactor',
    fig: 'Fig. 16',
    caption: 'Heavy lift · LR 13000 PowerBoom with derrick · 1,500 t reactor upended and set',
    title: 'Setting a <em>1,500 t</em> reactor with an LR 13000',
    lede: 'The crawler crane is assembled, ballasted and its twin PowerBoom raised, then it upends a refinery reactor with a tailing crane, slews and sets it on its foundation. Crane figures from Liebherr\'s LR 13000 data and brochure (3,000 t, 65,000 tm, 54 m derrick, 1,500 t derrick ballast at 30 m, 25 t ballast plates, 111 t twin hook block) and Mammoet\'s load-chart datasheet (19.8 × 14 m crawler base, 60 to 132 m P-boom). Boom length, radius, reactor size and the tailing crane are illustrative, not read from a load chart.',
    titleBlock: { title: 'LR 13000 reactor lift', dwg: 'HL-LR13-016', scale: 'NTS' },
    alt: 'Interactive 3D Liebherr LR 13000 crawler crane upending a 1500 tonne reactor',
    layout: 'sheet',
  },
  cycle: 360,
  start: 2,
  phases: [
    { name: 'Set up the crane', nick: 'build', list: 'Set-up', short: 'SET-UP', key: 'Crawlers, ballast, boom up', color: C.setup,
      text: 'The LR 13000 arrives in pieces (none heavier than 70 t, none wider than 4 m) and is built on crane mats that spread its load. Crawlers and carbody first, then the superstructure with its two V8 power packs, 150 t of central ballast and the superstructure ballast, all in 25 t plates the size of a 20 ft container. The derrick ballast tray takes up to 60 plates (1,500 t) 30 m behind the slew centre, held by the ballast guide. The twin-legged PowerBoom is pinned together on the ground and raised by the 54 m derrick.' },
    { name: 'Rig the reactor', nick: 'rig', list: 'Rig', short: 'RIG', key: 'Transporter in, hooks on, take weight', color: C.rig,
      text: 'The reactor arrives lying down on a self-propelled transporter, top end towards the crane. The main hook picks up a spreader beam on the two top trunnions; a tailing crane picks up the lug at the base of the skirt. Both cranes take the weight together, and the derrick ballast tray lifts off the ground.' },
    { name: 'Upend', nick: 'tilt', list: 'Upend', short: 'UPEND', key: 'Hook up, tail walks in', color: C.up,
      text: 'The transporter drives out from under. The main hook hoists the top while the tailing crane holds the base off the ground and walks in towards the main crane, so the reactor tilts up about its trunnions. With the centre of gravity about 20 m from the base, the main hook carries about half the weight until the tailing crane lets go near vertical.' },
    { name: 'Slew', nick: 'swing', list: 'Slew', short: 'SLEW', key: 'Full load, slew 90°', color: C.slew,
      text: 'The whole 1,500 t now hangs from the main hook at a fixed radius. The superstructure slews 90° on its slewing ring, carrying boom, derrick and the suspended ballast tray round with it, until the reactor hangs over its foundation.' },
    { name: 'Set down', nick: 'set', list: 'Set', short: 'SET', key: 'Lower, unhook', color: C.set,
      text: 'The reactor is lowered slowly so its base ring lands over the anchor bolts on the concrete foundation. Once the weight is off, the spreader is unhooked, the ballast tray is set back down and the crane is free for the next lift.' },
  ],
  bounds: () => PH,
  instances: { count: 1, label: 'Lift', short: 'Lift', offset: [0] },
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
  gauge: { max: 65, minor: 2.5, major: 10, red: 58.5, label: 'LOAD MOMENT', unit: '1000 tm', value: (s) => moment(s.phi[0]) / 1000, readout: (v) => v.toFixed(1) },
  plot: { label: 'Main hook load through the lift', x: (phi) => phi / 360, y: (phi) => mainLoad(phi), yUnit: 't', xTicks: ['set-up', 'lift', 'set'], yMin: 1600 },
  chart: { label: 'Procedure', note: 'Drag to scrub. The plot is the reactor share; the gauge adds the 111 t hook block and the spreader.', markers: S.filter((s) => !PH.includes(s.a)).map((s) => ({ at: s.a, kind: 'tick' })) },
  layers: [{ key: 'real', label: 'Shaded', on: true }, { key: 'ropes', label: 'Ropes', on: true }, { key: 'radius', label: 'Working radius', on: true }],
  actions: [
    { label: 'Jump to upending', run: () => window.__sheet?.jumpTo(165, 0) },
  ],
  view: { target: [1.4, 3.4, -0.8], dir: [0.42, 0.3, 1], radius: 13, radiusFigure: 12.5, radiusCompact: 11, minDist: 3, maxDist: 60,
    box: [[-4.0, 0, -3], [7.5, 8, 1.8]] },
  compactCallouts: [1, 3, 4, 6, 8, 10],

  build(kit, { state }) {
    const { THREE, part, M, scene, camera, toon, renderer, outlineMat, lineMat } = kit;
    const root = new THREE.Group(); root.scale.setScalar(0.1); scene.add(root);
    camera.far = 400; camera.updateProjectionMatrix();
    const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
    const box = (sx, sy, sz, x, y, z) => new THREE.BoxGeometry(sx, sy, sz).translate(x, y, z);
    const cylY = (r, y0, y1, seg = 40) => new THREE.CylinderGeometry(r, r, y1 - y0, seg).translate(0, (y0 + y1) / 2, 0);
    const cylZ = (r, len, x, y, z, seg = 24) => new THREE.CylinderGeometry(r, r, len, seg).rotateX(Math.PI / 2).translate(x, y, z);
    const lathe = (pts, seg = 56) => { const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg); g.computeVertexNormals(); return g; };
    function mergeG(geos) {
      const pos = [], nor = [];
      for (const g0 of geos) { const g = g0.index ? g0.toNonIndexed() : g0; const p = g.attributes.position.array, n = g.attributes.normal.array; for (let k = 0; k < p.length; k++) { pos.push(p[k]); nor.push(n[k]); } }
      const out = new THREE.BufferGeometry();
      out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      return out;
    }
    const Z = V3(0, 0, 1), UPV = V3(0, 1, 0);
    function beam(a, b, t, round = false) {
      const d = new THREE.Vector3().subVectors(b, a), len = d.length();
      const g = round ? new THREE.CylinderGeometry(t / 2, t / 2, len, 8).rotateX(Math.PI / 2) : new THREE.BoxGeometry(t, t, len);
      g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Z, d.normalize()));
      return g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
    }
    // lattice section along local +x: four tube chords, frames and diagonals on every face; ends narrow to the pins
    function lattice(len, h, w, z0 = 0, { chord = 0.36, lace = 0.15, panel = 4, endIn = 6, endTo = 0.35, endOut = 0 } = {}) {
      const g = [], n = Math.max(2, Math.round(len / panel));
      const sc = (x) => Math.min(1, endTo + (1 - endTo) * x / endIn, endOut ? endTo + (1 - endTo) * (len - x) / endOut : 1);
      const c = (x, sy, sz) => V3(x, sy * h / 2 * sc(x), z0 + sz * w / 2 * sc(x));
      const xs = [0, endIn, ...Array.from({ length: n }, (_, i) => endIn + (i + 1) * (len - endIn - endOut) / n)];
      if (endOut) xs.push(len);
      for (let i = 0; i < xs.length - 1; i++) {
        const x = xs[i], x1 = xs[i + 1], f = i % 2 ? 1 : -1;
        for (const [sy, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) g.push(beam(c(x, sy, sz), c(x1, sy, sz), chord, true));
        g.push(beam(c(x, f, 1), c(x1, -f, 1), lace, true), beam(c(x, f, -1), c(x1, -f, -1), lace, true), beam(c(x, 1, f), c(x1, 1, -f), lace, true), beam(c(x, -1, f), c(x1, -1, -f), lace, true));
      }
      for (const x of xs) g.push(beam(c(x, 1, 1), c(x, 1, -1), lace, true), beam(c(x, -1, 1), c(x, -1, -1), lace, true), beam(c(x, 1, 1), c(x, -1, 1), lace, true), beam(c(x, 1, -1), c(x, -1, -1), lace, true));
      // section joints: flange plates every 12 m
      for (let x = 12; x < len - endOut - 1; x += 12) for (const [sy, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const p = c(x, sy, sz); g.push(box(0.25, 0.6, 0.6, p.x, p.y, p.z)); }
      return mergeG(g);
    }
    // 25 t ballast plates, the footprint of a 20 ft container (6.0 x 2.4 m, 0.72 m thick concrete: illustrative thickness)
    const PL = { L: 6.0, B: 2.4, T: 0.72 };
    const plates = (list) => mergeG(list.map(([x, y, z, along]) => (along === 'x' ? box(PL.L - 0.06, PL.T - 0.04, PL.B - 0.06, x, y, z) : box(PL.B - 0.06, PL.T - 0.04, PL.L - 0.06, x, y, z))));
    // rod helper for bars and slings that move every frame
    function rod(m, a, b) { const d = new THREE.Vector3().subVectors(b, a); m.position.copy(a); m.scale.set(1, Math.max(d.length(), 1e-3), 1); m.quaternion.setFromUnitVectors(UPV, d.normalize()); }
    const mkRod = (parent, r, mat, seg = 10) => { const m = part(new THREE.CylinderGeometry(r, r, 1, seg).translate(0, 0.5, 0), mat, { edges: false }); parent.add(m); return m; };

    const YEL = toon('#f2c94c'), YEL2 = toon('#ddb02f'), GREY = toon('#b9c1cc'), DARK = toon('#5d6573'), CONC = toon('#c9c6bf'), MAT = toon('#9c7a52');
    const BAL = toon('#a7a39a'), WHITE = toon('#eef1f5'), GLASS = toon('#7fa6c9'), RED = toon('#d8432c'), STEEL = toon('#cfd6df'), TAIL = toon('#e8eaee');
    const P = (a, b) => smooth(a, b, state.phi[0]);

    // ================= ground: mats and foundation =================
    const mats = new THREE.Group(); root.add(mats);
    mats.add(part(mergeG(Array.from({ length: 15 }, (_, i) => box(1.2, 0.3, 26, -14.7 + i * 2.1, 0.15, 0))), MAT, { edges: 20 }));
    const fnd = new THREE.Group(); root.add(fnd); fnd.position.set(0, 0, FZ);
    fnd.add(part(new THREE.CylinderGeometry(4.6, 5.0, PED, 8).translate(0, PED / 2, 0), CONC, { edges: 20 }));
    fnd.add(part(mergeG(Array.from({ length: 16 }, (_, k) => { const a = k / 16 * Math.PI * 2; return cylY(0.09, PED, PED + 0.7, 8).translate(3.0 * Math.cos(a), 0, 3.0 * Math.sin(a)); })), DARK, { edges: false, outline: false }));

    // ================= undercarriage (does not slew) =================
    const under = new THREE.Group(); root.add(under);
    const tracks = new THREE.Group(); under.add(tracks);
    const TRK = { half: 8.7, r: 1.1, yc: 1.6, w: 2.0 };
    const shoeGeo = (z) => {
      const g = [], straight = 2 * TRK.half, arc = Math.PI * TRK.r, total = 2 * straight + 2 * arc, n = Math.round(total / 0.92);
      for (let i = 0; i < n; i++) {
        let s = i / n * total, x, y, ang;
        if (s < straight) { x = -TRK.half + s; y = TRK.yc - TRK.r; ang = 0; }
        else if ((s -= straight) < arc) { ang = s / TRK.r; x = TRK.half + TRK.r * Math.sin(ang); y = TRK.yc - TRK.r * Math.cos(ang); }
        else if ((s -= arc) < straight) { x = TRK.half - s; y = TRK.yc + TRK.r; ang = Math.PI; }
        else { s -= straight; ang = Math.PI + s / TRK.r; x = -TRK.half + TRK.r * Math.sin(ang); y = TRK.yc - TRK.r * Math.cos(ang); }
        const sh = box(0.84, 0.28, TRK.w, 0, -0.1, 0); sh.rotateZ(ang); sh.translate(x, y, z); g.push(sh);
        const grouser = box(0.12, 0.16, TRK.w, 0, -0.3, 0); grouser.rotateZ(ang); grouser.translate(x, y, z); g.push(grouser);
      }
      return mergeG(g);
    };
    for (const z of [-6.0, -3.7, 3.7, 6.0]) {                      // two tracks per side across the 14 m base (layout illustrative)
      tracks.add(part(shoeGeo(z), DARK, { edges: 25 }));
      tracks.add(part(box(2 * TRK.half, 1.5, TRK.w * 0.7, 0, TRK.yc, z), YEL2));                         // side frame
      tracks.add(part(mergeG([cylZ(TRK.r - 0.05, TRK.w * 0.8, TRK.half, TRK.yc, z, 28), cylZ(TRK.r - 0.05, TRK.w * 0.8, -TRK.half, TRK.yc, z, 28)]), GREY, { edges: 30 }));   // sprocket, idler
      tracks.add(part(mergeG(Array.from({ length: 8 }, (_, i) => cylZ(0.38, TRK.w * 0.86, -6.6 + i * 1.88, TRK.yc - 0.62, z, 14))), GREY, { edges: false }));             // track rollers
    }
    tracks.add(part(mergeG([box(1.4, 0.9, 2.4, -TRK.half - 0.4, TRK.yc + 0.3, -4.85), box(1.4, 0.9, 2.4, -TRK.half - 0.4, TRK.yc + 0.3, 4.85)]), GREY));    // travel drives
    const carbody = new THREE.Group(); under.add(carbody);
    carbody.add(part(box(9.0, 1.8, 7.8, 0, 2.6, 0), YEL2), part(mergeG([box(3.0, 1.2, 13.4, 4.2, 2.3, 0), box(3.0, 1.2, 13.4, -4.2, 2.3, 0)]), YEL2));   // carbody + crawler cross beams
    const central = new THREE.Group(); under.add(central);             // 150 t central ballast = 6 plates
    central.add(part(plates([0, 1, 2].flatMap((j) => [[7.2, 1.85 + j * PL.T, 0, 'z'], [-7.2, 1.85 + j * PL.T, 0, 'z']]).map(([x, y, z, a]) => [x, y, z, a])), BAL, { edges: 20 }));
    under.add(part(cylY(4.3, 3.5, 4.2, 56), DARK, { edges: 25 }));     // slewing ring

    // ================= slewing part =================
    const sl = new THREE.Group(); root.add(sl);
    const upper = new THREE.Group(); sl.add(upper);
    upper.add(part(box(19.5, 1.9, 9.2, -5.25, 5.15, 0), YEL));                         // turntable frame
    upper.add(part(mergeG([box(2.0, 2.4, 1.4, 3.6, 6.8, BGAP), box(2.0, 2.4, 1.4, 3.6, 6.8, -BGAP)]), YEL2));      // boom foot brackets
    // two V8 power packs, 500 kW each, with radiator grilles
    for (const z of [3.0, -3.0]) {
      upper.add(part(box(5.6, 3.0, 2.8, -9.0, 7.6, z), YEL));
      upper.add(part(mergeG(Array.from({ length: 7 }, (_, i) => box(0.06, 2.2, 0.1, -11.4 + i * 0.35, 7.6, z + Math.sign(z) * 1.42))), DARK, { edges: false, outline: false }));
      upper.add(part(cylY(0.22, 9.1, 10.4, 12).translate(-7.0, 0, z), DARK, { edges: false }));   // exhaust
    }
    // cab with glazing
    upper.add(part(box(2.8, 2.6, 2.3, 2.0, 7.4, 5.75), WHITE), part(mergeG([box(0.06, 1.3, 1.9, 3.42, 7.8, 5.75), box(2.2, 1.3, 0.06, 2.1, 7.8, 6.92)]), GLASS, { edges: false }));
    // hoist and luffing winches (drums across the frame)
    for (const [x, z] of [[-0.6, 2.0], [-0.6, -2.0], [-3.4, 2.0], [-3.4, -2.0]]) upper.add(part(cylZ(0.95, 3.0, x, 7.05, z, 28), DARK, { edges: 30 }), part(mergeG([cylZ(1.25, 0.12, x, 7.05, z + 1.55, 28), cylZ(1.25, 0.12, x, 7.05, z - 1.55, 28)]), GREY, { edges: false }));
    // walkways + handrails
    upper.add(part(mergeG([box(17, 0.08, 0.9, -5.5, 6.15, 5.05), box(17, 0.08, 0.9, -5.5, 6.15, -5.05), box(17, 0.06, 0.06, -5.5, 7.2, 5.45), box(17, 0.06, 0.06, -5.5, 7.2, -5.45)]), GREY, { edges: false }));
    const stacks = new THREE.Group(); upper.add(stacks);               // superstructure ballast: 16 plates = 400 t (P-boom charts)
    upper.add(part(box(5.4, 0.6, 7.0, -12.6, 5.9, 0), YEL2));          // ballast carrier
    stacks.add(part(plates([...Array(8).keys()].flatMap((j) => [[-11.4, 6.56 + j * PL.T, 0, 'z'], [-13.8, 6.56 + j * PL.T, 0, 'z']])), BAL, { edges: 20 }));
    // back mast (A-frame) holding the derrick
    const BM = V3(-9.0, 19.5, 0);
    upper.add(part(mergeG([beam(V3(-5.5, 6.1, 3.6), BM.clone().setZ(1.0), 0.6), beam(V3(-5.5, 6.1, -3.6), BM.clone().setZ(-1.0), 0.6), beam(V3(-1.5, 6.1, 3.6), BM.clone().setZ(1.0), 0.45), beam(V3(-1.5, 6.1, -3.6), BM.clone().setZ(-1.0), 0.45), box(1.0, 1.0, 3.0, BM.x, BM.y, 0)]), YEL2, { edges: false }));
    upper.add(part(mergeG(Array.from({ length: 5 }, (_, k) => cylZ(0.55, 0.22, BM.x - 0.3, BM.y + 0.6, -1.0 + k * 0.5, 20))), DARK, { edges: false }));   // back-mast sheaves

    // derrick boom 54 m
    const derrick = new THREE.Group(); upper.add(derrick);
    derrick.position.set(DFOOT[0], DFOOT[1], 0); derrick.rotation.z = DANG * D2R;
    derrick.add(part(lattice(DER, 3.0, 6.2, 0, { panel: 4.5, endIn: 5, endTo: 0.4, endOut: 5 }), YEL, { edges: false }));
    derrick.add(part(box(2.0, 2.0, 7.4, DER + 0.6, 0, 0), YEL2), part(mergeG(Array.from({ length: 5 }, (_, k) => cylZ(0.7, 0.24, DER + 1.4, -0.5, -1.0 + k * 0.5, 20))), DARK, { edges: false }));
    const DHW = (dx = 0, dy = 0) => V3(DH[0] + dx, DH[1] + dy, 0);
    // derrick ballast tray, 60 plates = 1,500 t at R 30 m
    const tray = new THREE.Group(); upper.add(tray);
    tray.add(part(box(15.2, 0.9, 12.8, 0, 0.45, 0), YEL2));
    const trayBlocks = new THREE.Group(); tray.add(trayBlocks);
    const tp = []; for (let i = 0; i < 6; i++) for (const z of [-3.1, 3.1]) for (let j = 0; j < 5; j++) tp.push([-6.0 + i * 2.4, 0.9 + PL.T / 2 + j * PL.T, z, 'z']);
    trayBlocks.add(part(plates(tp), BAL, { edges: 20 }));
    tray.add(part(mergeG([box(2.0, 1.0, 9.0, 0, 5.1, 0), box(1.2, 1.4, 1.2, 0, 6.2, 0)]), YEL2));                         // lifting beam + equaliser
    tray.position.set(DH[0], 0, 0);
    // ballast guide: telescopic beams between turntable and tray (sets the radius steplessly)
    const guides = [3.6, -3.6].map((z) => ({ z, outer: mkRod(upper, 0.45, YEL2, 4), inner: mkRod(upper, 0.3, GREY, 4) }));

    // PowerBoom: two lattice legs, cross-braced, joint head
    const boom = new THREE.Group(); upper.add(boom);
    boom.position.set(FOOT[0], FOOT[1], 0);
    for (const z of [BGAP, -BGAP]) boom.add(part(lattice(BOOM, BW, BW, z, { panel: 4.5, endIn: 7, endTo: 0.4, endOut: 4, chord: 0.38 }), YEL, { edges: false }));
    const brace = []; for (let x = 10; x < BOOM - 6; x += 9) { brace.push(beam(V3(x, BW / 2, BGAP - BW / 2), V3(x + 4.5, BW / 2, -BGAP + BW / 2), 0.28, true), beam(V3(x, BW / 2, -BGAP + BW / 2), V3(x + 4.5, BW / 2, BGAP - BW / 2), 0.28, true), beam(V3(x, -BW / 2, BGAP - BW / 2), V3(x, -BW / 2, -BGAP + BW / 2), 0.28, true)); }
    boom.add(part(mergeG(brace), YEL2, { edges: false }));
    boom.add(part(box(3.0, 2.4, 2 * BGAP + 1.8, BOOM + 0.8, 0, 0), YEL2));                // boom head
    for (const zc of [BGAP, -BGAP]) boom.add(part(mergeG(Array.from({ length: 6 }, (_, k) => cylZ(1.15, 0.22, BOOM + 2.4, -0.5, zc - 1.2 + k * 0.48, 28))), DARK, { edges: false }));   // head sheaves
    // twin hook block, 111 t, 2 x 15 sheaves
    const hook = new THREE.Group(); sl.add(hook);
    for (const z of [1.8, -1.8]) {
      hook.add(part(box(2.4, 3.0, 2.2, 0, 1.5, z), RED));
      hook.add(part(mergeG(Array.from({ length: 5 }, (_, k) => cylZ(1.05, 0.16, 0, 2.6, z - 0.8 + k * 0.4, 24))), DARK, { edges: false }));
      hook.add(part(new THREE.TorusGeometry(0.75, 0.3, 10, 24, Math.PI * 1.45).rotateZ(Math.PI * 0.78).translate(0, -0.55, z), DARK, { edges: false }));
    }
    hook.add(part(box(1.0, 0.8, 5.8, 0, 0.6, 0), RED));                                // yoke
    const spreader = new THREE.Group(); sl.add(spreader);
    spreader.add(part(box(1.1, 1.3, 10.4, 0, 0, 0), WHITE), part(mergeG([box(0.7, 0.9, 0.5, 0, 0.9, 1.8), box(0.7, 0.9, 0.5, 0, 0.9, -1.8)]), WHITE));
    const slingMat = toon('#39404c');
    const slings = Array.from({ length: 4 }, () => mkRod(sl, 0.16, slingMat, 8));
    const pendants = [3.0, -3.0].map(() => mkRod(upper, 0.22, GREY, 8));          // derrick head to boom head
    const trayBars = [2.6, -2.6].map(() => mkRod(upper, 0.2, GREY, 8));           // derrick head to tray

    // ================= the reactor =================
    const load = new THREE.Group(); sl.add(load);
    const vessel = new THREE.Group(); load.add(vessel);               // local +y = axis, base of skirt at y = 0
    vessel.add(part(lathe([[0.01, 3.0], [1.6, 3.15], [2.6, 3.7], [3.1, 4.6], [RV, 5.6], [RV, 40.4], [3.1, 41.5], [2.6, 42.4], [1.6, 43.0], [0.9, 43.2], [0.9, LV], [0.01, LV]]), STEEL, { edges: 40 }));
    vessel.add(part(lathe([[RV - 0.06, 0], [RV + 0.02, 0], [RV + 0.02, 5.6], [RV - 0.06, 5.6], [RV - 0.06, 0]]), DARK, { edges: 40 }));     // skirt
    vessel.add(part(lathe([[RV - 0.3, 0], [RV + 0.55, 0], [RV + 0.55, 0.45], [RV - 0.3, 0.45], [RV - 0.3, 0]]), DARK, { edges: 40 }));    // base ring
    vessel.add(part(box(0.3, 1.8, 1.4, -RV, 2.0, 0), DARK, { edges: 30 }));                                                     // skirt access opening
    for (const z of [1, -1]) vessel.add(part(mergeG([new THREE.CylinderGeometry(0.55, 0.55, 1.3, 20).rotateX(Math.PI / 2).translate(0, TN, z * (RV + 0.6)), new THREE.CylinderGeometry(0.85, 0.85, 0.15, 20).rotateX(Math.PI / 2).translate(0, TN, z * (RV + 1.25))]), DARK, { edges: 30 }));   // top trunnions
    vessel.add(part(box(2.0, 0.8, 1.6, 0, -0.2, 0).translate(RV + 0.6, 0.4, 0), DARK, { edges: 30 }));                           // tail lug
    for (const y of [12, 22, 32, 41.8]) {                                                                                       // platforms with handrails
      const ang = 1.6;
      const plat = new THREE.RingGeometry(RV + 0.05, RV + 1.3, 24, 1, -ang / 2 + Math.PI, ang).rotateX(-Math.PI / 2).translate(0, y, 0);
      vessel.add(part(plat, toon('#9aa3b0', { side: THREE.DoubleSide }), { edges: 30 }));
      const rail = []; for (let k = 0; k <= 8; k++) { const a = Math.PI - ang / 2 + ang * k / 8; rail.push(beam(V3((RV + 1.25) * Math.cos(a), y, -(RV + 1.25) * Math.sin(a)), V3((RV + 1.25) * Math.cos(a), y + 1.1, -(RV + 1.25) * Math.sin(a)), 0.06)); }
      vessel.add(part(mergeG(rail), DARK, { edges: false, outline: false }));
    }
    vessel.add(part(mergeG([beam(V3(-RV - 0.5, 6, 0.3), V3(-RV - 0.5, 41.8, 0.3), 0.08), beam(V3(-RV - 0.5, 6, -0.3), V3(-RV - 0.5, 41.8, -0.3), 0.08)]), DARK, { edges: false, outline: false }));   // ladder
    for (const [y, a] of [[30, 0], [16, 2.2], [8, 3.6]]) vessel.add(part(mergeG([new THREE.CylinderGeometry(0.45, 0.45, 1.4, 18).rotateZ(Math.PI / 2).translate(RV + 0.6, y, 0), new THREE.CylinderGeometry(0.8, 0.8, 0.18, 18).rotateZ(Math.PI / 2).translate(RV + 1.3, y, 0)]).rotateY(a), STEEL, { edges: 30 }));   // nozzles
    vessel.add(part(mergeG([cylY(0.55, LV, LV + 0.9, 18), cylY(0.9, LV + 0.9, LV + 1.1, 18)]), STEEL, { edges: 30 }));                                  // top nozzle
    vessel.add(part(mergeG([beam(V3(0.6, 43.2, 0), V3(0.6, 46.6, 0), 0.22), beam(V3(0.6, 46.6, 0), V3(2.6, 46.6, 0), 0.22)]), toon('#e5482f'), { edges: false }));   // davit

    // ================= transporter and tailing crane (ground frame) =================
    const spmt = new THREE.Group(); root.add(spmt);
    spmt.add(part(box(26, 0.8, 6.4, 0, 1.3, 0), toon('#e5e8ee')));
    spmt.add(part(mergeG(Array.from({ length: 12 }, (_, i) => [-2.2, 2.2].map((z) => new THREE.CylinderGeometry(0.45, 0.45, 0.9, 14).rotateX(Math.PI / 2).translate(-12 + i * 2.2, 0.45, z))).flat()), DARK, { edges: false }));
    spmt.add(part(mergeG([box(1.4, 1.6, 5.6, -10.5, 2.5, 0), box(1.4, 1.6, 5.6, 10.5, 2.5, 0)]), MAT, { edges: 20 }));   // saddles
    spmt.add(part(box(1.6, 1.4, 2.6, 13.6, 1.9, 0), toon('#e5e8ee')));                // power pack
    const SPMT_X = R + TN - 22.5;

    const tc = new THREE.Group(); root.add(tc);                     // generic tailing crawler crane (illustrative)
    for (const z of [-2.6, 2.6]) tc.add(part(box(8.4, 1.3, 1.2, 0, 0.75, z), DARK), part(box(7.6, 0.6, 0.6, 0, 1.2, z * 0.8), GREY));
    tc.add(part(box(3.4, 0.9, 4.2, 0, 1.6, 0), GREY));
    tc.add(part(box(6.2, 2.0, 4.0, 1.4, 3.1, 0), TAIL), part(box(2.0, 2.0, 1.3, -1.0, 4.4, 2.2), WHITE), part(box(2.4, 2.4, 4.0, 4.8, 4.4, 0), BAL, { edges: 20 }));
    const TCP = V3(-2.0, 4.0, 0), TCT = V3(-11.5, 24, 0);
    const tcb = new THREE.Group(); tc.add(tcb); tcb.position.copy(TCP);
    const tcLen = TCT.distanceTo(TCP); tcb.rotation.z = Math.atan2(TCT.y - TCP.y, TCT.x - TCP.x);
    tcb.add(part(lattice(tcLen, 1.4, 1.6, 0, { panel: 2.2, endIn: 2.5, endTo: 0.5, endOut: 1.2, chord: 0.18, lace: 0.08 }), TAIL, { edges: false }));
    tcb.add(part(box(1.2, 1.2, 1.4, tcLen + 0.3, 0, 0), TAIL));
    const tHook = part(box(1.0, 1.4, 1.2, 0, 0, 0), RED); root.add(tHook);

    // ================= ropes, working radius =================
    const MAXSEG = 120;
    const ropeMat = new THREE.LineBasicMaterial({ color: 0x20252e, transparent: true, opacity: 0.9 });
    const mkLines = (parent) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(MAXSEG * 6), 3)); const l = new THREE.LineSegments(g, ropeMat); l.frustumCulled = false; parent.add(l); return l; };
    const ropesSl = mkLines(sl), ropesRoot = mkLines(root);
    function writeLines(l, segs) {
      const a = l.geometry.attributes.position; let k = 0;
      for (const [p, q] of segs) { if (k >= MAXSEG) break; a.setXYZ(2 * k, p.x, p.y, p.z); a.setXYZ(2 * k + 1, q.x, q.y, q.z); k++; }
      l.geometry.setDrawRange(0, 2 * k); a.needsUpdate = true;
    }
    const radius = new THREE.Group(); sl.add(radius);
    const rLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V3(0, 0.45, 0), V3(R, 0.45, 0)]), new THREE.LineDashedMaterial({ color: 0xe5482f, dashSize: 1.2, gapSize: 0.8 }));
    rLine.computeLineDistances(); radius.add(rLine);
    const arcPts = []; for (let k = 0; k <= 64; k++) { const a = k / 64 * Math.PI / 2; arcPts.push(V3(R * Math.cos(a), 0.4, R * Math.sin(a))); }
    const arc = new THREE.Line(new THREE.BufferGeometry().setFromPoints(arcPts), new THREE.LineDashedMaterial({ color: 0x2f7de1, dashSize: 1.2, gapSize: 0.8 }));
    arc.computeLineDistances(); root.add(arc);

    // ================= shaded (realistic) mode: lit paint and steel, cast shadows =================
    const sun = scene.children.find((o) => o.isDirectionalLight);
    const hemi = scene.children.find((o) => o.isHemisphereLight);
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    sun.shadow.mapSize.set(4096, 4096);
    Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 0.5, far: 80 });
    sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
    sun.target.position.set(1.0, 0, 0.5); scene.add(sun.target);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.22 }));
    ground.receiveShadow = true; ground.position.y = 0.001; scene.add(ground);
    const site = new THREE.Mesh(new THREE.CircleGeometry(11, 64).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xd9d3c7, roughness: 1, transparent: true, opacity: 0.55 }));
    site.position.set(1.8, -0.002, 0.6); site.receiveShadow = true; scene.add(site);
    const swap = []; const cache = new Map();
    const metalOf = (hex) => (['#cfd6df', '#b9c1cc', '#5d6573', '#39404c'].includes(hex) ? 0.55 : hex === '#a7a39a' || hex === '#c9c6bf' || hex === '#9c7a52' ? 0 : 0.15);
    root.traverse((o) => {
      if (!o.isMesh) return;
      if (o.material === outlineMat) { swap.push({ o, kind: 'outline' }); return; }
      if (!o.material.isMeshToonMaterial) return;
      let std = cache.get(o.material);
      if (!std) {
        const t = o.material, hex = '#' + t.color.getHexString();
        std = new THREE.MeshStandardMaterial({ color: t.color, roughness: metalOf(hex) > 0.3 ? 0.42 : 0.68, metalness: metalOf(hex), transparent: t.transparent, opacity: t.opacity, side: t.side, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
        cache.set(o.material, std);
      }
      o.castShadow = true; o.receiveShadow = true;
      swap.push({ o, kind: 'mat', toon: o.material, std });
    });
    root.traverse((o) => { if (o.isLineSegments && o.material === lineMat) swap.push({ o, kind: 'edge' }); });
    function setReal(on) {
      for (const s of swap) {
        if (s.kind === 'mat') s.o.material = on ? s.std : s.toon;
        else if (s.kind === 'outline') s.o.visible = !on;
      }
      lineMat.opacity = on ? 0.18 : 0.85;                            // keep faint panel and plate lines when shaded
      sun.castShadow = on; ground.visible = on; site.visible = false;
      sun.intensity = on ? 2.6 : 2.2; hemi.intensity = on ? 1.1 : 1.5;
      sun.position.set(on ? 9 : 4, on ? 16 : 8, on ? 8 : 6);
    }

    // ---------- pose ----------
    const tmp = V3(0, 0, 0);
    const show = { ropes: true, radius: true, real: true };
    function pose() {
      const phi = state.phi[0];
      tracks.position.y = (1 - P(0, 10)) * 8;
      carbody.position.y = (1 - P(4, 14)) * 8; central.visible = phi >= 18; central.position.y = (1 - P(18, 26)) * 6;
      upper.position.y = (1 - P(12, 22)) * 10; upper.visible = phi >= 12;
      stacks.visible = phi >= 28; stacks.position.y = (1 - P(28, 36)) * 8;
      derrick.visible = phi >= 26; tray.visible = phi >= 30; trayBlocks.visible = phi >= 34; trayBlocks.position.y = (1 - P(34, 44)) * 8;
      boom.visible = phi >= 38;
      const b = boomAng(phi) * D2R;
      boom.rotation.z = b;
      const bp = (x, y, z = 0) => V3(FOOT[0] + x * Math.cos(b) - y * Math.sin(b), FOOT[1] + x * Math.sin(b) + y * Math.cos(b), z);
      const tip = bp(BOOM + 2.4, -0.5);
      sl.rotation.y = slew(phi) * D2R;
      const lift = P(104, 116) * (1 - P(322, 338));
      tray.position.y = 0.02 + lift * 0.9;
      // ballast guide
      for (const g of guides) {
        const a = V3(-14.8, 5.0, g.z), e = V3(DH[0] + 7.7, tray.position.y + 0.9, g.z), mid = a.clone().lerp(e, 0.55);
        rod(g.outer, a, mid); rod(g.inner, mid.clone().lerp(a, 0.1), e);
        g.outer.visible = g.inner.visible = tray.visible;
      }
      // bars: derrick head to boom head, derrick head to tray
      pendants.forEach((m, k) => { rod(m, DHW(1.0, -0.4).setZ(k ? -3.0 : 3.0), bp(BOOM + 0.6, 1.2, k ? -3.0 : 3.0)); m.visible = boom.visible; });
      trayBars.forEach((m, k) => { rod(m, DHW(0.9, -1.0).setZ(k ? -2.6 : 2.6), V3(DH[0], tray.position.y + 5.6, k ? -2.6 : 2.6)); m.visible = tray.visible; });
      // reactor
      const a = alpha(phi) * D2R, yT = trunY(phi);
      load.visible = phi >= 70;
      const arrive = (1 - P(70, 88)) * 70;
      const T = V3(R + arrive, yT, 0);
      vessel.rotation.z = Math.PI / 2 - a;
      const axis = V3(-Math.cos(a), Math.sin(a), 0);
      const base = T.clone().addScaledVector(axis, -TN);
      vessel.position.copy(base);
      // main hook
      const rigged = phi >= 88 && phi < 330;
      const rigH = 15;
      let hookY;
      if (phi < 70) hookY = Math.max(tip.y - 12, 2.6);
      else if (phi < 88) hookY = (tip.y - 16) + (yT + rigH - tip.y + 16) * P(80, 88);
      else if (phi < 330) hookY = yT + rigH;
      else hookY = (PED + TN + rigH) + 8 * P(330, 350);
      hookY = Math.min(hookY, tip.y - 6);
      const hx = phi < 70 ? tip.x : R + (tip.x - R) * (1 - P(70, 80));
      hook.position.set(hx, hookY, 0); hook.visible = phi >= 44;
      const sy = yT + 9.5;
      spreader.visible = rigged; spreader.position.set(R, sy, 0);
      if (rigged) {
        rod(slings[0], V3(R, hookY - 0.9, 1.8), V3(R, sy + 1.3, 1.8)); rod(slings[1], V3(R, hookY - 0.9, -1.8), V3(R, sy + 1.3, -1.8));
        rod(slings[2], V3(R, sy - 0.6, 5.0), V3(T.x, T.y, RV + 1.0)); rod(slings[3], V3(R, sy - 0.6, -5.0), V3(T.x, T.y, -RV - 1.0));
      }
      slings.forEach((m) => { m.visible = rigged && show.ropes; });
      // transporter
      spmt.visible = phi >= 70 && phi < 132;
      spmt.position.set(SPMT_X + arrive + 80 * P(120, 130), 0, 0);
      // tailing crane
      const lugAt = (ar, bs) => bs.clone().add(V3(Math.sin(ar) * (RV + 0.6), Math.cos(ar) * (RV + 0.6), 0)).addScaledVector(V3(-Math.cos(ar), Math.sin(ar), 0), 0.4);
      const lug = lugAt(a, base);
      const tailOn = phi >= 88 && phi < 200;
      const tailHook = V3(lug.x + 2.5, lug.y + 5.5, 0);
      const aH = ALPHA_TAIL * D2R, lugH = lugAt(aH, V3(R + TN * Math.cos(aH), YB, 0));
      const ref = phi < 196 ? tailHook : V3(lugH.x + 2.5, lugH.y + 5.5, 0);
      const backOff = 25 * P(206, 240);
      tc.visible = phi >= 76 && phi < 248;
      const lug0 = lugAt(0, V3(R + TN, Y0, 0));
      const tcX = (phi < 88 ? lug0.x + 2.5 + 40 * (1 - P(76, 88)) : ref.x) - TCT.x + backOff;
      tc.position.set(tcX, 0, 0);
      const tTip = V3(tcX + TCT.x - 0.3, TCT.y - 0.2, 0);
      const tHy = phi < 88 ? 12 : phi < 200 ? ref.y + 3.0 * P(196, 204) : ref.y + 3 + 6 * P(200, 215);
      tHook.position.set(tTip.x, tHy, 0); tHook.visible = tc.visible;

      // ropes in the slewing frame
      const segs = [];
      if (show.ropes) {
        if (derrick.visible) for (let k = 0; k < 6; k++) { const z = -1.0 + k * 0.4; segs.push([V3(BM.x - 0.3, BM.y + 0.6, z), DHW(1.4 * Math.cos(DANG * D2R) + 0.4, 1.4 * Math.sin(DANG * D2R) - 0.4).setZ(z)]); }   // derrick luffing reeving
        if (hook.visible) for (const zc of [1, -1]) for (let k = 0; k < 6; k++) {                                           // hoist falls, 52 mm rope
          const zt = zc * BGAP - 1.2 + k * 0.48, zh = zc * 1.8 - 0.8 + k * 0.32, dx = k % 2 ? 1.0 : -1.0;
          segs.push([V3(tip.x + dx * 1.0, tip.y, zt), V3(hx + dx * 0.95, hookY + 2.6, zh)]);
        }
      }
      writeLines(ropesSl, segs);
      const segs2 = [];
      if (show.ropes && tc.visible) {
        for (const dz of [-0.3, 0.3]) segs2.push([V3(tTip.x, tTip.y, dz), V3(tTip.x, tHy + 0.7, dz)]);
        segs2.push([V3(tcX + 2.0, 7.0, 0.5), V3(tTip.x + 0.6, tTip.y + 0.6, 0.5)], [V3(tcX + 2.0, 7.0, -0.5), V3(tTip.x + 0.6, tTip.y + 0.6, -0.5)]);
        if (tailOn && phi < 198) segs2.push([V3(tTip.x, tHy - 0.7, 0), lug]);
      }
      writeLines(ropesRoot, segs2);
      radius.visible = show.radius && phi >= 70; arc.visible = show.radius && phi >= 200 && phi < 300;
    }

    const hide = (v) => { camera.getWorldDirection(tmp); return v.copy(camera.position).addScaledVector(tmp, -1); };
    const during = (a, b2, f) => (v) => { const p = state.phi[0]; return p >= a && p < b2 ? f(v) : hide(v); };
    const W_ = (o, x, y, z) => o.localToWorld(V3(x, y, z));
    const into = (v, w) => v.copy(w);
    return {
      root, pose,
      setLayer(key, on) { show[key] = on; if (key === 'real') setReal(on); },
      callouts: [
        { n: 1, name: 'Crawlers (19.8 × 14 m base)', at: during(4, 360, (v) => into(v, W_(under, 9.6, 1.6, 7.0))) },
        { n: 2, name: 'Central ballast 150 t (6 × 25 t)', at: during(20, 360, (v) => into(v, W_(central, 7.2, 3.9, 2.7))) },
        { n: 3, name: 'Turntable, 2 × 500 kW power packs', at: during(14, 360, (v) => into(v, W_(upper, -9.0, 9.1, 4.4))) },
        { n: 4, name: 'Superstructure ballast 400 t', at: during(30, 360, (v) => into(v, W_(stacks, -12.6, 11.5, 3.0))) },
        { n: 5, name: 'Derrick boom 54 m', at: during(28, 360, (v) => into(v, W_(derrick, DER * 0.55, 1.5, 3.1))) },
        { n: 6, name: 'Derrick ballast 1,500 t at R 30 m', at: during(34, 360, (v) => into(v, W_(tray, 7.6, 4.5, 6.4))) },
        { n: 7, name: 'Back mast + derrick luffing ropes', at: during(26, 360, (v) => into(v, W_(upper, BM.x, BM.y, 1.0))) },
        { n: 8, name: `PowerBoom (twin legs), ${BOOM} m`, at: during(46, 360, (v) => into(v, W_(boom, BOOM * 0.5, BW / 2, BGAP + BW / 2))) },
        { n: 9, name: 'Twin hook block 111 t', at: during(60, 360, (v) => into(v, W_(hook, 0, 1.5, 2.9))) },
        { n: 10, name: '1,500 t reactor', at: during(72, 360, (v) => into(v, W_(vessel, RV, 26, 0))) },
        { n: 11, name: 'Spreader + top trunnions', at: during(90, 330, (v) => into(v, W_(vessel, 0, TN, RV + 1.3))) },
        { n: 12, name: 'Tailing crane (illustrative)', at: during(80, 240, (v) => into(v, W_(tcb, tcLen * 0.5, 0.7, 0.8))) },
        { n: 13, name: 'Transporter (SPMT)', at: during(72, 128, (v) => into(v, W_(spmt, 12, 1.7, 3.2))) },
        { n: 14, name: 'Foundation + anchor bolts', at: during(200, 360, (v) => into(v, W_(fnd, 4.6, PED, 2.0))) },
        { n: 15, name: 'Crane mats', at: during(0, 60, (v) => into(v, W_(mats, 14.7, 0.3, 11))) },
        { n: 16, name: 'Ballast guide', at: during(34, 360, (v) => into(v, W_(upper, -18.5, 3.6, 3.6))) },
      ],
      readouts: [
        { label: 'Now', value: ({ phi }) => S[stepOf(phi)].n },
        { label: 'Radius', value: ({ phi }) => (phi < 70 ? `boom at ${Math.round(boomAng(phi))}°` : `${R.toFixed(1)} m · boom ${BOOM} m at ${BETA}°`) },
        { label: 'Hook loads', value: ({ phi }) => { const m = Math.round(mainLoad(phi)), t = Math.round(tailLoad(phi)); return phi < 100 ? 'unloaded' : t > 0 ? `main ${m} t · tail ${t} t` : { text: `main ${m} t`, cls: m > 0 ? 'on' : '' }; } },
        { label: 'Load moment', value: ({ phi }) => { const m = moment(phi); return m < 1 ? '0 tm' : { text: `${Math.round(m / 100) * 100} tm · ${Math.round(m / 650)} % of 65,000`, cls: m > 30000 ? 'hot' : 'on' }; } },
        { label: 'Slew', value: ({ phi }) => `${Math.round(-slew(phi))}°` },
      ],
    };
  },
};
