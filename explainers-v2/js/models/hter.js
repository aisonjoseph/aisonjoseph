/* =========================================================================
   Mechanism: a Liebherr LR 11350 crawler crane (main boom, S set-up)
   changing the tube bundle of a Topsoe HTER (heat exchange reformer) that
   runs in parallel with an autothermal reformer (ATR). The refractory-lined
   pressure shell stays; the top head comes off, the catalyst is vacuumed
   out, the old bundle is pulled and stood in a stand, the new bundle goes
   in, catalyst is loaded and the head is bolted back on.
   HTER: Topsoe white paper "Integration of HTER in ammonia plants"
   (P. Sandberg, 0149.2023): double-tube HTER with vertical concentric
   tubes, catalyst in the inner tubes and in the spaces between them, feed
   down through all beds, reformed gas mixes with the hotter main-reformer
   gas and flows up the annuli; refractory-lined low-alloy steel shell;
   bundle in metal-dusting-resistant alloys; bundle can be removed and a
   bypass plug fitted. Topsoe "HTER first experiences" (Sasol Secunda,
   HTER-p parallel with an ATR since 2003; ATR effluent mixed with the HTER
   product before cooling in the waste heat boiler; internals lifted on site).
   Crane: Mammoet LR 11350 load-chart datasheet (crawler base 13.1 x 11 m,
   S main boom 30-90 m, main ballast up to 340 t).
   Illustrative (not from a real unit or load chart): all vessel sizes and
   elevations, weights, 66 m boom at 22 m radius, hook block, rigging,
   layout, stands, ATR and waste heat boiler sizes.
   Not a manufacturer page: no branding.
   Model units are metres inside root, which is scaled to 1 scene unit = 10 m.
   ========================================================================= */
import { HUES, smooth } from '../kit.js';

const D2R = Math.PI / 180;
// ---------- crane ----------
const R = 22;                                          // working radius (illustrative)
const FOOT = [1.6, 3.8];                               // boom foot pin
const BOOM = 66;                                       // main boom, S range 30-90 m (Mammoet); 66 m illustrative
const BETA = Math.acos((R - FOOT[0]) / (BOOM + 1.6)) / D2R;   // ~72 deg so the hook hangs at R
const AF = [-5.4, 12.0];                               // A-frame (gantry) apex
// ---------- HTER (illustrative) ----------
const SEAM = 23;                                       // top flange face of the shell
const RSH = 2.4;                                       // shell outer radius (4.8 m OD)
const RIN = 2.05;                                      // refractory bore
const RF = 2.9;                                        // flange radius
const BL = 15.5;                                       // bundle length below the tubesheet
const RTS = 2.0;                                       // tubesheet radius
const RTB = 1.6;                                       // tube field radius
const RGR = 1.7;                                       // support grid radius
const LIFT = 17;                                       // bundle lift so the tube ends clear the flange
const STAND = 16;                                      // bundle stand top
const HL = 4;                                          // head lift before slewing
const CRIB = 0.9;                                      // head cribbing top
const HKH = 8.5, HKB = 9.5;                            // hook height above the flange face when rigged: head, bundle
const NB = 40;                                         // flange studs
const ST_OLD = -90, ST_NEW = -60, ST_HEAD = -120;       // slew stations; the plant side (z < 0, x > R) is never swung over
const ATR = [R + 10, 0];                               // ATR beside the HTER
const WHB = { z: -9.5, x0: R - 1.5, x1: R + 13, y: 4.6, r: 1.4 };
const RACK = { z: -16.5, x0: 4, x1: 46 };
// ---------- loads (illustrative) ----------
const HEADW = 32, OLDW = 118, NEWW = 112;              // old bundle drained of catalyst; new bundle empty
const HB = 12, RIGH = 3, RIGB = 8;                     // hook block; head slings; bundle spreader + slings
const C = { setup: HUES.grey, open: HUES.ochre, out: HUES.red, in: HUES.blue, close: '#3c4a5c' };

const S = [
  { n: 'Mats and crawlers', a: 0, b: 10 },
  { n: 'Superstructure + 340 t ballast', a: 10, b: 22 },
  { n: 'Raise the 66 m boom (laid out away from the plant)', a: 22, b: 32 },
  { n: 'Slew over the HTER, rig the top head', a: 32, b: 46 },
  { n: 'Unbolt the head flange', a: 46, b: 56 },
  { n: 'Lift the head off, slew 120° to cribbing', a: 56, b: 80 },
  { n: 'Vacuum the catalyst out of the tubes', a: 80, b: 90 },
  { n: 'Slew back, rig the bundle by its tubesheet', a: 90, b: 108 },
  { n: 'Pull the bundle until the tubes clear', a: 108, b: 130 },
  { n: 'Slew 90° to the bundle stand', a: 130, b: 148 },
  { n: 'Stand the old bundle in its stand', a: 148, b: 166 },
  { n: 'Unhook, slew to the new bundle, rig', a: 166, b: 190 },
  { n: 'Lift the new bundle out of its stand', a: 190, b: 206 },
  { n: 'Slew 60° back over the HTER', a: 206, b: 232 },
  { n: 'Lower the bundle into the shell', a: 232, b: 258 },
  { n: 'Unhook, load fresh catalyst', a: 258, b: 278 },
  { n: 'Fetch the head and set it back', a: 278, b: 310 },
  { n: 'Bolt up the flange', a: 310, b: 336 },
  { n: 'Unhook, feed spool back in', a: 336, b: 360 },
];
const PH = [0, 32, 90, 166, 258];
const stepOf = (phi) => { let k = 0; for (let j = 0; j < S.length; j++) if (phi >= S[j].a) k = j; return k; };
const P = (phi, a, b) => smooth(a, b, phi);

// ---------- the job as functions of the procedure angle ----------
const boomAng = (phi) => 4 + (BETA - 4) * P(phi, 22, 32);
function slew(phi) {
  if (phi < 38) return -150 + 150 * P(phi, 32, 38);     // boom laid out and raised at -150 deg, clear of the plant
  if (phi < 62) return 0;
  if (phi < 90) return ST_HEAD * P(phi, 62, 72);
  if (phi < 130) return ST_HEAD - ST_HEAD * P(phi, 90, 100);
  if (phi < 166) return ST_OLD * P(phi, 130, 146);
  if (phi < 206) return ST_OLD + (ST_NEW - ST_OLD) * P(phi, 166, 178);
  if (phi < 278) return ST_NEW - ST_NEW * P(phi, 206, 224);
  if (phi < 293) return ST_HEAD * P(phi, 278, 285);
  return ST_HEAD - ST_HEAD * P(phi, 293, 302);
}
function headY(phi) {
  if (phi < 56) return SEAM;
  if (phi < 70) return SEAM + HL * P(phi, 56, 61);
  if (phi < 286) return SEAM + HL + (CRIB - SEAM - HL) * P(phi, 72, 78);
  if (phi < 302) return CRIB + (SEAM + HL - CRIB) * P(phi, 287, 292);
  return SEAM + HL - HL * P(phi, 302, 308);
}
function oldY(phi) {
  if (phi < 110) return SEAM;
  if (phi < 150) return SEAM + LIFT * P(phi, 110, 128);
  return SEAM + LIFT + (STAND - SEAM - LIFT) * P(phi, 150, 164);
}
function newY(phi) {
  if (phi < 190) return STAND;
  if (phi < 232) return STAND + (SEAM + LIFT - STAND) * P(phi, 190, 204);
  return SEAM + LIFT - LIFT * P(phi, 232, 256);
}
function mainLoad(phi) {
  if (phi < 56) return 0;
  if (phi < 90) return HEADW * P(phi, 56, 58) * (1 - P(phi, 76, 78));
  if (phi < 108) return 0;
  if (phi < 170) return OLDW * P(phi, 108, 111) * (1 - P(phi, 162, 164));
  if (phi < 186) return 0;
  if (phi < 270) return NEWW * P(phi, 188, 191) * (1 - P(phi, 254, 256));
  if (phi < 284) return 0;
  return HEADW * P(phi, 286, 288) * (1 - P(phi, 306, 308));
}
const headRig = (phi) => (phi >= 40 && phi < 80) || (phi >= 282 && phi < 340);
const bundleRig = (phi) => (phi >= 100 && phi < 168) || (phi >= 184 && phi < 262);
const gross = (phi) => (phi < 28 ? 0 : HB + (headRig(phi) ? RIGH : 0) + (bundleRig(phi) ? RIGB : 0) + mainLoad(phi));
const loadName = (phi) => (phi < 100 || phi >= 270 ? 'head' : phi < 170 ? 'old bundle' : 'new bundle');

export default {
  id: 'hter',
  meta: {
    pageTitle: 'Replacing a Topsoe HTER Tube Bundle',
    fig: 'Fig. 19',
    caption: 'Heavy lift · LR 11350 main boom · HTER tube bundle changed out, shell left in place',
    title: 'Changing an <em>HTER tube bundle</em> with an LR 11350',
    lede: 'A Topsoe HTER (heat exchange reformer) beside an autothermal reformer gets a new tube bundle. The refractory-lined pressure shell stays where it is: the top head is unbolted and set down, the catalyst is vacuumed out, the old bundle is pulled straight up by its tubesheet until the 15.5 m tubes clear the flange and stood in a stand, the new bundle is lowered in, fresh catalyst is loaded and the head is bolted back on. The HTER is a double-tube design: feed gas runs down through catalyst in the inner tubes and in the spaces between the concentric tubes, leaves at the bottom, mixes with the hotter ATR effluent and flows back up the annuli, heating the tubes, before the combined gas leaves for the waste heat boiler. HTER design from Topsoe\'s white paper "Integration of HTER in ammonia plants" and the Sasol Secunda start-up paper (HTER in parallel with an ATR since 2003). Crane figures from Mammoet\'s LR 11350 load chart (13.1 × 11 m crawler base, 30 to 90 m main boom, up to 340 t ballast). Vessel sizes, weights, radius, elevations and layout are illustrative, not from a real unit or load chart.',
    titleBlock: { title: 'HTER tube bundle change', dwg: 'HL-HTER-019', scale: 'NTS' },
    alt: 'Interactive 3D Liebherr LR 11350 crawler crane pulling the tube bundle out of a Topsoe HTER beside an autothermal reformer',
    layout: 'sheet',
  },
  cycle: 360,
  start: 2,
  phases: [
    { name: 'Set up the crane', nick: 'build', list: 'Set-up', short: 'SET-UP', key: 'Crawlers, ballast, boom up', color: C.setup,
      text: 'The LR 11350 is built on timber mats beside the HTER: crawlers and carbody on a 13.1 × 11 m base, the superstructure with up to 340 t of ballast, then the 66 m main boom, pinned out on the ground in a lane away from the plant and raised on its pendants. It slews round until the hook hangs 22 m out, over the centre of the HTER.' },
    { name: 'Open up', nick: 'open', list: 'Open', short: 'OPEN', key: 'Head off, catalyst out', color: C.open,
      text: 'The reformer is shut down, cooled and purged, and the feed spool on top of the head is already out. The head is slung from four lugs, the flange studs come out, and the head is lifted clear and set down on cribbing. A vacuum truck then sucks the spent catalyst out of the tubes so the bundle is as light as it can be. While the bundle is out, the HTER can be bypassed with a plug so the ATR keeps running.' },
    { name: 'Old bundle out', nick: 'out', list: 'Old out', short: 'OUT', key: 'Pull straight, slew, stand', color: C.out,
      text: 'A spreader frame is shackled to the lugs on the tubesheet, which carries the whole bundle. The bundle comes up slowly and dead straight, because the tubes and their support grids hang 15.5 m below the tubesheet inside the refractory bore and must not rub it. After a 17 m pull the tube ends clear the flange; the crane slews 90° and stands the old bundle in a stand that holds it by the tubesheet with the tubes hanging free.' },
    { name: 'New bundle in', nick: 'in', list: 'New in', short: 'IN', key: 'Pick, slew, lower into the shell', color: C.in,
      text: 'The new bundle, made in metal-dusting-resistant alloy, waits upright in its own stand. The crane picks it up, lifts it until the tube ends clear the shell, slews back and lowers it into the bore with guides until the tubesheet seats on the shell flange. The ATR, waste heat boiler and pipe rack are on the far side and are never swung over.' },
    { name: 'Close up', nick: 'close', list: 'Close', short: 'CLOSE', key: 'Catalyst in, head on, bolt up', color: C.close,
      text: 'Fresh reforming catalyst is loaded into the tubes and the annular spaces, evenly so every tube gets the same pressure drop. The crane fetches the head from its cribbing and sets it on the flange, the studs are tightened in a cross pattern to a set load, and the feed spool goes back in before the reformer is brought back on line.' },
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
  gauge: { max: 200, minor: 10, major: 50, red: 200, label: 'HOOK LOAD', unit: 't gross', value: (s) => gross(s.phi[0]), readout: (v) => v.toFixed(0) },
  plot: { label: 'Load on the hook through the job', x: (phi) => phi / 360, y: (phi) => mainLoad(phi), yUnit: 't', xTicks: ['set-up', 'old out', 'new in'], yMin: 140 },
  chart: { label: 'Procedure', note: 'Drag to scrub. The plot is the head or bundle alone; the gauge adds the hook block and rigging. No load-chart capacity is shown: the 22 m / 66 m duty is illustrative.', markers: S.filter((s) => !PH.includes(s.a)).map((s) => ({ at: s.a, kind: 'tick' })) },
  layers: [{ key: 'real', label: 'Shaded', on: true }, { key: 'cut', label: 'Cutaway', on: true }, { key: 'ropes', label: 'Ropes', on: true }, { key: 'radius', label: 'Working radius', on: true }],
  actions: [
    { label: 'Jump to the bundle pull', run: () => window.__sheet?.jumpTo(124, 0) },
  ],
  view: { target: [1.4, 2.3, 0.7], dir: [-0.8, 0.36, 0.6], radius: 3.9, radiusFigure: 3.7, radiusCompact: 4.6, minDist: 2, maxDist: 50,
    box: [[-1.6, 0, -1.9], [3.8, 7.0, 2.6]] },
  compactCallouts: [3, 5, 7, 8, 10, 13],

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
    const OLD = toon('#8f8a84', DS), OLDT = toon('#7d7872'), NEW = toon('#e3e8ee', DS), NEWT = toon('#cfd6df'), SLING = toon('#39404c');
    const CAT = toon('#b98a4a', DS), TRUCK = toon('#3f7fbf'), HOSE = toon('#2b2f36');

    // ================= ground =================
    const mats = new THREE.Group(); root.add(mats);
    mats.add(part(mergeG(Array.from({ length: 16 }, (_, i) => box(1.0, 0.25, 14.5, -8.1 + i * 1.08, 0.125, 0))), MAT, { edges: 20 }));
    root.add(part(box(44, 0.12, 34, R + 6, 0.06, -6), CONC, { edges: false }));

    // ================= undercarriage (13.1 x 11 m crawler base) =================
    const under = new THREE.Group(); root.add(under);
    const tracks = new THREE.Group(); under.add(tracks);
    const TRK = { half: 5.75, r: 0.8, yc: 1.05, w: 1.8 };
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
    for (const z of [4.6, -4.6]) {                               // 11 m over the tracks, 1.8 m shoes (shoe width illustrative)
      tracks.add(part(shoeGeo(z), DARK, { edges: 25 }));
      tracks.add(part(box(2 * TRK.half, 1.0, TRK.w * 0.7, 0, TRK.yc + 0.25, z), YEL2));
      tracks.add(part(mergeG([cylZ(TRK.r - 0.05, TRK.w * 0.8, TRK.half, TRK.yc + 0.25, z, 24), cylZ(TRK.r - 0.05, TRK.w * 0.8, -TRK.half, TRK.yc + 0.25, z, 24)]), GREY, { edges: 30 }));
      tracks.add(part(mergeG(Array.from({ length: 8 }, (_, i) => cylZ(0.26, TRK.w * 0.86, -4.9 + i * 1.4, TRK.yc - 0.2, z, 12))), GREY, { edges: false }));
    }
    const carbody = new THREE.Group(); under.add(carbody);
    carbody.add(part(box(5.6, 1.4, 4.6, 0, 1.8, 0), YEL2), part(mergeG([box(2.2, 1.0, 10.4, 1.8, 1.6, 0), box(2.2, 1.0, 10.4, -1.8, 1.6, 0)]), YEL2));
    under.add(part(cylY(2.5, 2.5, 2.9, 48), DARK, { edges: 25 }));

    // ================= slewing part =================
    const sl = new THREE.Group(); root.add(sl);
    const upper = new THREE.Group(); sl.add(upper);
    upper.add(part(box(11.6, 1.4, 4.8, -3.0, 3.6, 0), YEL));
    upper.add(part(mergeG([box(1.8, 2.0, 0.8, FOOT[0], FOOT[1], 1.8), box(1.8, 2.0, 0.8, FOOT[0], FOOT[1], -1.8)]), YEL2));
    upper.add(part(box(3.8, 2.3, 1.8, -4.8, 5.4, -1.45), YEL));                                      // engine house
    upper.add(part(mergeG(Array.from({ length: 6 }, (_, i) => box(0.06, 1.6, 0.08, -6.2 + i * 0.32, 5.4, -2.37))), DARK, { edges: false, outline: false }));
    upper.add(part(cylY(0.16, 6.5, 7.6, 10).translate(-3.5, 0, -1.7), DARK, { edges: false }));
    upper.add(part(box(2.2, 2.2, 1.6, 0.6, 5.4, 3.1), WHITE), part(mergeG([box(0.05, 1.1, 1.3, 1.72, 5.7, 3.1), box(1.7, 1.1, 0.05, 0.7, 5.7, 3.92)]), GLASS, { edges: false }));   // cab
    for (const x of [-0.9, -2.5]) upper.add(part(cylZ(0.65, 2.4, x, 4.95, 0.2, 24), DARK, { edges: 30 }));                // winches
    upper.add(part(mergeG([box(11, 0.06, 0.7, -3.2, 4.35, 2.75), box(11, 0.05, 0.05, -3.2, 5.3, 3.08)]), GREY, { edges: false }));
    upper.add(part(box(5.0, 0.5, 5.0, -9.0, 4.55, 0), YEL2));                                         // ballast carrier
    const cw = new THREE.Group(); upper.add(cw);                     // 340 t ballast, 12 plates (plate size illustrative)
    cw.add(part(mergeG([0, 1, 2, 3, 4, 5].flatMap((j) => [box(2.3, 0.6, 4.8, -7.9, 5.12 + j * 0.62, 0), box(2.3, 0.6, 4.8, -10.3, 5.12 + j * 0.62, 0)])), BAL, { edges: 20 }));
    // A-frame (gantry)
    upper.add(part(mergeG([beam(V3(-3.2, 4.3, 2.0), V3(AF[0], AF[1], 0.6), 0.42), beam(V3(-3.2, 4.3, -2.0), V3(AF[0], AF[1], -0.6), 0.42), beam(V3(-7.2, 4.3, 2.0), V3(AF[0], AF[1], 0.6), 0.42), beam(V3(-7.2, 4.3, -2.0), V3(AF[0], AF[1], -0.6), 0.42), box(0.8, 0.8, 2.0, AF[0], AF[1], 0)]), YEL2, { edges: false }));
    const bridle = new THREE.Group(); upper.add(bridle);
    bridle.add(part(box(0.9, 0.7, 3.0, 0, 0, 0), YEL2));
    // main boom
    const boom = new THREE.Group(); upper.add(boom);
    boom.position.set(FOOT[0], FOOT[1], 0);
    boom.add(part(lattice(BOOM, 3.0, 3.2, 0, { panel: 3.6, endIn: 6, endTo: 0.45, endOut: 3, chord: 0.32 }), YEL, { edges: false }));
    boom.add(part(box(2.4, 2.0, 3.2, BOOM + 0.6, 0, 0), YEL2));
    boom.add(part(mergeG(Array.from({ length: 5 }, (_, k) => cylZ(0.9, 0.18, BOOM + 1.6, -0.4, -0.9 + k * 0.45, 24))), DARK, { edges: false }));
    // hook block
    const hook = new THREE.Group(); sl.add(hook);
    hook.add(part(box(1.4, 2.4, 1.7, 0, 1.9, 0), RED));
    hook.add(part(mergeG(Array.from({ length: 3 }, (_, k) => cylZ(0.8, 0.14, 0, 2.8, -0.45 + k * 0.45, 22))), DARK, { edges: false }));
    hook.add(part(mergeG([cylY(0.2, 0.2, 0.8, 12), new THREE.TorusGeometry(0.45, 0.18, 10, 24, Math.PI * 1.45).rotateZ(Math.PI * 0.78).translate(0, -0.2, 0)]), DARK, { edges: false }));
    const pendants = [1.2, -1.2].map(() => mkRod(upper, 0.12, GREY, 8));

    // ================= HTER pressure shell (stays) =================
    const PHC = 5.36, HW = 0.85, CUT0 = PHC + HW, CUTL = Math.PI * 2 - 2 * HW;        // cutaway opening faces the default camera
    const hter = new THREE.Group(); root.add(hter); hter.position.set(R, 0, 0);
    hter.add(part(lathe([[RSH - 0.12, 0], [RSH, 0], [RSH, 3.2], [RSH - 0.12, 3.2], [RSH - 0.12, 0]]), DARK, { edges: 40 }));   // skirt
    hter.add(part(lathe([[RSH - 0.6, 0], [RSH + 0.5, 0], [RSH + 0.5, 0.4], [RSH - 0.6, 0.4]]), DARK, { edges: 40 }));
    hter.add(part(box(0.3, 2.0, 1.4, -RSH + 0.05, 1.4, 0), DARK, { edges: 30 }));
    const shPts = [[0.01, 2.6], [1.2, 2.75], [2.0, 3.2], [RSH, 4.0], [RSH, SEAM - 0.45], [RF, SEAM - 0.45], [RF, SEAM], [RIN, SEAM]];
    const shFull = new THREE.Group(), shCut = new THREE.Group(); hter.add(shFull, shCut);
    shFull.add(part(lathe(shPts), SHELL, { edges: 40 }));
    shCut.add(part(lathe(shPts, 56, CUT0, CUTL), SHELL, { edges: 40 }), part(lathe([[0.01, 3.0], [1.3, 3.15], [RIN, 4.3], [RIN, SEAM - 0.1]], 56, CUT0, CUTL), REFR, { edges: false }));
    // nozzles: ATR effluent in near the bottom (towards +x), combined outlet near the top (towards -z)
    const NIN = 5.6, NOUT = SEAM - 3.5;
    hter.add(part(mergeG([new THREE.CylinderGeometry(0.75, 0.75, 1.4, 22).rotateZ(Math.PI / 2).translate(RSH + 0.5, NIN, 0), new THREE.CylinderGeometry(0.65, 0.65, 1.6, 22).rotateX(Math.PI / 2).translate(0, NOUT, -RSH - 0.6)]), SHELL, { edges: 30 }));
    // platforms on the plant side (z < 0), ladder
    for (const [y, r0] of [[12, RSH], [SEAM - 1.6, RF]]) { const pr = platform(0, 0, r0 + 0.35, r0 + 1.6, y, 0.15, 3.0); hter.add(part(pr.plat, GRATE, { edges: 30 }), part(pr.rail, RAIL, { edges: false, outline: false })); }
    hter.add(part(ladder((RSH + 0.8) * Math.cos(2.8), -(RSH + 0.8) * Math.sin(2.8), 0.4, SEAM - 1.6, Math.cos(2.8), -Math.sin(2.8)), RAIL, { edges: false, outline: false }));
    // flange studs (removed and refitted)
    const studs = [];
    for (let k = 0; k < NB; k++) { const a = k / NB * Math.PI * 2, m = part(mergeG([cylY(0.06, SEAM - 0.75, SEAM + 0.75, 6), cylY(0.11, SEAM - 0.7, SEAM - 0.5, 6), cylY(0.11, SEAM + 0.45, SEAM + 0.65, 6)]).translate((RF - 0.2) * Math.cos(a), 0, (RF - 0.2) * Math.sin(a)), DARK, { edges: false, outline: false }); hter.add(m); studs.push(m); }

    // ================= top head (lifted off and set back) =================
    const head = new THREE.Group(); root.add(head);
    const hPts = [[RIN, 0], [RF, 0], [RF, 0.45], [RSH, 0.45], [RSH, 0.8]];
    for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.acos(0.5 / RSH); hPts.push([RSH * Math.cos(a), 0.8 + 0.5 * RSH * Math.sin(a)]); }
    const htop = 0.8 + 0.5 * RSH * Math.sin(Math.acos(0.5 / RSH));
    const hdFull = new THREE.Group(), hdCut = new THREE.Group(); head.add(hdFull, hdCut);
    hdFull.add(part(lathe(hPts), SHELL, { edges: 40 }));
    hdCut.add(part(lathe(hPts, 56, CUT0, CUTL), SHELL, { edges: 40 }), part(lathe([[RIN, 0.45], [RIN, 0.85], [1.4, 1.65], [0.6, 1.85]], 56, CUT0, CUTL), REFR, { edges: false }));
    head.add(part(mergeG([cylY(0.5, htop - 0.3, htop + 1.5, 24), cylY(0.75, htop + 1.5, htop + 1.75, 24)]), SHELL, { edges: 30 }));     // feed inlet nozzle
    const LUG_R = 1.7, LUG_Y = 0.8 + 0.5 * Math.sqrt(RSH * RSH - LUG_R * LUG_R);
    for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + k * Math.PI / 2; head.add(part(box(0.3, 0.8, 0.7, 0, 0, 0).rotateY(-a).translate(LUG_R * Math.cos(a), LUG_Y + 0.3, -LUG_R * Math.sin(a)), DARK, { edges: 30 })); }
    const c4 = (r) => [0, 1, 2, 3].map((k) => { const a = Math.PI / 4 + k * Math.PI / 2; return [r * Math.cos(a), -r * Math.sin(a)]; });
    const headSlings = part(mergeG(c4(LUG_R).map(([x, z]) => beam(V3(x, LUG_Y + 0.6, z), V3(0, HKH - 0.4, 0), 0.12, true))), SLING, { edges: false });
    head.add(headSlings);

    // ================= tube bundles: old and new =================
    function makeBundle(tsMat, tubeMat) {
      const g = new THREE.Group(); root.add(g);
      g.add(part(mergeG([cylY(RTS, 0, 0.5, 48), cylY(RTS - 0.25, 0.5, 0.75, 48)]), tsMat, { edges: 40 }));   // tubesheet
      const tubes = [], grids = [], pitch = 0.4;
      for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) {
        const x = (i + (j % 2 ? 0.5 : 0)) * pitch, z = j * pitch * 0.866;
        if (Math.hypot(x, z) > RTB) continue;
        tubes.push(cylY(0.085, -BL + 0.2, 0, 8).translate(x, 0, z), new THREE.SphereGeometry(0.085, 8, 4, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).translate(x, -BL + 0.2, z));
      }
      for (const y of [-3.5, -7, -10.5, -14]) {
        grids.push(new THREE.TorusGeometry(RGR - 0.08, 0.08, 6, 48).rotateX(Math.PI / 2).translate(0, y, 0));
        for (const a of [0, Math.PI / 3, -Math.PI / 3]) grids.push(box(2 * RGR - 0.2, 0.12, 0.08, 0, y, 0).rotateY(a));
      }
      grids.push(...[0, 1, 2, 3].map((k) => { const a = k * Math.PI / 2; return box(0.1, BL - 0.6, 0.1, (RGR - 0.1) * Math.cos(a), -BL / 2 - 0.2, (RGR - 0.1) * Math.sin(a)); }));   // tie rods
      g.add(part(mergeG(tubes), tubeMat, { edges: false }));
      g.add(part(mergeG(grids), DARK, { edges: false }));
      const L4 = c4(1.1);
      g.add(part(mergeG(L4.map(([x, z]) => box(0.3, 0.6, 0.7, x, 0.95, z))), DARK, { edges: 30 }));                 // tubesheet lifting lugs
      const sp = new THREE.Group(); g.add(sp);
      const fr = []; for (let k = 0; k < 4; k++) { const [x0, z0] = L4[k], [x1, z1] = L4[(k + 1) % 4]; fr.push(beam(V3(x0, 5, z0), V3(x1, 5, z1), 0.5)); }
      sp.add(part(mergeG(fr), WHITE));
      sp.add(part(mergeG(L4.flatMap(([x, z]) => [beam(V3(x, 1.25, z), V3(x, 4.75, z), 0.12, true), beam(V3(x, 5.25, z), V3(0, HKB - 0.4, 0), 0.12, true)])), SLING, { edges: false }));
      return { g, sp };
    }
    const oldB = makeBundle(OLD, OLDT), newB = makeBundle(NEW, NEWT);
    // catalyst bed shown in the cutaway (inside the old bundle until it is vacuumed out, then in the new one after loading)
    const catOld = part(lathe([[0.01, -BL + 0.4], [RTB + 0.05, -BL + 0.4], [RTB + 0.05, -0.3], [0.01, -0.3]], 40, CUT0 + 0.2, CUTL - 0.4), CAT, { edges: false });
    const catNew = part(lathe([[0.01, -BL + 0.4], [RTB + 0.05, -BL + 0.4], [RTB + 0.05, -0.3], [0.01, -0.3]], 40, CUT0 + 0.2, CUTL - 0.4), CAT, { edges: false });
    oldB.g.add(catOld); newB.g.add(catNew);

    // bundle stands and head cribbing
    const slewPos = (deg) => V3(R * Math.cos(deg * D2R), 0, -R * Math.sin(deg * D2R));
    function stand(p) {
      const s = new THREE.Group(); root.add(s); s.position.copy(p);
      const legs = [], lp = (k, y) => { const a = k / 8 * Math.PI * 2 + Math.PI / 8; return V3(2.7 * Math.cos(a), y, 2.7 * Math.sin(a)); };
      for (let k = 0; k < 8; k++) { const q = lp(k, 0); legs.push(cylY(0.22, 0.3, STAND - 0.3, 10).translate(q.x, 0, q.z), box(1.0, 0.3, 1.0, q.x, 0.15, q.z)); for (const [y0, y1] of [[0.6, 5.5], [5.5, 10.5], [10.5, STAND - 0.6]]) legs.push(beam(lp(k, y0), lp(k + 1, y1), 0.12, true), beam(lp(k + 1, y0), lp(k, y1), 0.12, true)); }
      s.add(part(mergeG(legs), STRUC, { edges: 30 }));
      s.add(part(mergeG([lathe([[1.85, STAND - 0.4], [2.9, STAND - 0.4], [2.9, STAND], [1.85, STAND], [1.85, STAND - 0.4]], 40), ...[5.5, 10.5].map((y) => new THREE.TorusGeometry(2.7, 0.12, 6, 40).rotateX(Math.PI / 2).translate(0, y, 0))]), STRUC, { edges: 30 }));
      return s;
    }
    const standOld = stand(slewPos(ST_OLD)), standNew = stand(slewPos(ST_NEW));
    const hp = slewPos(ST_HEAD), crib = new THREE.Group(); root.add(crib); crib.position.copy(hp);
    crib.add(part(mergeG([-1.6, 0, 1.6].flatMap((x) => [box(0.35, 0.3, 5.0, x, 0.15, 0)]).concat([-1.9, -0.6, 0.6, 1.9].map((z) => box(5.0, 0.3, 0.35, 0, 0.45, z)))), MAT, { edges: 20 }));
    crib.add(part(lathe([[RIN, 0.6], [RF + 0.1, 0.6], [RF + 0.1, CRIB], [RIN, CRIB], [RIN, 0.6]], 40), MAT, { edges: 30 }));

    // ================= ATR beside the HTER =================
    const atr = new THREE.Group(); root.add(atr); atr.position.set(ATR[0], 0, ATR[1]);
    const AR = 3.0;
    const aPts = [[0.01, 3.4], [1.6, 3.6], [2.6, 4.2], [AR, 5.2], [AR, 20.5], [2.6, 21.6], [1.6, 22.2], [0.9, 22.4], [0.9, 24.0], [1.3, 24.0], [1.3, 24.4], [0.01, 24.4]];
    const aFull = new THREE.Group(), aCut = new THREE.Group(); atr.add(aFull, aCut);
    aFull.add(part(lathe(aPts), SHELL, { edges: 40 }));
    aCut.add(part(lathe(aPts, 56, CUT0, CUTL), SHELL, { edges: 40 }), part(lathe([[0.01, 3.9], [1.6, 4.05], [AR - 0.45, 5.3], [AR - 0.45, 20.3], [1.5, 21.7], [0.6, 21.9]], 56, CUT0, CUTL), REFR, { edges: false }),
      part(lathe([[0.01, 6.4], [AR - 0.5, 6.4], [AR - 0.5, 11.5], [0.01, 11.5]], 48, CUT0 + 0.15, CUTL - 0.3), CAT, { edges: false }));    // catalyst bed
    atr.add(part(lathe([[AR - 0.12, 0], [AR, 0], [AR, 4.6], [AR - 0.12, 4.6], [AR - 0.12, 0]]), DARK, { edges: 40 }));
    atr.add(part(lathe([[AR - 0.6, 0], [AR + 0.5, 0], [AR + 0.5, 0.4], [AR - 0.6, 0.4]]), DARK, { edges: 40 }));
    // burner on top: gas/steam and oxygen lines down to the rack
    const bz = [V3(0, 24.4, 0), V3(0, 25.6, 0), V3(0, 25.6, -6), V3(0, 25.6, RACK.z), V3(0, 10.3, RACK.z)];
    atr.add(part(mergeG([...bz.slice(0, -1).map((a, i) => beam(a, bz[i + 1], 0.9, true)), ...[1, 3].map((i) => new THREE.SphereGeometry(0.45, 12, 8).translate(bz[i].x, bz[i].y, bz[i].z)),
      beam(V3(0.9, 23.2, 0), V3(2.4, 23.2, 0), 0.5, true), beam(V3(2.4, 23.2, 0), V3(2.4, 23.2, RACK.z), 0.5, true), beam(V3(2.4, 23.2, RACK.z), V3(2.4, 10.3, RACK.z), 0.5, true)]), PIPE, { edges: 30 }));
    for (const [y, r0] of [[13, AR], [20.8, AR]]) { const pr = platform(0, 0, r0 + 0.35, r0 + 1.6, y, -0.6, 2.6); atr.add(part(pr.plat, GRATE, { edges: 30 }), part(pr.rail, RAIL, { edges: false, outline: false })); }
    atr.add(part(ladder((AR + 0.8) * Math.cos(0.3), -(AR + 0.8) * Math.sin(0.3), 0.4, 20.8, Math.cos(0.3), -Math.sin(0.3)), RAIL, { edges: false, outline: false }));
    // ATR effluent transfer line into the HTER bottom (refractory lined)
    const plant = new THREE.Group(); root.add(plant);
    plant.add(part(mergeG([beam(V3(R + RSH + 1.1, NIN, 0), V3(ATR[0] - AR - 0.2, NIN, 0), 1.6, true), new THREE.CylinderGeometry(0.75, 0.75, 1.2, 22).rotateZ(Math.PI / 2).translate(ATR[0] - AR - 0.3, NIN, 0)]), WHITE, { edges: 30 }));
    plant.add(part(mergeG([box(0.5, NIN - 0.8, 0.5, (R + ATR[0]) / 2, (NIN - 0.8) / 2, 1.0), box(0.5, NIN - 0.8, 0.5, (R + ATR[0]) / 2, (NIN - 0.8) / 2, -1.0), box(0.5, 0.4, 2.6, (R + ATR[0]) / 2, NIN - 0.9, 0)]), STRUC, { edges: 30 }));
    // combined outlet: HTER shell -> waste heat boiler
    const ol = [V3(R, NOUT, -RSH - 1.4), V3(R, NOUT, -6.8), V3(R, WHB.y + WHB.r + 2.0, -6.8), V3(R, WHB.y + WHB.r + 2.0, WHB.z), V3(R, WHB.y + WHB.r, WHB.z)];
    plant.add(part(mergeG([...ol.slice(0, -1).map((a, i) => beam(a, ol[i + 1], 1.3, true)), ...ol.slice(1, -2).map((p) => new THREE.SphereGeometry(0.65, 14, 10).translate(p.x, p.y, p.z))]), WHITE, { edges: 30 }));
    // waste heat boiler (horizontal) on saddles, steam drum above
    plant.add(part(mergeG([new THREE.CylinderGeometry(WHB.r, WHB.r, WHB.x1 - WHB.x0, 36).rotateZ(Math.PI / 2).translate((WHB.x0 + WHB.x1) / 2, WHB.y, WHB.z), new THREE.SphereGeometry(WHB.r, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2).rotateZ(Math.PI / 2).translate(WHB.x0, WHB.y, WHB.z), new THREE.SphereGeometry(WHB.r, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2).rotateZ(-Math.PI / 2).translate(WHB.x1, WHB.y, WHB.z)]), SHELL, { edges: 30 }));
    plant.add(part(mergeG([WHB.x0 + 3, WHB.x1 - 3].map((x) => box(1.0, WHB.y - 0.6, 2.4, x, (WHB.y - 0.6) / 2, WHB.z))), CONC, { edges: 30 }));
    plant.add(part(mergeG([new THREE.CylinderGeometry(0.9, 0.9, 9, 28).rotateZ(Math.PI / 2).translate((WHB.x0 + WHB.x1) / 2 + 2, WHB.y + 5.2, WHB.z), ...[-3, 0, 3].map((d) => cylY(0.25, WHB.y + WHB.r - 0.1, WHB.y + 4.4, 10).translate((WHB.x0 + WHB.x1) / 2 + 2 + d, 0, WHB.z))]), PIPE, { edges: 30 }));
    plant.add(part(mergeG([-3.5, 3.5].map((d) => box(0.4, WHB.y + 4.3, 0.4, (WHB.x0 + WHB.x1) / 2 + 2 + d, (WHB.y + 4.3) / 2, WHB.z - 1.3))), STRUC, { edges: 30 }));
    // feed line to the HTER head: spool removed, blind flange on the open end
    const FYL = SEAM + 6.2;
    const fl = [V3(R, FYL, -4.6), V3(R, FYL, RACK.z), V3(R, 10.3, RACK.z)];
    plant.add(part(mergeG([...fl.slice(0, -1).map((a, i) => beam(a, fl[i + 1], 0.9, true)), new THREE.SphereGeometry(0.45, 12, 8).translate(fl[1].x, fl[1].y, fl[1].z)]), PIPE, { edges: 30 }));
    plant.add(part(new THREE.CylinderGeometry(0.75, 0.75, 0.25, 22).rotateX(Math.PI / 2).translate(R, FYL, -4.55), DARK, { edges: 30 }));
    plant.add(part(mergeG([box(0.4, FYL - 0.5, 0.4, R + 0.9, (FYL - 0.5) / 2, -8.5), box(0.4, FYL - 0.5, 0.4, R - 0.9, (FYL - 0.5) / 2, -8.5), box(2.2, 0.4, 0.4, R, FYL - 0.6, -8.5), box(2.2, 0.3, 0.3, R, 12, -8.5)]), STRUC, { edges: 30 }));
    // spool (shown on the head before it comes off and after it is back)
    const spool = part(mergeG([beam(V3(R, SEAM + htop + 1.75, 0), V3(R, FYL, 0), 0.9, true), beam(V3(R, FYL, 0), V3(R, FYL, -4.45), 0.9, true), new THREE.SphereGeometry(0.45, 12, 8).translate(R, FYL, 0)]), PIPE, { edges: 30 });
    plant.add(spool);

    // ================= pipe rack and stair tower =================
    const rk = [], rp = [];
    for (let x = RACK.x0; x <= RACK.x1; x += 6) { for (const dz of [-1.6, 1.6]) rk.push(box(0.45, 10.6, 0.45, x, 5.3, RACK.z + dz)); for (const y of [7, 10]) rk.push(box(0.4, 0.4, 3.6, x, y, RACK.z)); }
    for (const y of [7, 10]) for (const dz of [-1.6, 1.6]) rk.push(box(RACK.x1 - RACK.x0, 0.35, 0.35, (RACK.x0 + RACK.x1) / 2, y, RACK.z + dz));
    for (const [y, z, r] of [[7.6, -1.0, 0.4], [7.6, 0.1, 0.3], [7.5, 1.0, 0.25], [10.6, -1.0, 0.45], [10.55, 0, 0.35], [10.5, 1.0, 0.3]]) rp.push(new THREE.CylinderGeometry(r, r, RACK.x1 - RACK.x0 + 2, 16).rotateZ(Math.PI / 2).translate((RACK.x0 + RACK.x1) / 2, y, RACK.z + z));
    plant.add(part(mergeG(rk), STRUC, { edges: 30 }), part(mergeG(rp), PIPE, { edges: false }));
    const TW = [R + 5.0, -5.8], tw = [], tg = [], trl = [];
    for (const [dx, dz] of [[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]]) tw.push(box(0.4, SEAM - 1.2, 0.4, TW[0] + dx, (SEAM - 1.2) / 2, TW[1] + dz));
    for (const y of [6, 12, 17, SEAM - 1.6]) { tg.push(box(3.4, 0.1, 3.4, TW[0], y, TW[1])); for (const dz of [-1.5, 1.5]) tw.push(box(3.2, 0.3, 0.3, TW[0], y - 0.2, TW[1] + dz)); trl.push(box(3.4, 0.06, 0.06, TW[0], y + 1.1, TW[1] - 1.7)); }
    for (let i = 0; i < 4; i++) { const y0 = [0, 6, 12, 17][i], y1 = [6, 12, 17, SEAM - 1.6][i], f = i % 2 ? 1 : -1; tw.push(beam(V3(TW[0] - 1.3 * f, y0 + 0.2, TW[1] + 1.0), V3(TW[0] + 1.3 * f, y1, TW[1] + 1.0), 0.25)); }   // stair flights
    tg.push(box(1.2, 0.1, 2.4, R + 3.2, SEAM - 1.6, -4.4), box(1.6, 0.1, 1.4, R + 6.8, 20.8, -3.6), box(1.4, 0.1, 1.4, R + 6.8, 12, -4.6));   // bridges to the HTER and ATR
    plant.add(part(mergeG(tw), STRUC, { edges: 30 }), part(mergeG(tg), GRATE, { edges: false }), part(mergeG(trl), RAIL, { edges: false, outline: false }));

    // ================= vacuum truck for catalyst out / loading hopper for catalyst in =================
    const truck = new THREE.Group(); root.add(truck); truck.position.set(31, 0, 12); truck.rotation.y = -0.927;
    truck.add(part(mergeG([box(9.5, 0.8, 2.4, 0, 1.2, 0)]), DARK, { edges: 30 }), part(box(2.2, 2.4, 2.4, 4.4, 2.6, 0), TRUCK), part(new THREE.CylinderGeometry(1.15, 1.15, 6.2, 28).rotateZ(Math.PI / 2).translate(-1.2, 2.9, 0), TRUCK, { edges: 30 }));
    truck.add(part(mergeG([-3.6, -2.4, 2.6, 4.4].flatMap((x) => [cylZ(0.5, 0.4, x, 0.55, 1.15, 16), cylZ(0.5, 0.4, x, 0.55, -1.15, 16)])), HOSE, { edges: false }));
    const hoses = [0, 1, 2].map(() => mkRod(root, 0.16, HOSE, 8));
    const hosePts = [V3(28.6, 3.6, 8.8), V3(R + 2.6, SEAM + 2.0, 2.8), V3(R + 0.8, SEAM + 1.4, 0.6), V3(R + 0.4, SEAM + 0.2, 0.2)];
    hoses.forEach((m, k) => rod(m, hosePts[k], hosePts[k + 1]));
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
    const arcPts = []; for (let k = 0; k <= 96; k++) { const a = k / 96 * Math.PI / 2; arcPts.push(V3(R * Math.cos(a), 0.4, R * Math.sin(a))); }
    const arc = new THREE.Line(new THREE.BufferGeometry().setFromPoints(arcPts), new THREE.LineDashedMaterial({ color: 0x2f7de1, dashSize: 1.2, gapSize: 0.8 }));
    arc.computeLineDistances(); root.add(arc);
    // ================= shaded (realistic) mode =================
    const sun = scene.children.find((o) => o.isDirectionalLight);
    const hemi = scene.children.find((o) => o.isHemisphereLight);
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    sun.shadow.mapSize.set(4096, 4096);
    Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 0.5, far: 80 });
    sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.04;
    sun.target.position.set(1.4, 0, 0.4); scene.add(sun.target);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.22 }));
    ground.receiveShadow = true; ground.position.y = 0.001; scene.add(ground);
    const site = new THREE.Mesh(new THREE.CircleGeometry(5.5, 64).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xd9d3c7, roughness: 1, transparent: true, opacity: 0.55 }));
    site.position.set(1.4, -0.002, 0.6); site.receiveShadow = true; scene.add(site);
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
      sun.castShadow = on; ground.visible = on; site.visible = false;
      sun.intensity = on ? 2.6 : 2.2; hemi.intensity = on ? 1.1 : 1.5;
      sun.position.set(on ? -6 : -4, on ? 16 : 8, on ? 9 : 6);
    }

    // ---------- pose ----------
    const tmp = V3(0, 0, 0);
    const show = { ropes: true, radius: true, real: true, cut: true };
    function setCut() {
      shFull.visible = !show.cut; shCut.visible = show.cut; hdFull.visible = !show.cut; hdCut.visible = show.cut;
      aFull.visible = !show.cut; aCut.visible = show.cut;
      catOld.visible = show.cut && state.phi[0] < 84; catNew.visible = show.cut && state.phi[0] >= 270;
    }
    function pose() {
      const phi = state.phi[0];
      tracks.position.y = (1 - P(phi, 0, 8)) * 6;
      carbody.position.y = (1 - P(phi, 3, 10)) * 6;
      upper.visible = phi >= 10; upper.position.y = (1 - P(phi, 10, 16)) * 8;
      cw.visible = phi >= 15; cw.position.y = (1 - P(phi, 15, 22)) * 6;
      boom.visible = phi >= 20;
      const b = boomAng(phi) * D2R;
      boom.rotation.z = b;
      const bp = (x, y, z = 0) => V3(FOOT[0] + x * Math.cos(b) - y * Math.sin(b), FOOT[1] + x * Math.sin(b) + y * Math.cos(b), z);
      const tip = bp(BOOM + 1.6, -0.4), bh = bp(BOOM + 0.6, 1.0);
      const bdir = bh.clone().sub(V3(AF[0], AF[1], 0)).normalize(), br = V3(AF[0], AF[1], 0).addScaledVector(bdir, 7);
      bridle.position.copy(br); bridle.rotation.z = Math.atan2(bdir.y, bdir.x); bridle.visible = boom.visible;
      sl.rotation.y = slew(phi) * D2R;
      pendants.forEach((m, k) => { rod(m, br.clone().setZ(k ? -1.2 : 1.2), bh.clone().setZ(k ? -1.2 : 1.2)); m.visible = boom.visible; });

      // head, bundles
      const hs = phi < 56 ? 0 : phi < 80 ? slew(phi) : phi < 286 ? ST_HEAD : phi < 310 ? slew(phi) : 0;
      const hpos = slewPos(hs); head.position.set(hpos.x, headY(phi), hpos.z);
      headSlings.visible = headRig(phi);
      const op = phi < 130 ? slewPos(0) : slewPos(slew(Math.min(phi, 150))), np = phi < 206 ? slewPos(ST_NEW) : slewPos(slew(Math.min(phi, 232)));
      oldB.g.position.set(op.x, oldY(phi), op.z); oldB.sp.visible = phi >= 100 && phi < 168;
      newB.g.position.set(np.x, newY(phi), np.z); newB.sp.visible = phi >= 184 && phi < 262;
      oldB.g.visible = true;
      spool.visible = phi < 34 || phi >= 348;
      const nOff = phi >= 46 && phi < 310 ? Math.ceil(P(phi, 47, 55) * NB) : phi >= 310 && phi < 336 ? NB - Math.ceil(P(phi, 312, 332) * NB) : 0;
      studs.forEach((m, k) => { m.visible = k >= nOff; });
      const hoseOn = (phi >= 80 && phi < 90) || (phi >= 262 && phi < 278);
      hoses.forEach((m) => { m.visible = hoseOn; });
      truck.visible = (phi >= 76 && phi < 94) || (phi >= 258 && phi < 282);
      setCut();
      // hook (slewing frame)
      const HI = Math.min(tip.y - 6, SEAM + LIFT + HKB);
      let hy;
      if (phi < 38) hy = Math.max(tip.y - 12, 3);
      else if (phi < 46) hy = (tip.y - 12) + (SEAM + HKH - tip.y + 12) * P(phi, 38, 44);
      else if (phi < 80) hy = headY(phi) + HKH;
      else if (phi < 96) hy = CRIB + HKH + (HI - CRIB - HKH) * P(phi, 78, 84);
      else if (phi < 166) hy = phi < 108 ? HI + (SEAM + HKB - HI) * P(phi, 100, 105) : oldY(phi) + HKB;
      else if (phi < 184) hy = STAND + HKB + (HI - STAND - HKB) * P(phi, 166, 170) + (STAND + HKB - HI) * P(phi, 178, 184);
      else if (phi < 258) hy = newY(phi) + HKB;
      else if (phi < 286) hy = SEAM + HKB + (HI - SEAM - HKB) * P(phi, 258, 262) + (CRIB + HKH - HI) * P(phi, 281, 286);
      else if (phi < 336) hy = headY(phi) + HKH;
      else hy = SEAM + HKH + (HI - SEAM - HKH) * P(phi, 336, 350);
      hy = Math.min(hy, tip.y - 4.5);
      const hx = phi < 38 ? tip.x : R + (tip.x - R) * (1 - P(phi, 32, 38));
      hook.position.set(hx, hy, 0); hook.visible = phi >= 28;
      // ropes
      const segs = [];
      if (show.ropes && boom.visible) {
        for (let k = 0; k < 6; k++) { const z = -1.0 + k * 0.4; segs.push([V3(AF[0], AF[1] + 0.3, z), br.clone().setZ(z * 0.9)]); }
        if (hook.visible) for (let k = 0; k < 6; k++) { const zt = -0.9 + k * 0.36, zh = -0.45 + k * 0.18, dx = k % 2 ? 0.7 : -0.7; segs.push([V3(tip.x + dx, tip.y, zt), V3(hx + dx, hy + 2.8, zh)]); }
      }
      writeLines(ropesSl, segs);
      radius.visible = show.radius && phi >= 38;
      arc.visible = show.radius && phi >= 120 && phi < 240;
    }

    const hide = (v) => { camera.getWorldDirection(tmp); return v.copy(camera.position).addScaledVector(tmp, -1); };
    const during = (a, b2, f) => (v) => { const p = state.phi[0]; return p >= a && p < b2 ? f(v) : hide(v); };
    const W_ = (o, x, y, z) => o.localToWorld(V3(x, y, z));
    const into = (v, w) => v.copy(w);
    const bNow = () => (state.phi[0] < 170 ? oldB.g : newB.g);
    return {
      root, pose,
      setLayer(key, on) { show[key] = on; if (key === 'real') setReal(on); if (key === 'cut') setCut(); },
      callouts: [
        { n: 1, name: 'Crawlers (13.1 × 11 m base)', at: during(3, 360, (v) => into(v, W_(under, 6.4, 1.2, 5.6))) },
        { n: 2, name: 'Superstructure + 340 t ballast', at: during(15, 360, (v) => into(v, W_(cw, -9.0, 8.8, 2.4))) },
        { n: 3, name: `Main boom ${BOOM} m`, at: during(22, 360, (v) => into(v, W_(boom, BOOM * 0.45, 1.5, 1.6))) },
        { n: 4, name: 'Hook block + rigging', at: during(30, 360, (v) => into(v, W_(hook, 0.7, 2.0, 0.9))) },
        { n: 5, name: 'HTER pressure shell (refractory lined)', at: (v) => into(v, W_(hter, -1.4, 14, -1.9)) },
        { n: 6, name: 'Top head + feed nozzle', at: (v) => into(v, W_(head, 0.6, 3.2, -0.5)) },
        { n: 7, name: 'Tube bundle: double tubes', at: (v) => into(v, W_(bNow(), -0.9, -8.5, -1.3)) },
        { n: 8, name: 'Tubesheet + lifting lugs', at: (v) => into(v, W_(bNow(), -1.4, 0.4, -1.4)) },
        { n: 9, name: 'Flange studs (40)', at: (v) => into(v, W_(hter, -1.9, SEAM, -1.9)) },
        { n: 10, name: 'Autothermal reformer (ATR)', at: (v) => into(v, W_(atr, -2.1, 16, -2.1)) },
        { n: 11, name: 'ATR effluent into the HTER', at: (v) => into(v, W_(plant, (R + ATR[0]) / 2 + 1, NIN + 0.8, 0)) },
        { n: 12, name: 'Combined gas out to the boiler', at: (v) => into(v, W_(plant, R, NOUT + 0.6, -6.8)) },
        { n: 13, name: 'Waste heat boiler', at: (v) => into(v, W_(plant, WHB.x0 + 4, WHB.y + 1.3, WHB.z + 0.4)) },
        { n: 14, name: 'Feed line, spool removed', at: (v) => into(v, W_(plant, R, FYL + 0.5, -6)) },
        { n: 15, name: 'Pipe rack', at: (v) => into(v, W_(plant, 14, 10.6, RACK.z + 1.6)) },
        { n: 16, name: 'Stair tower', at: (v) => into(v, W_(plant, TW[0] - 1.5, 14, TW[1] + 1.5)) },
        { n: 17, name: 'Bundle stands', at: (v) => into(v, W_(standOld, 2.0, STAND, 2.0)) },
        { n: 18, name: 'Head on cribbing', at: during(76, 286, (v) => into(v, W_(head, -1.8, 1.6, 1.8))) },
        { n: 19, name: 'Catalyst out / in (vacuum truck)', at: during(80, 278, (v) => (state.phi[0] < 90 || state.phi[0] >= 262 ? into(v, W_(truck, 0, 4.2, 0)) : hide(v))) },
      ],
      readouts: [
        { label: 'Now', value: ({ phi }) => S[stepOf(phi)].n },
        { label: 'Radius', value: ({ phi }) => (phi < 32 ? `boom at ${Math.round(boomAng(phi))}°` : `${R} m · boom ${BOOM} m at ${BETA.toFixed(1)}°`) },
        { label: 'Hook load', value: ({ phi }) => { const g = Math.round(gross(phi)), m = Math.round(mainLoad(phi)); return phi < 28 ? 'no hook yet' : m > 0 ? { text: `${g} t gross · ${loadName(phi)} ${m} t`, cls: 'on' } : `${g} t (block${headRig(phi) || bundleRig(phi) ? ' + rigging' : ''})`; } },
        { label: 'Tubesheet', value: ({ phi }) => `${(phi < 170 ? oldY(phi) : newY(phi)).toFixed(1)} m (${phi < 170 ? 'old' : 'new'} bundle)` },
        { label: 'Slew', value: ({ phi }) => `${Math.round(-slew(phi))}°` },
      ],
    };
  },
};
