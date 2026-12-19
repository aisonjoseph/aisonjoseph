/* =========================================================================
   Mechanism: a Demag CC2800 crawler crane in SSL superlift set-up replacing
   the head (dome) of the first-stage regenerator of an R2R (Technip S&W) resid FCC, with its 8 cyclones (4 primary,
   4 secondary) and plenum hanging below it. The reactor/stripper, riser,
   steel structure and main fractionator stand beside it.
   Crane data: Mammoet CC 2800-1 load-chart datasheet (600 t at 6 m, main boom
   24-102 m, SSL boom 36-138 m, superlift ballast 0 / 150 / 300 t, main ballast
   up to 180 t plus 60 t central ballast, crawler base 10.3 x 8.4 m).
   Barnhart CC 2800 load chart: superlift mast 30 m (98.4 ft), superlift
   radius 15 m (49.2 ft), central ballast 60 t (132,000 lb).
   Head replacement practice: Digital Refining, "Regenerator head replacement
   project" (17 m head, about 700 t lift, 40 cyclones, head changed from 2:1
   ellipsoidal to hemispherical, made as 8 petals + a dollar plate).
   Illustrative (not from a load chart or a real unit): 72 m boom at 26 m
   radius, head size and weights, plant layout, stands, rigging.
   Not a manufacturer page: no branding.
   Model units are metres inside root, which is scaled to 1 scene unit = 10 m.
   ========================================================================= */
import { HUES, smooth } from '../kit.js';

const D2R = Math.PI / 180;
// ---------- crane ----------
const R = 26;                                          // working radius (illustrative)
const FOOT = [1.4, 3.6];                               // boom foot pin
const BOOM = 90;                                       // main boom, SSL range 36-138 m (Mammoet); 90 m illustrative
const BETA = Math.acos((R - FOOT[0]) / (BOOM + 1.6)) / D2R;   // ~74 deg so the hook hangs at R
const MFOOT = [-0.6, 4.6], MAST = 30, TRAY_R = 15;     // superlift mast 30 m, superlift radius 15 m (Barnhart)
const MANG = Math.acos((-TRAY_R + 0.5 - MFOOT[0]) / MAST) / D2R;
const MH = [MFOOT[0] + MAST * Math.cos(MANG * D2R), MFOOT[1] + MAST * Math.sin(MANG * D2R)];   // mast head
const AF = [-5.0, 11.0];                               // A-frame apex
// ---------- plant ----------
const SEAM = 36;                                       // head-to-shell seam elevation (illustrative)
const RS = 5;                                          // regenerator upper shell / head radius (10 m head, illustrative)
const LIFT = 20;                                       // lift height so the 18.5 m diplegs clear the shell
const STAND = 20;                                      // laydown stand top (diplegs hang inside it)
const DLP = 17, DLS = 18.5;                            // dipleg ends below the seam: primary, secondary (illustrative)
const HK = 14.8;                                       // hook height above the seam when rigged
const RX = [39, -13], R2 = [40, 0], MC = [46, -30];    // reactor/stripper, second-stage regenerator, main column
const RIS = [39, -13];                                 // internal riser: up the stripper axis into the reactor (S&W)
const RL = 4.4;                                        // first-stage regenerator lower (dense bed) radius
const CR = 3.0;                                        // cyclone ring radius in the head
// ---------- loads (illustrative) ----------
const OLDW = 295, NEWW = 280;                          // old head carries some coke and catalyst; new head clean
const HB = 14, RIG = 16;                               // hook block; spreader frame + slings
const C = { setup: HUES.grey, rig: HUES.ochre, out: HUES.red, in: HUES.blue, close: '#3c4a5c' };

const S = [
  { n: 'Mats and crawlers', a: 0, b: 10 },
  { n: 'Superstructure, counterweight, central ballast', a: 10, b: 22 },
  { n: 'Superlift mast + ballast tray', a: 22, b: 34 },
  { n: 'Raise the 90 m main boom (laid out at 45°)', a: 34, b: 48 },
  { n: 'Slew over the regenerator, rig the old head', a: 48, b: 62 },
  { n: 'Cut the head free at the seam', a: 62, b: 74 },
  { n: 'Take the weight, tray lifts', a: 74, b: 84 },
  { n: 'Lift until the cyclones clear the shell', a: 84, b: 110 },
  { n: 'Slew 90° to the laydown stand', a: 110, b: 148 },
  { n: 'Set the old head on its stand', a: 148, b: 168 },
  { n: 'Unhook, slew 180° to the new head', a: 168, b: 228 },
  { n: 'Rig and lift the new head', a: 228, b: 250 },
  { n: 'Slew 90° back over the regenerator', a: 250, b: 288 },
  { n: 'Lower: cyclones enter the shell', a: 288, b: 316 },
  { n: 'Fit up and weld the seam', a: 316, b: 334 },
  { n: 'Unhook, regenerator closed', a: 334, b: 360 },
];
const PH = [0, 48, 84, 168, 288];
const stepOf = (phi) => { let k = 0; for (let j = 0; j < S.length; j++) if (phi >= S[j].a) k = j; return k; };
const P = (phi, a, b) => smooth(a, b, phi);

// ---------- the lift as functions of the procedure angle ----------
const boomAng = (phi) => 4 + (BETA - 4) * P(phi, 34, 48);
function slew(phi) {
  if (phi < 56) return -45 + 45 * P(phi, 48, 54);   // boom laid out and raised at 45 deg, clear of the plant
  if (phi < 110) return 0;
  if (phi < 178) return -90 * P(phi, 110, 148);
  if (phi < 250) return -90 + 180 * P(phi, 178, 226);
  return 90 - 90 * P(phi, 250, 288);
}
function oldY(phi) {
  if (phi < 84) return SEAM;
  if (phi < 148) return SEAM + LIFT * P(phi, 84, 108);
  return SEAM + LIFT + (STAND - SEAM - LIFT) * P(phi, 148, 166);
}
function newY(phi) {
  if (phi < 236) return STAND;
  if (phi < 288) return STAND + (SEAM + LIFT - STAND) * P(phi, 236, 250);
  return SEAM + LIFT - LIFT * P(phi, 288, 314);
}
function mainLoad(phi) {
  if (phi < 74) return 0;
  if (phi < 164) return OLDW * P(phi, 74, 84);
  if (phi < 236) return OLDW * (1 - P(phi, 164, 168));
  if (phi < 314) return NEWW * P(phi, 236, 242);
  return NEWW * (1 - P(phi, 314, 318));
}
const rigged = (phi) => (phi >= 58 && phi < 176) || (phi >= 232 && phi < 340);
const gross = (phi) => (phi < 40 ? 0 : HB + (rigged(phi) ? RIG : 0) + mainLoad(phi));
const seamNow = (phi) => (phi < 170 ? oldY(phi) : newY(phi));

export default {
  id: 'cc2800',
  meta: {
    pageTitle: 'Demag CC2800: Replacing an FCC Regenerator Head',
    fig: 'Fig. 18',
    caption: 'Heavy lift · CC2800 superlift · R2R first-stage regenerator head with 8 cyclones changed out',
    title: 'Changing an FCC <em>regenerator head</em> with a CC2800',
    lede: 'A crawler crane in superlift set-up changes the first-stage regenerator head of an R2R resid cracker (Technip Energies / Stone & Webster two-stage regeneration design). The head comes out with its plenum and four pairs of primary and secondary cyclones whose long diplegs reach down into the bed, goes onto a tall stand, and the new head is lifted in, lowered and welded. Beside it stand the elevated second-stage regenerator with its external cyclones, the air lift line between the two stages, the reactor/stripper with its internal riser running up through the stripper, the steel structure and the main fractionator, all placed outside the path the load swings through. R2R process from Technip Energies\' FCC flysheet (two-stage regeneration, packed stripper, cold-wall design) and Gauthier et al., Oil & Gas Sci. Tech. 55(2) 2000 (first regenerator burns 40-70 % of the coke, catalyst air-lifted to an elevated second regenerator). Crane figures from Mammoet\'s CC 2800-1 load chart (600 t, 36 to 138 m SSL boom, 300 t superlift ballast, 180 t + 60 t ballast, 10.3 × 8.4 m crawler base) and Barnhart\'s CC 2800 chart (30 m superlift mast, 15 m superlift radius). Vessel sizes, weights, radius, elevations and layout are illustrative, not from a real unit or load chart.',
    titleBlock: { title: 'CC2800 regenerator head lift', dwg: 'HL-CC28-018', scale: 'NTS' },
    alt: 'Interactive 3D Demag CC2800 crawler crane replacing an FCC regenerator head with eight cyclones next to the reactor and main column',
    layout: 'sheet',
  },
  cycle: 360,
  start: 2,
  phases: [
    { name: 'Set up the crane', nick: 'build', list: 'Set-up', short: 'SET-UP', key: 'Crawlers, ballast, superlift, boom up', color: C.setup,
      text: 'The CC2800 is built on timber mats beside the regenerator: crawlers and carbody, 60 t of central ballast, the superstructure with its 180 t counterweight, then the 30 m superlift mast and its ballast tray, which can carry up to 300 t at 15 m behind the slew centre. The 90 m main boom is pinned out on the ground at 45°, in a lane clear of the plant, raised by the superlift mast, then slewed round until the hook hangs 26 m out over the centre of the first-stage regenerator.' },
    { name: 'Rig and cut', nick: 'rig', list: 'Rig + cut', short: 'RIG', key: 'Spreader frame on, seam cut, weight taken', color: C.rig,
      text: 'The flue gas spool on top of the head has already been taken out. The hook comes down over the head and a four-point spreader frame is shackled to the lifting lugs. Crews cut the head free around the seam while the crane holds part of the weight, then the hook takes the full load and the superlift tray lifts off the ground.' },
    { name: 'Old head out', nick: 'out', list: 'Old out', short: 'OUT', key: 'Lift clear, slew, set on stand', color: C.out,
      text: 'The head comes up slowly and straight, because the cyclone diplegs reach about 18.5 m below the seam, down to their trickle valves in the bed, and must not touch the shell. Only after a 20 m lift are they clear; then the crane slews 90° through an empty quadrant and lowers the old head onto a 20 m stand, which holds it by the seam ring so the diplegs hang free inside it.' },
    { name: 'New head in', nick: 'in', list: 'New in', short: 'IN', key: 'Pick, slew, lower into the shell', color: C.in,
      text: 'The new head, built in the shop with its plenum, cyclones and refractory already fitted, waits on its own tall stand on the other side. The crane slews round, picks it up, lifts it 36 m so the dipleg ends clear the shell top and slews it back over the regenerator. The second-stage regenerator, reactor, structure and main column all sit beyond the 31 m swing radius of the head.' },
    { name: 'Close up', nick: 'close', list: 'Close', short: 'CLOSE', key: 'Land, weld, unhook', color: C.close,
      text: 'The head is lowered with guide pins so the diplegs and cyclones go down into the shell without touching, then lands on the seam. It is fitted up and welded around the seam, the hook is released and the diplegs and flue gas spool are joined up afterwards.' },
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
  gauge: { max: 600, minor: 25, major: 100, red: 540, label: 'HOOK LOAD', unit: 't gross', value: (s) => gross(s.phi[0]), readout: (v) => v.toFixed(0) },
  plot: { label: 'Head weight on the hook through the job', x: (phi) => phi / 360, y: (phi) => mainLoad(phi), yUnit: 't', xTicks: ['set-up', 'old out', 'new in'], yMin: 330 },
  chart: { label: 'Procedure', note: 'Drag to scrub. The plot is the head alone; the gauge adds the hook block and spreader frame.', markers: S.filter((s) => !PH.includes(s.a)).map((s) => ({ at: s.a, kind: 'tick' })) },
  layers: [{ key: 'real', label: 'Shaded', on: true }, { key: 'cut', label: 'Cutaway', on: true }, { key: 'ropes', label: 'Ropes', on: true }, { key: 'radius', label: 'Working radius', on: true }],
  actions: [
    { label: 'Jump to the lift-out', run: () => window.__sheet?.jumpTo(100, 0) },
  ],
  view: { target: [2.0, 3.6, 0.0], dir: [-0.35, 0.35, -1], radius: 5.2, radiusFigure: 5.0, radiusCompact: 5.8, minDist: 3, maxDist: 60,
    box: [[-2.2, 0, -3.3], [5.3, 9.6, 3.1]] },
  compactCallouts: [6, 8, 9, 10, 13, 16],

  build(kit, { state }) {
    const { THREE, part, scene, camera, toon, renderer, outlineMat, lineMat } = kit;
    const root = new THREE.Group(); root.scale.setScalar(0.1); scene.add(root);
    camera.far = 400; camera.updateProjectionMatrix();
    const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
    const box = (sx, sy, sz, x, y, z) => new THREE.BoxGeometry(sx, sy, sz).translate(x, y, z);
    const cylY = (r, y0, y1, seg = 40) => new THREE.CylinderGeometry(r, r, y1 - y0, seg).translate(0, (y0 + y1) / 2, 0);
    const cylZ = (r, len, x, y, z, seg = 24) => new THREE.CylinderGeometry(r, r, len, seg).rotateX(Math.PI / 2).translate(x, y, z);
    const lathe = (pts, seg = 56, p0 = 0, pl = Math.PI * 2) => { const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg, p0, pl); g.computeVertexNormals(); return g; };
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
      const g = round ? new THREE.CylinderGeometry(t / 2, t / 2, len, 10).rotateX(Math.PI / 2) : new THREE.BoxGeometry(t, t, len);
      g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Z, d.normalize()));
      return g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
    }
    function lattice(len, h, w, z0 = 0, { chord = 0.3, lace = 0.12, panel = 3.5, endIn = 5, endTo = 0.4, endOut = 0 } = {}) {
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
      for (let x = 12; x < len - endOut - 1; x += 12) for (const [sy, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const p = c(x, sy, sz); g.push(box(0.2, 0.5, 0.5, p.x, p.y, p.z)); }
      return mergeG(g);
    }
    function rod(m, a, b) { const d = new THREE.Vector3().subVectors(b, a); m.position.copy(a); m.scale.set(1, Math.max(d.length(), 1e-3), 1); m.quaternion.setFromUnitVectors(UPV, d.normalize()); }
    const mkRod = (parent, r, mat, seg = 10) => { const m = part(new THREE.CylinderGeometry(r, r, 1, seg).translate(0, 0.5, 0), mat, { edges: false }); parent.add(m); return m; };
    // platform arc around a vertical vessel at (cx, cz), angles in the xz plane measured from +x towards -z
    function platform(cx, cz, rIn, rOut, y, a0, a1) {
      const plat = new THREE.RingGeometry(rIn, rOut, 32, 1, a0, a1 - a0).rotateX(-Math.PI / 2).translate(cx, y, cz);
      const rail = [], n = Math.max(4, Math.round((a1 - a0) * rOut / 1.8));
      for (let k = 0; k <= n; k++) { const a = a0 + (a1 - a0) * k / n; rail.push(beam(V3(cx + (rOut - 0.05) * Math.cos(a), y, cz - (rOut - 0.05) * Math.sin(a)), V3(cx + (rOut - 0.05) * Math.cos(a), y + 1.1, cz - (rOut - 0.05) * Math.sin(a)), 0.06)); }
      for (let k = 0; k < n; k++) { const a = a0 + (a1 - a0) * k / n, b = a0 + (a1 - a0) * (k + 1) / n; rail.push(beam(V3(cx + (rOut - 0.05) * Math.cos(a), y + 1.1, cz - (rOut - 0.05) * Math.sin(a)), V3(cx + (rOut - 0.05) * Math.cos(b), y + 1.1, cz - (rOut - 0.05) * Math.sin(b)), 0.06)); }
      return { plat, rail: mergeG(rail) };
    }
    const ladder = (x, z, y0, y1, nx, nz) => mergeG([beam(V3(x + nz * 0.3, y0, z - nx * 0.3), V3(x + nz * 0.3, y1, z - nx * 0.3), 0.07), beam(V3(x - nz * 0.3, y0, z + nx * 0.3), V3(x - nz * 0.3, y1, z + nx * 0.3), 0.07)]);

    // ---------- materials ----------
    const DS = { side: THREE.DoubleSide };
    const YEL = toon('#f2c94c'), YEL2 = toon('#ddb02f'), GREY = toon('#b9c1cc'), DARK = toon('#5d6573'), CONC = toon('#c9c6bf'), MAT = toon('#9c7a52');
    const BAL = toon('#a7a39a'), WHITE = toon('#eef1f5'), GLASS = toon('#7fa6c9'), RED = toon('#d8432c');
    const SHELL = toon('#c3cad3', DS), REFR = toon('#d9c7a3', DS), PIPE = toon('#aab3be'), STRUC = toon('#6f86a6'), GRATE = toon('#9aa3b0', DS), RAIL = toon('#e8b931');
    const OLD = toon('#8f8a84', DS), OLDC = toon('#7d7872'), NEW = toon('#e3e8ee', DS), NEWC = toon('#cfd6df'), COL = toon('#cdd3db', DS), SLING = toon('#39404c');
    const glowMat = new THREE.MeshBasicMaterial({ color: 0xff7a1a });

    // ================= ground =================
    const mats = new THREE.Group(); root.add(mats);
    mats.add(part(mergeG(Array.from({ length: 14 }, (_, i) => box(1.0, 0.25, 13, -7.0 + i * 1.08, 0.125, 0))), MAT, { edges: 20 }));
    const paving = part(box(40, 0.12, 40, 37, 0.06, -6), CONC, { edges: false });
    root.add(paving);

    // ================= undercarriage =================
    const under = new THREE.Group(); root.add(under);
    const tracks = new THREE.Group(); under.add(tracks);
    const TRK = { half: 4.35, r: 0.8, yc: 1.05, w: 1.5 };
    const shoeGeo = (z) => {
      const g = [], straight = 2 * TRK.half, arc = Math.PI * TRK.r, total = 2 * straight + 2 * arc, n = Math.round(total / 0.62);
      for (let i = 0; i < n; i++) {
        let s = i / n * total, x, y, ang;
        if (s < straight) { x = -TRK.half + s; y = TRK.yc - TRK.r; ang = 0; }
        else if ((s -= straight) < arc) { ang = s / TRK.r; x = TRK.half + TRK.r * Math.sin(ang); y = TRK.yc - TRK.r * Math.cos(ang); }
        else if ((s -= arc) < straight) { x = TRK.half - s; y = TRK.yc + TRK.r; ang = Math.PI; }
        else { s -= straight; ang = Math.PI + s / TRK.r; x = -TRK.half + TRK.r * Math.sin(ang); y = TRK.yc - TRK.r * Math.cos(ang); }
        const sh = box(0.56, 0.2, TRK.w, 0, -0.06, 0); sh.rotateZ(ang); sh.translate(x, y + 0.25, z); g.push(sh);
      }
      return mergeG(g);
    };
    for (const z of [3.45, -3.45]) {                             // 8.4 m over the tracks, 1.5 m shoes (shoe width illustrative)
      tracks.add(part(shoeGeo(z), DARK, { edges: 25 }));
      tracks.add(part(box(2 * TRK.half, 1.0, TRK.w * 0.7, 0, TRK.yc + 0.25, z), YEL2));
      tracks.add(part(mergeG([cylZ(TRK.r - 0.05, TRK.w * 0.8, TRK.half, TRK.yc + 0.25, z, 24), cylZ(TRK.r - 0.05, TRK.w * 0.8, -TRK.half, TRK.yc + 0.25, z, 24)]), GREY, { edges: 30 }));
      tracks.add(part(mergeG(Array.from({ length: 6 }, (_, i) => cylZ(0.26, TRK.w * 0.86, -3.4 + i * 1.36, TRK.yc - 0.2, z, 12))), GREY, { edges: false }));
    }
    const carbody = new THREE.Group(); under.add(carbody);
    carbody.add(part(box(5.0, 1.3, 4.0, 0, 1.75, 0), YEL2), part(mergeG([box(2.0, 0.9, 8.0, 1.6, 1.55, 0), box(2.0, 0.9, 8.0, -1.6, 1.55, 0)]), YEL2));
    const central = new THREE.Group(); under.add(central);       // 60 t central ballast, 4 x 15 t blocks (block size illustrative)
    central.add(part(mergeG([0, 1].flatMap((j) => [box(1.4, 0.58, 3.6, 3.3, 2.0 + j * 0.6, 0), box(1.4, 0.58, 3.6, -3.3, 2.0 + j * 0.6, 0)])), BAL, { edges: 20 }));
    under.add(part(cylY(2.2, 2.4, 2.8, 48), DARK, { edges: 25 }));

    // ================= slewing part =================
    const sl = new THREE.Group(); root.add(sl);
    const upper = new THREE.Group(); sl.add(upper);
    upper.add(part(box(10.6, 1.3, 4.4, -2.8, 3.45, 0), YEL));
    upper.add(part(mergeG([box(1.6, 1.8, 0.8, FOOT[0], FOOT[1], 1.6), box(1.6, 1.8, 0.8, FOOT[0], FOOT[1], -1.6)]), YEL2));
    upper.add(part(box(3.6, 2.2, 1.7, -4.6, 5.2, -1.35), YEL));                                      // engine house
    upper.add(part(mergeG(Array.from({ length: 6 }, (_, i) => box(0.06, 1.6, 0.08, -6.0 + i * 0.32, 5.2, -2.22))), DARK, { edges: false, outline: false }));
    upper.add(part(cylY(0.16, 6.3, 7.3, 10).translate(-3.4, 0, -1.6), DARK, { edges: false }));
    upper.add(part(box(2.2, 2.2, 1.6, 0.4, 5.2, 2.9), WHITE), part(mergeG([box(0.05, 1.1, 1.3, 1.52, 5.5, 2.9), box(1.7, 1.1, 0.05, 0.5, 5.5, 3.72)]), GLASS, { edges: false }));   // cab
    for (const x of [-0.9, -2.4]) upper.add(part(cylZ(0.6, 2.2, x, 4.75, 0.2, 24), DARK, { edges: 30 }));                // winches
    upper.add(part(mergeG([box(10, 0.06, 0.7, -3, 4.15, 2.55), box(10, 0.05, 0.05, -3, 5.1, 2.88)]), GREY, { edges: false }));
    upper.add(part(box(4.6, 0.5, 4.6, -8.6, 4.35, 0), YEL2));                                         // counterweight carrier
    const cw = new THREE.Group(); upper.add(cw);                     // 180 t counterweight, 10 x 18 t plates (plate size illustrative)
    cw.add(part(mergeG([0, 1, 2, 3, 4].flatMap((j) => [box(2.1, 0.6, 4.4, -7.5, 4.92 + j * 0.62, 0), box(2.1, 0.6, 4.4, -9.7, 4.92 + j * 0.62, 0)])), BAL, { edges: 20 }));
    // A-frame
    upper.add(part(mergeG([beam(V3(-3.0, 4.1, 1.9), V3(AF[0], AF[1], 0.6), 0.4), beam(V3(-3.0, 4.1, -1.9), V3(AF[0], AF[1], -0.6), 0.4), beam(V3(-6.6, 4.1, 1.9), V3(AF[0], AF[1], 0.6), 0.4), beam(V3(-6.6, 4.1, -1.9), V3(AF[0], AF[1], -0.6), 0.4), box(0.7, 0.7, 1.8, AF[0], AF[1], 0)]), YEL2, { edges: false }));
    // superlift mast 30 m
    const mast = new THREE.Group(); upper.add(mast);
    mast.position.set(MFOOT[0], MFOOT[1], 0); mast.rotation.z = MANG * D2R;
    mast.add(part(lattice(MAST, 2.0, 2.6, 0, { panel: 3, endIn: 3, endTo: 0.45, endOut: 3 }), YEL, { edges: false }));
    mast.add(part(box(1.4, 1.4, 3.2, MAST + 0.4, 0, 0), YEL2));
    // superlift ballast tray at R 15 m, up to 300 t (12 x 25 t, block size illustrative)
    const tray = new THREE.Group(); upper.add(tray);
    tray.add(part(box(6.4, 0.7, 7.6, 0, 0.35, 0), YEL2));
    const trayBlocks = new THREE.Group(); tray.add(trayBlocks);
    trayBlocks.add(part(mergeG([0, 1, 2].flatMap((j) => [-1.6, 1.6].flatMap((x) => [-1.85, 1.85].map((z) => box(3.0, 0.78, 3.5, x, 1.1 + j * 0.8, z))))), BAL, { edges: 20 }));
    tray.add(part(box(1.4, 1.0, 6.0, 0, 3.6, 0), YEL2));
    tray.position.set(-TRAY_R, 0, 0);
    // main boom
    const boom = new THREE.Group(); upper.add(boom);
    boom.position.set(FOOT[0], FOOT[1], 0);
    boom.add(part(lattice(BOOM, 3.0, 3.0, 0, { panel: 3.6, endIn: 6, endTo: 0.45, endOut: 3, chord: 0.32 }), YEL, { edges: false }));
    boom.add(part(box(2.4, 2.0, 3.0, BOOM + 0.6, 0, 0), YEL2));
    boom.add(part(mergeG(Array.from({ length: 5 }, (_, k) => cylZ(0.9, 0.18, BOOM + 1.6, -0.4, -0.9 + k * 0.45, 24))), DARK, { edges: false }));
    // hook block
    const hook = new THREE.Group(); sl.add(hook);
    hook.add(part(box(1.6, 2.6, 1.9, 0, 2.0, 0), RED));
    hook.add(part(mergeG(Array.from({ length: 4 }, (_, k) => cylZ(0.85, 0.14, 0, 3.0, -0.6 + k * 0.4, 22))), DARK, { edges: false }));
    hook.add(part(mergeG([cylY(0.22, 0.2, 0.8, 12), new THREE.TorusGeometry(0.5, 0.2, 10, 24, Math.PI * 1.45).rotateZ(Math.PI * 0.78).translate(0, -0.2, 0)]), DARK, { edges: false }));
    const pendants = [1.1, -1.1].map(() => mkRod(upper, 0.12, GREY, 8));
    const ties = [1.4, -1.4].map(() => mkRod(upper, 0.12, GREY, 8));

    // ================= regenerator shell (stays) =================
    const regen = new THREE.Group(); root.add(regen); regen.position.set(R, 0, 0);
    const PHC = 3.48, HW = 0.85, CUT0 = PHC + HW, CUTL = Math.PI * 2 - 2 * HW;        // cutaway opening faces the default camera
    regen.add(part(lathe([[RL - 0.25, 0], [RL - 0.1, 0], [RL - 0.1, 7.4], [RL - 0.25, 7.4], [RL - 0.25, 0]]), DARK, { edges: 40 }));
    regen.add(part(lathe([[RL - 0.5, 0], [RL + 0.5, 0], [RL + 0.5, 0.4], [RL - 0.5, 0.4]]), DARK, { edges: 40 }));
    regen.add(part(lathe([[0.01, 6.5], [1.6, 6.6], [3.0, 7.0], [4.1, 7.8], [RL, 8.6]]), SHELL, { edges: 40 }));
    const upFull = new THREE.Group(), upCut = new THREE.Group(); regen.add(upFull, upCut);
    const upPts = [[RL, 8.6], [RL, 18], [RS, 21], [RS, SEAM - 0.3], [RS + 0.3, SEAM - 0.3], [RS + 0.3, SEAM], [RS - 0.25, SEAM]];
    upFull.add(part(lathe(upPts), SHELL, { edges: 40 }));
    upCut.add(part(lathe(upPts, 56, CUT0, CUTL), SHELL, { edges: 40 }), part(lathe([[RL - 0.25, 8.6], [RL - 0.25, 18], [RS - 0.25, 21], [RS - 0.25, SEAM]], 56, CUT0, CUTL), REFR, { edges: false }));
    for (const [y, a0, a1] of [[13, 1.9, 3.4], [22.5, 1.9, 4.4], [34.4, 1.9, 4.4]]) {             // platforms on the crane side, clear of the pipes
      const pr = platform(0, 0, (y < 20 ? RL : RS) + 0.4, (y < 20 ? RL : RS) + 1.7, y, a0, a1);
      regen.add(part(pr.plat, GRATE, { edges: 30 }), part(pr.rail, RAIL, { edges: false, outline: false }));
    }
    regen.add(part(ladder(-(RS + 0.9) * Math.cos(2.4), (RS + 0.9) * Math.sin(2.4), 0.5, 35.5, -Math.cos(2.4), Math.sin(2.4)), RAIL, { edges: false, outline: false }));
    regen.add(part(mergeG([beam(V3(0, 9.5, -RL), V3(0, 9.5, -9.5), 1.6, true), beam(V3(0, 9.5, -9.5), V3(0, 0.4, -9.5), 1.6, true)]), PIPE, { edges: 30 }));   // combustion air main
    regen.add(part(mergeG([new THREE.CylinderGeometry(0.6, 0.6, 1.0, 18).rotateZ(Math.PI / 2).translate(-4.6, 14, 0), new THREE.CylinderGeometry(0.9, 0.9, 0.15, 18).rotateZ(Math.PI / 2).translate(-5.1, 14, 0)]), SHELL, { edges: 30 }));   // manway
    // cut / weld line
    const NSEG = 36, glow = [];
    for (let k = 0; k < NSEG; k++) { const m = part(new THREE.TorusGeometry(RS + 0.32, 0.14, 6, 6, Math.PI * 2 / NSEG * 1.05).rotateX(Math.PI / 2).rotateY(-k / NSEG * Math.PI * 2 - 1.4).translate(0, SEAM - 0.15, 0), glowMat, { edges: false, outline: false }); regen.add(m); glow.push(m); }

    // ================= regenerator heads: old and new =================
    function makeHead(shellMat, cycMat) {
      const g = new THREE.Group(); root.add(g);
      const full = new THREE.Group(), cut = new THREE.Group(); g.add(full, cut);
      const dome = [[RS - 0.25, 0], [RS + 0.3, 0], [RS + 0.3, 0.3], [RS, 0.3], [RS, 0.6]];
      for (let i = 1; i <= 14; i++) { const a = i / 14 * Math.acos(0.9 / RS); dome.push([RS * Math.cos(a), 0.6 + RS * Math.sin(a)]); }
      const ltop = 0.6 + Math.sqrt((RS - 0.25) ** 2 - 0.8 ** 2);
      const lining = []; for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.acos(0.8 / (RS - 0.25)); lining.push([(RS - 0.25) * Math.cos(a), 0.6 + (RS - 0.25) * Math.sin(a)]); }
      lining.unshift([RS - 0.25, 0]);
      full.add(part(lathe(dome), shellMat, { edges: 40 }));
      cut.add(part(lathe(dome, 56, CUT0, CUTL), shellMat, { edges: 40 }), part(lathe(lining, 56, CUT0, CUTL), REFR, { edges: false }));
      const top = 0.6 + RS * Math.sin(Math.acos(0.9 / RS));
      g.add(part(mergeG([cylY(0.9, ltop - 0.2, top + 1.6, 28), cylY(1.3, top + 1.6, top + 1.85, 28)]), shellMat, { edges: 30 }));   // flue gas outlet
      // plenum chamber
      g.add(part(lathe([[0.01, 1.6], [1.9, 1.6], [2.0, 1.8], [2.0, 3.4], [1.0, ltop - 0.1], [0.85, ltop - 0.1]], 40), cycMat, { edges: 30 }));
      // lifting lugs at 45 deg
      const LUG_R = 3.5, LUG_Y = 0.6 + Math.sqrt(RS * RS - LUG_R * LUG_R);
      for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + k * Math.PI / 2; g.add(part(box(0.35, 1.1, 0.9, 0, 0, 0).rotateY(-a).translate(LUG_R * Math.cos(a), LUG_Y + 0.4, -LUG_R * Math.sin(a)), DARK, { edges: 30 })); }
      // cyclones: primaries at 0/90/180/270, secondaries at 45/135/225/315 (angles measured from +z, towards +x)
      const cyc = [];
      const dl = [];
      const cyclone = (a, r, yTop, barrel, cone, rd, yEnd) => {
        const x = CR * Math.sin(a), z = CR * Math.cos(a);
        cyc.push(lathe([[0.01, yTop], [r, yTop], [r, yTop - barrel], [rd, yTop - barrel - cone], [rd, -yEnd], [0.01, -yEnd]], 28).translate(x, 0, z));
        dl.push(box(rd * 2.6, 0.9, rd * 2.6, x, -yEnd - 0.2, z), box(0.08, 0.8, rd * 2.4, x + rd * 1.35, -yEnd - 0.3, z));   // trickle valve
        cyc.push(cylY(r * 0.5, yTop, yTop + 0.5, 18).translate(x, 0, z));
        const t = V3(Math.cos(a), 0, -Math.sin(a));                      // tangent
        cyc.push(box(r * 1.0, barrel * 0.32, r * 0.9, 0, 0, 0).rotateY(a).translate(x + t.x * r * 0.9, yTop - barrel * 0.2, z + t.z * r * 0.9));
        return V3(x, yTop, z);
      };
      const hang = [];
      for (let k = 0; k < 4; k++) {
        const ap = k * Math.PI / 2, as = ap + Math.PI / 4;
        const p = cyclone(ap, 0.75, 0.8, 4.0, 4.2, 0.3, DLP), s = cyclone(as, 0.6, 1.0, 3.4, 4.2, 0.22, DLS);
        cyc.push(beam(V3(p.x, 1.25, p.z), V3(s.x * 0.85, 0.65, s.z * 0.85), 0.6));                // crossover duct primary -> secondary
        cyc.push(cylY(0.3, 1.0, 1.65, 14).translate(s.x, 0, s.z));                                  // secondary outlet into plenum
        for (const q of [p, s]) hang.push(beam(V3(q.x, q.y + 0.3, q.z), V3(q.x * 1.05, 0.6 + Math.sqrt((RS - 0.25) ** 2 - (CR * 1.05) ** 2), q.z * 1.05), 0.12, true));
      }
      g.add(part(mergeG(cyc), cycMat, { edges: 35 }));
      g.add(part(mergeG(hang), DARK, { edges: false, outline: false }));
      for (const y of [-10, -14]) dl.push(new THREE.TorusGeometry(CR, 0.08, 6, 48).rotateX(Math.PI / 2).translate(0, y, 0));   // dipleg bracing rings
      g.add(part(mergeG(dl), DARK, { edges: false }));
      // spreader frame + slings
      const spreader = new THREE.Group(); g.add(spreader);
      const c4 = [0, 1, 2, 3].map((k) => { const a = Math.PI / 4 + k * Math.PI / 2; return [LUG_R * Math.cos(a), -LUG_R * Math.sin(a)]; });
      const fr = []; for (let k = 0; k < 4; k++) { const [x0, z0] = c4[k], [x1, z1] = c4[(k + 1) % 4]; fr.push(beam(V3(x0, 10, z0), V3(x1, 10, z1), 0.7)); }
      spreader.add(part(mergeG(fr), WHITE));
      spreader.add(part(mergeG(c4.flatMap(([x, z]) => [beam(V3(x, LUG_Y + 0.9, z), V3(x, 9.65, z), 0.14, true), beam(V3(x, 10.35, z), V3(0, HK - 0.4, 0), 0.14, true)])), SLING, { edges: false }));
      return { g, full, cut, spreader };
    }
    const oldH = makeHead(OLD, OLDC), newH = makeHead(NEW, NEWC);

    // laydown stands
    function stand(z) {
      const s = new THREE.Group(); root.add(s); s.position.set(0, 0, z);
      const legs = [], lp = (k, y) => { const a = k / 8 * Math.PI * 2 + Math.PI / 8; return V3(4.9 * Math.cos(a), y, 4.9 * Math.sin(a)); };
      for (let k = 0; k < 8; k++) { const q = lp(k, 0); legs.push(cylY(0.38, 0.3, STAND - 0.3, 10).translate(q.x, 0, q.z), box(1.4, 0.3, 1.4, q.x, 0.15, q.z)); for (const [y0, y1] of [[0.6, 7], [7, 14], [14, STAND - 0.6]]) legs.push(beam(lp(k, y0), lp(k + 1, y1), 0.18, true), beam(lp(k + 1, y0), lp(k, y1), 0.18, true)); }
      s.add(part(mergeG(legs), STRUC, { edges: 30 }));
      s.add(part(mergeG([lathe([[4.6, STAND - 0.5], [5.4, STAND - 0.5], [5.4, STAND], [4.6, STAND], [4.6, STAND - 0.5]], 40), new THREE.TorusGeometry(4.9, 0.16, 6, 40).rotateX(Math.PI / 2).translate(0, 7.0, 0), new THREE.TorusGeometry(4.9, 0.16, 6, 40).rotateX(Math.PI / 2).translate(0, 14.0, 0)]), STRUC, { edges: 30 }));
      return s;
    }
    const standOld = stand(R), standNew = stand(-R);

    // ================= R2R reactor side: stripper/reactor, riser, standpipes, lift line =================
    const rx = new THREE.Group(); root.add(rx);
    const rxPts = [[0.72, 20.6], [1.0, 20.6], [1.0, 22], [2.0, 24], [2.0, 36], [3.2, 38], [3.2, 51], [2.8, 52.6], [2.0, 53.6], [0.8, 54], [0.8, 56.5], [0.01, 56.5]];   // annular stripper bottom round the riser
    const rxFull = new THREE.Group(), rxCut = new THREE.Group(); rx.add(rxFull, rxCut);
    rxFull.add(part(lathe(rxPts).translate(RX[0], 0, RX[1]), SHELL, { edges: 40 }));
    rxCut.add(part(lathe(rxPts, 56, CUT0, CUTL).translate(RX[0], 0, RX[1]), SHELL, { edges: 40 }), part(lathe([[0.95, 22], [1.9, 24], [1.9, 36], [3.0, 38], [3.0, 51], [2.6, 52.5], [1.9, 53.4]], 56, CUT0, CUTL).translate(RX[0], 0, RX[1]), REFR, { edges: false }));
    for (const y of [36.5, 51.6]) { const r0 = y < 40 ? 2.0 : 3.2, pr = platform(RX[0], RX[1], r0 + 0.3, r0 + 1.3, y, 0.3, 2.8); rx.add(part(pr.plat, GRATE, { edges: 30 }), part(pr.rail, RAIL, { edges: false, outline: false })); }
    // riser with wye, feed injectors and crossover into the reactor head
    // riser termination device at the top of the internal riser (shape illustrative)
    const rtd = [cylY(0.9, 45.2, 45.6, 24).translate(RIS[0], 0, RIS[1])];
    for (let k = 0; k < 2; k++) { const a = k * Math.PI; rtd.push(beam(V3(RIS[0], 45.0, RIS[1]), V3(RIS[0] + 2.0 * Math.cos(a), 43.6, RIS[1] + 2.0 * Math.sin(a)), 0.7), beam(V3(RIS[0] + 2.0 * Math.cos(a), 43.6, RIS[1] + 2.0 * Math.sin(a)), V3(RIS[0] + 2.2 * Math.cos(a), 41.2, RIS[1] + 2.2 * Math.sin(a)), 0.6)); }
    rx.add(part(mergeG([cylY(0.7, 7.5, 45.2, 24).translate(RIS[0], 0, RIS[1]), ...rtd,
      new THREE.SphereGeometry(1.1, 20, 12).translate(RIS[0], 7.5, RIS[1]), cylY(0.5, 2.0, 7.0, 18).translate(RIS[0], 0, RIS[1]),
      ...[0, 1, 2, 3].map((k) => { const a = k * Math.PI / 2 + 0.4; return beam(V3(RIS[0] + 0.6 * Math.cos(a), 11.5, RIS[1] + 0.6 * Math.sin(a)), V3(RIS[0] + 1.6 * Math.cos(a), 10.6, RIS[1] + 1.6 * Math.sin(a)), 0.3, true); })]), PIPE, { edges: 30 }));
    // reactor cyclones, inside the reactor: two, close-coupled to the riser termination, diplegs down into the stripper bed (sizes illustrative)
    const rc = [];
    for (const sz of [1, -1]) {
      const cx = RX[0], cz = RX[1] + sz * 2.0;
      rc.push(lathe([[0.01, 50.6], [0.62, 50.6], [0.62, 47.4], [0.22, 43.6], [0.22, 43.2], [0.01, 43.2]], 24).translate(cx, 0, cz));
      rc.push(beam(V3(cx, 43.4, cz), V3(cx, 35.5, RX[1] + sz * 1.3), 0.4, true));                 // dipleg into the stripper
      rc.push(beam(V3(RIS[0], 45.7, RIS[1]), V3(cx, 48.9, RX[1] + sz * 1.45), 0.7));               // closed coupling from the RTD to the cyclone inlet
      rc.push(beam(V3(cx, 50.6, cz), V3(RX[0], 53.8, RX[1] + sz * 0.45), 0.5, true));              // gas outlet to the vapour line
    }
    rx.add(part(mergeG(rc), PIPE, { edges: 30 }));
    const rgsp = [V3(R2[0] - 1.4, 28.6, R2[1] - 1.2), V3(RIS[0] + 0.6, 8.2, RIS[1] + 0.8)];                      // regenerated catalyst standpipe from stage 2
    const spsp = [V3(RX[0] - 1.13, 23.2, RX[1] + 1.13), V3(R + RL * 0.707, 17, -RL * 0.707)];                   // spent catalyst standpipe to stage 1
    rx.add(part(mergeG([beam(rgsp[0], rgsp[1], 1.0, true), beam(spsp[0], spsp[1], 1.0, true)]), PIPE, { edges: 30 }));
    for (const [a, b] of [rgsp, spsp]) { const m = a.clone().lerp(b, 0.45); rx.add(part(box(1.5, 1.2, 1.5, m.x, m.y, m.z), DARK, { edges: 30 })); }   // slide valves
    const lift = [V3(R + RL - 0.1, 10.5, 0), V3(R2[0], 10.5, 0), V3(R2[0], 27.7, 0)];                       // air lift line, stage 1 -> stage 2
    rx.add(part(mergeG([beam(lift[0], lift[1], 1.2, true), beam(lift[1], lift[2], 1.2, true), new THREE.SphereGeometry(0.75, 16, 10).translate(lift[1].x, lift[1].y, 0), cylY(0.35, 0.4, 9.9, 12).translate(R2[0], 0, 0)]), PIPE, { edges: 30 }));

    // ================= second-stage regenerator, elevated, with external cyclones =================
    const r2 = new THREE.Group(); root.add(r2); r2.position.set(R2[0], 0, R2[1]);
    r2.add(part(lathe([[0.01, 27.6], [0.7, 27.6], [0.7, 28.2], [3.8, 31], [3.8, 45], [3.4, 46.8], [2.4, 48], [1.0, 48.5], [0.01, 48.5]]), SHELL, { edges: 40 }));
    const r2s = [];
    for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + k * Math.PI / 2, x = 4.8 * Math.cos(a), z = 4.8 * Math.sin(a); r2s.push(box(0.8, 31, 0.8, x, 15.5, z), box(1.6, 0.3, 1.6, x, 0.15, z)); }
    r2s.push(new THREE.TorusGeometry(4.6, 0.35, 8, 48).rotateX(Math.PI / 2).translate(0, 31, 0));
    r2.add(part(mergeG(r2s), STRUC, { edges: 30 }));
    const xc = [], xo = [];
    for (let k = 0; k < 4; k++) {
      const a = Math.PI / 4 + k * Math.PI / 2, c = Math.cos(a), sN = Math.sin(a), x = 5.8 * c, z = 5.8 * sN;
      xc.push(lathe([[0.01, 46.5], [0.9, 46.5], [0.9, 41.5], [0.3, 38.5], [0.3, 36.2], [0.01, 36.2]], 28).translate(x, 0, z));
      xc.push(beam(V3(x, 36.6, z), V3(3.7 * c, 33.6, 3.7 * sN), 0.6, true));                                   // dipleg back into the bed
      xc.push(beam(V3(3.6 * c, 45.3, 3.6 * sN), V3(5.2 * c, 45.3, 5.2 * sN), 1.3));                             // inlet duct
      xo.push(cylY(0.45, 46.5, 50.6, 16).translate(x, 0, z), beam(V3(x, 50.6, z), V3(0, 52, 0), 0.9, true));
    }
    r2.add(part(mergeG(xc), SHELL, { edges: 35 }));
    r2.add(part(mergeG([...xo, new THREE.SphereGeometry(1.1, 18, 12).translate(0, 52, 0), cylY(0.8, 52, 55, 18), new THREE.SphereGeometry(0.8, 14, 10).translate(0, 55, 0), beam(V3(0, 55, 0), V3(12, 55, 0), 1.6, true)]), PIPE, { edges: 30 }));   // flue gas header out

    // first-stage flue gas line ending in a blind flange: the spool to the head has been taken out
    rx.add(part(mergeG([beam(V3(R + 6.6, 50, 0), V3(34.4, 50, 0), 1.8, true), new THREE.SphereGeometry(0.9, 16, 10).translate(34.4, 50, 0), beam(V3(34.4, 50, 0), V3(34.4, 60, 0), 1.8, true), new THREE.SphereGeometry(0.9, 16, 10).translate(34.4, 60, 0), beam(V3(34.4, 60, 0), V3(52, 60, 0), 1.8, true)]), PIPE, { edges: 30 }));
    rx.add(part(new THREE.CylinderGeometry(1.3, 1.3, 0.3, 24).rotateZ(Math.PI / 2).translate(R + 6.5, 50, 0), DARK, { edges: 30 }));
    // reactor vapour line to the main fractionator
    const legP = V3(RX[0], 0, MC[1] + 3.6), toC = V3(MC[0] - legP.x, 0, MC[1] - legP.z).normalize();
    const mcIn = V3(MC[0] - toC.x * 2.9, 12, MC[1] - toC.z * 2.9);
    const vl = [V3(RX[0], 56.5, RX[1]), V3(RX[0], 62, RX[1]), V3(RX[0], 62, legP.z), V3(RX[0], 12, legP.z), mcIn];
    rx.add(part(mergeG([...vl.slice(0, -1).map((a, i) => beam(a, vl[i + 1], 1.6, true)), ...vl.slice(1, -1).map((p) => new THREE.SphereGeometry(0.8, 16, 10).translate(p.x, p.y, p.z))]), PIPE, { edges: 30 }));
    rx.add(part(mergeG([20, 28, 36, 44, 52].map((y) => beam(V3(RX[0], y, legP.z), V3(MC[0] - toC.x * 3.0, y, MC[1] - toC.z * 3.0), 0.3))), STRUC, { edges: false }));   // pipe guides off the column

    // ================= steel structure (perimeter frame around reactor and stage 2) =================
    const st = new THREE.Group(); root.add(st);
    const SX = [33, 40.5, 48], SZ = [-20, 6], LV = [8, 16, 24, 32, 40, 48, 57.5], TOPC = 58;
    const cols = [...SX.flatMap((x) => SZ.map((z) => [x, z])), [48, -7]];
    const sg = [], gr = [], rl = [];
    for (const [x, z] of cols) sg.push(box(0.6, TOPC, 0.6, x, TOPC / 2, z), box(1.2, 0.3, 1.2, x, 0.15, z));
    for (const y of LV) {
      for (const z of SZ) { sg.push(beam(V3(SX[0], y, z), V3(SX[2], y, z), 0.5)); gr.push(box(15, 0.08, 1.6, 40.5, y + 0.29, z === 6 ? 7.1 : -18.9)); rl.push(box(15, 0.06, 0.06, 40.5, y + 1.4, z === 6 ? 7.85 : -18.15)); }
      for (const x of [SX[0], SX[2]]) sg.push(beam(V3(x, y, SZ[0]), V3(x, y, SZ[1]), 0.5));
      gr.push(box(1.4, 0.08, 26, 47.0, y + 0.29, -7));
    }
    for (let i = 0; i < 6; i++) {                                    // X-bracing on the two outer faces, below the top bay
      const y0 = i ? LV[i - 1] : 0, y1 = LV[i];
      for (const [a, b] of [[33, 40.5], [40.5, 48]]) sg.push(beam(V3(a, y0, 6), V3(b, y1, 6), 0.3), beam(V3(b, y0, 6), V3(a, y1, 6), 0.3));   // braced on the far face so the reactor side stays open
      for (const [a, b] of [[-20, -7], [-7, 6]]) sg.push(beam(V3(48, y0, a), V3(48, y1, b), 0.3), beam(V3(48, y0, b), V3(48, y1, a), 0.3));
    }
    st.add(part(mergeG(sg), STRUC, { edges: 30 }), part(mergeG(gr), GRATE, { edges: false }), part(mergeG(rl), RAIL, { edges: false, outline: false }));

    // ================= main fractionator =================
    const mc = new THREE.Group(); root.add(mc); mc.position.set(MC[0], 0, MC[1]);
    mc.add(part(lathe([[0.01, 5], [1.2, 5.2], [2.4, 5.7], [3.0, 6.6], [3.0, 58], [2.4, 59], [1.2, 59.6], [0.6, 59.8], [0.6, 61], [0.01, 61]]), COL, { edges: 40 }));
    mc.add(part(lathe([[2.9, 0], [3.05, 0], [3.05, 6.2], [2.9, 6.2], [2.9, 0]]), DARK, { edges: 40 }));
    for (const y of [16, 24, 32, 40, 48, 56]) { const pr = platform(0, 0, 3.3, 4.6, y, 0.6, 3.2); mc.add(part(pr.plat, GRATE, { edges: 30 }), part(pr.rail, RAIL, { edges: false, outline: false })); }
    mc.add(part(ladder(3.6 * Math.cos(2.4), -3.6 * Math.sin(2.4), 1, 57, Math.cos(2.4), -Math.sin(2.4)), RAIL, { edges: false, outline: false }));
    mc.add(part(mergeG([cylY(0.6, 61, 62.5, 16), new THREE.SphereGeometry(0.7, 14, 10).translate(0, 63, 0), beam(V3(0, 63, 0), V3(-5, 63, 0), 1.2, true), beam(V3(-5, 63, 0), V3(-5, 40, 0), 1.2, true)]), PIPE, { edges: 30 }));   // overhead line
    for (const [y, a] of [[20, 2.4], [34, 3.4], [48, 2.0]]) mc.add(part(mergeG([new THREE.CylinderGeometry(0.4, 0.4, 1.2, 16).rotateZ(Math.PI / 2).translate(3.4, y, 0), new THREE.CylinderGeometry(0.7, 0.7, 0.16, 16).rotateZ(Math.PI / 2).translate(4.0, y, 0)]).rotateY(a), COL, { edges: 30 }));

    // ================= ropes, working radius =================
    const MAXSEG = 60;
    const ropeMat = new THREE.LineBasicMaterial({ color: 0x20252e, transparent: true, opacity: 0.9 });
    const mkLines = (parent) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(MAXSEG * 6), 3)); const l = new THREE.LineSegments(g, ropeMat); l.frustumCulled = false; parent.add(l); return l; };
    const ropesSl = mkLines(sl);
    function writeLines(l, segs) {
      const a = l.geometry.attributes.position; let k = 0;
      for (const [p, q] of segs) { if (k >= MAXSEG) break; a.setXYZ(2 * k, p.x, p.y, p.z); a.setXYZ(2 * k + 1, q.x, q.y, q.z); k++; }
      l.geometry.setDrawRange(0, 2 * k); a.needsUpdate = true;
    }
    const radius = new THREE.Group(); sl.add(radius);
    const rLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V3(0, 0.45, 0), V3(R, 0.45, 0)]), new THREE.LineDashedMaterial({ color: 0xe5482f, dashSize: 1.2, gapSize: 0.8 }));
    rLine.computeLineDistances(); radius.add(rLine);
    const arcPts = []; for (let k = 0; k <= 96; k++) { const a = -Math.PI / 2 + k / 96 * Math.PI; arcPts.push(V3(R * Math.cos(a), 0.4, R * Math.sin(a))); }
    const arc = new THREE.Line(new THREE.BufferGeometry().setFromPoints(arcPts), new THREE.LineDashedMaterial({ color: 0x2f7de1, dashSize: 1.2, gapSize: 0.8 }));
    arc.computeLineDistances(); root.add(arc);

    // ================= shaded (realistic) mode =================
    const sun = scene.children.find((o) => o.isDirectionalLight);
    const hemi = scene.children.find((o) => o.isHemisphereLight);
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    sun.shadow.mapSize.set(4096, 4096);
    Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 0.5, far: 80 });
    sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.04;
    sun.target.position.set(1.8, 0, 0.4); scene.add(sun.target);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.22 }));
    ground.receiveShadow = true; ground.position.y = 0.001; scene.add(ground);
    const site = new THREE.Mesh(new THREE.CircleGeometry(8.5, 64).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xd9d3c7, roughness: 1, transparent: true, opacity: 0.55 }));
    site.position.set(1.8, -0.002, 0.4); site.receiveShadow = true; scene.add(site);
    const swap = []; const cache = new Map();
    const METAL = ['#cfd6df', '#b9c1cc', '#5d6573', '#39404c', '#c3cad3', '#aab3be', '#cdd3db', '#e3e8ee'];
    const metalOf = (hex) => (METAL.includes(hex) ? 0.5 : ['#a7a39a', '#c9c6bf', '#9c7a52', '#d9c7a3'].includes(hex) ? 0 : 0.15);
    root.traverse((o) => {
      if (!o.isMesh) return;
      if (o.material === outlineMat) { swap.push({ o, kind: 'outline' }); return; }
      if (!o.material.isMeshToonMaterial) return;
      let std = cache.get(o.material);
      if (!std) {
        const t = o.material, hex = '#' + t.color.getHexString();
        std = new THREE.MeshStandardMaterial({ color: t.color, roughness: metalOf(hex) > 0.3 ? 0.45 : 0.7, metalness: metalOf(hex), transparent: t.transparent, opacity: t.opacity, side: t.side, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
        cache.set(o.material, std);
      }
      o.castShadow = true; o.receiveShadow = true;
      swap.push({ o, kind: 'mat', toon: o.material, std });
    });
    function setReal(on) {
      for (const s of swap) {
        if (s.kind === 'mat') s.o.material = on ? s.std : s.toon;
        else if (s.kind === 'outline') s.o.visible = !on;
      }
      lineMat.opacity = on ? 0.18 : 0.85;
      sun.castShadow = on; ground.visible = on; site.visible = on;
      sun.intensity = on ? 2.6 : 2.2; hemi.intensity = on ? 1.1 : 1.5;
      sun.position.set(on ? 8 : 4, on ? 16 : 8, on ? -9 : -6);
    }

    // ---------- pose ----------
    const tmp = V3(0, 0, 0);
    const show = { ropes: true, radius: true, real: true, cut: true };
    const slewPos = (deg) => V3(R * Math.cos(deg * D2R), 0, -R * Math.sin(deg * D2R));
    function setCut() {
      upFull.visible = !show.cut; upCut.visible = show.cut; rxFull.visible = !show.cut; rxCut.visible = show.cut;
      for (const h of [oldH, newH]) { h.full.visible = !show.cut; h.cut.visible = show.cut; }
    }
    function pose() {
      const phi = state.phi[0];
      tracks.position.y = (1 - P(phi, 0, 8)) * 6;
      carbody.position.y = (1 - P(phi, 3, 10)) * 6; central.visible = phi >= 14; central.position.y = (1 - P(phi, 14, 20)) * 5;
      upper.visible = phi >= 10; upper.position.y = (1 - P(phi, 10, 17)) * 8;
      cw.visible = phi >= 16; cw.position.y = (1 - P(phi, 16, 22)) * 6;
      mast.visible = phi >= 22; mast.rotation.z = (MANG * D2R) * (0.25 + 0.75 * P(phi, 22, 30));
      tray.visible = phi >= 26; trayBlocks.visible = phi >= 28; trayBlocks.position.y = (1 - P(phi, 28, 34)) * 6;
      boom.visible = phi >= 30;
      const b = boomAng(phi) * D2R;
      boom.rotation.z = b;
      const bp = (x, y, z = 0) => V3(FOOT[0] + x * Math.cos(b) - y * Math.sin(b), FOOT[1] + x * Math.sin(b) + y * Math.cos(b), z);
      const tip = bp(BOOM + 1.6, -0.4);
      sl.rotation.y = slew(phi) * D2R;
      tray.position.y = 0.02 + 0.6 * P(phi, 76, 84) * (1 - P(phi, 338, 348));
      const ma = mast.rotation.z, mh = V3(MFOOT[0] + MAST * Math.cos(ma), MFOOT[1] + MAST * Math.sin(ma), 0);
      pendants.forEach((m, k) => { rod(m, mh.clone().setZ(k ? -1.1 : 1.1), bp(BOOM + 0.6, 1.0, k ? -1.1 : 1.1)); m.visible = boom.visible; });
      ties.forEach((m, k) => { rod(m, mh.clone().setZ(k ? -1.4 : 1.4), V3(-TRAY_R, tray.position.y + 4.1, k ? -1.4 : 1.4)); m.visible = tray.visible && mast.visible; });

      // heads
      const op = phi < 84 ? V3(R, 0, 0) : slewPos(slew(Math.min(phi, 160))), np = slewPos(slew(Math.max(phi, 226)));
      oldH.g.position.set(op.x, oldY(phi), op.z);
      newH.g.position.set(np.x, newY(phi), np.z);
      oldH.spreader.visible = phi >= 58 && phi < 176; newH.spreader.visible = phi >= 232 && phi < 340;
      const sNow = seamNow(phi);
      // hook (slewing frame)
      const HI = tip.y - 10;
      let hy;
      if (phi < 54) hy = Math.max(tip.y - 12, 3);
      else if (phi < 60) hy = (tip.y - 12) + (SEAM + HK - tip.y + 12) * P(phi, 54, 60);
      else if (phi < 168) hy = oldY(phi) + HK;
      else if (phi < 226) hy = STAND + HK + (HI - STAND - HK) * P(phi, 168, 178);
      else if (phi < 334) hy = phi < 236 ? HI + (STAND + HK - HI) * P(phi, 226, 234) : newY(phi) + HK;
      else hy = SEAM + HK + (HI - SEAM - HK) * P(phi, 336, 350);
      hy = Math.min(hy, tip.y - 4.5);
      const hx = phi < 54 ? tip.x : R + (tip.x - R) * (1 - P(phi, 54, 57));
      hook.position.set(hx, hy, 0); hook.visible = phi >= 40;
      // cut and weld line
      const nCut = phi >= 62 && phi < 74 ? Math.ceil(P(phi, 63, 73) * NSEG) : phi >= 316 && phi < 334 ? Math.ceil(P(phi, 317, 333) * NSEG) : 0;
      glow.forEach((m, k) => { m.visible = k < nCut; });
      // ropes
      const segs = [];
      if (show.ropes) {
        if (mast.visible) for (let k = 0; k < 4; k++) { const z = -0.6 + k * 0.4; segs.push([V3(AF[0], AF[1] + 0.3, z), mh.clone().setZ(z)]); }
        if (hook.visible) for (let k = 0; k < 8; k++) { const zt = -0.9 + k * 0.257, zh = -0.6 + k * 0.17, dx = k % 2 ? 0.8 : -0.8; segs.push([V3(tip.x + dx, tip.y, zt), V3(hx + dx, hy + 3.0, zh)]); }
      }
      writeLines(ropesSl, segs);
      radius.visible = show.radius && phi >= 50;
      arc.visible = show.radius && phi >= 100 && phi < 300;
      void sNow;
    }

    const hide = (v) => { camera.getWorldDirection(tmp); return v.copy(camera.position).addScaledVector(tmp, -1); };
    const during = (a, b2, f) => (v) => { const p = state.phi[0]; return p >= a && p < b2 ? f(v) : hide(v); };
    const W_ = (o, x, y, z) => o.localToWorld(V3(x, y, z));
    const into = (v, w) => v.copy(w);
    const headNow = () => (state.phi[0] < 170 ? oldH.g : newH.g);
    return {
      root, pose,
      setLayer(key, on) { show[key] = on; if (key === 'real') setReal(on); if (key === 'cut') setCut(); },
      callouts: [
        { n: 1, name: 'Crawlers (10.3 × 8.4 m base)', at: during(3, 360, (v) => into(v, W_(under, 5.2, 1.2, 4.2))) },
        { n: 2, name: 'Central ballast 60 t', at: during(14, 360, (v) => into(v, W_(central, 3.3, 2.9, 1.8))) },
        { n: 3, name: 'Superstructure + 180 t counterweight', at: during(16, 360, (v) => into(v, W_(cw, -8.6, 8.0, 2.2))) },
        { n: 4, name: 'Superlift mast 30 m', at: during(24, 360, (v) => into(v, W_(mast, MAST * 0.6, 1.0, 1.3))) },
        { n: 5, name: 'Superlift tray, up to 300 t at R 15 m', at: during(28, 360, (v) => into(v, W_(tray, 3.2, 2.6, 3.8))) },
        { n: 6, name: `Main boom ${BOOM} m (SSL)`, at: during(32, 360, (v) => into(v, W_(boom, BOOM * 0.45, 1.5, 1.5))) },
        { n: 7, name: 'Hook block + spreader frame', at: during(44, 360, (v) => into(v, W_(hook, 0.8, 2.0, 1.0))) },
        { n: 8, name: 'Stage-1 regenerator head (old / new)', at: (v) => into(v, W_(headNow(), 3.0, 4.6, 2.6)) },
        { n: 9, name: 'Primary cyclones (4)', at: (v) => into(v, W_(headNow(), 0, -2.0, CR + 0.75)) },
        { n: 10, name: 'Secondary cyclones (4)', at: (v) => into(v, W_(headNow(), (CR + 0.6) * 0.707, -2.6, (CR + 0.6) * 0.707)) },
        { n: 11, name: 'Plenum + flue gas outlet', at: (v) => into(v, W_(headNow(), 0.9, 6.8, 0.9)) },
        { n: 12, name: 'Stage-1 regenerator, seam cut line', at: (v) => into(v, W_(regen, 2.2, SEAM - 6, 4.5)) },
        { n: 13, name: 'Reactor / stripper', at: (v) => into(v, W_(rx, RX[0] + 2.3, 44, RX[1] + 2.3)) },
        { n: 14, name: 'Internal riser + catalyst standpipes', at: (v) => into(v, W_(rx, RIS[0] + 0.5, 15, RIS[1] + 0.5)) },
        { n: 15, name: 'Steel structure', at: (v) => into(v, W_(st, 48, 36, 6)) },
        { n: 16, name: 'Main fractionator', at: (v) => into(v, W_(mc, 2.2, 42, 2.4)) },
        { n: 19, name: 'Stage-2 regenerator, external cyclones', at: (v) => into(v, W_(r2, 4.1, 44, 4.1)) },
        { n: 21, name: 'Reactor cyclones (inside the reactor)', at: (v) => into(v, W_(rx, RX[0], 48, RX[1] + 2.6)) },
        { n: 20, name: 'Air lift line, stage 1 to stage 2', at: (v) => into(v, W_(rx, R2[0], 18, 0.6)) },
        { n: 17, name: 'Laydown stands', at: (v) => into(v, W_(standOld, 3.5, STAND, 3.5)) },
        { n: 18, name: 'Flue gas line, spool removed', at: (v) => into(v, W_(rx, R + 7.5, 51, 0)) },
      ],
      readouts: [
        { label: 'Now', value: ({ phi }) => S[stepOf(phi)].n },
        { label: 'Radius', value: ({ phi }) => (phi < 48 ? `boom at ${Math.round(boomAng(phi))}°` : `${R} m · boom ${BOOM} m at ${BETA.toFixed(1)}°`) },
        { label: 'Hook load', value: ({ phi }) => { const g = Math.round(gross(phi)), m = Math.round(mainLoad(phi)); return phi < 40 ? 'no hook yet' : m > 0 ? { text: `${g} t gross · head ${m} t`, cls: 'on' } : `${g} t (block${rigged(phi) ? ' + rigging' : ''})`; } },
        { label: 'Seam elevation', value: ({ phi }) => `${seamNow(phi).toFixed(1)} m (${phi < 170 ? 'old' : 'new'} head)` },
        { label: 'Slew', value: ({ phi }) => `${Math.round(-slew(phi))}°` },
      ],
    };
  },
};
