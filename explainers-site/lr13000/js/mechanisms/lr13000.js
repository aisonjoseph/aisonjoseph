/* =========================================================================
   Mechanism: a Liebherr LR 13000 crawler crane, PowerBoom + derrick set-up,
   upending a 1,500 t refinery reactor with a tailing crane and setting it on
   its foundation.
   Crane data from Liebherr's LR 13000 page: 3,000 t max at 12 m, 65,000 tm max
   load moment, main boom up to 144 m, derrick boom 54 m, central ballast 150 t,
   superstructure ballast up to 750 t, derrick ballast up to 1,500 t, 1,000 kW.
   Mammoet's LR 13000 load-chart datasheet: crawler base 19.8 x 14 m, P-boom (PDB)
   60 to 132 m, 400 t superstructure ballast on the P-boom charts.
   Illustrative (not from a load chart): 72 m boom at 75 deg (21.6 m radius), derrick
   angle and ballast radius, track layout detail, reactor size and weight split,
   the tailing crane and transporter. Not a Liebherr product page: no branding.
   Model units are metres inside root, which is scaled to 1 scene unit = 10 m.
   ========================================================================= */
import { HUES, smooth, clamp01 } from '../kit.js';

const D2R = Math.PI / 180;
// ---------- crane ----------
const CR = { L: 19.8, W: 14 };                         // crawler base, Mammoet datasheet
const BOOM = 72, BETA = 75;                            // P-boom length (PDB range 60-132 m), working angle (illustrative)
const FOOT = [3, 6.2], DFOOT = [-1.5, 7.2];            // boom and derrick foot pins in the superstructure
const DER = 54, DANG = 118;                            // derrick boom 54 m (Liebherr), leaning back (illustrative)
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
const moment = (phi) => mainLoad(phi) * R;            // t*m

export default {
  id: 'lr13000',
  meta: {
    pageTitle: 'Liebherr LR 13000: Lifting a 1,500 t Reactor',
    fig: 'Fig. 16',
    caption: 'Heavy lift · LR 13000 PowerBoom with derrick · 1,500 t reactor upended and set',
    title: 'Setting a <em>1,500 t</em> reactor with an LR 13000',
    lede: 'The crawler crane is assembled, ballasted and its twin PowerBoom raised, then it upends a refinery reactor with a tailing crane, slews and sets it on its foundation. Crane figures from Liebherr\'s LR 13000 data (3,000 t, 65,000 tm, 54 m derrick, 1,500 t derrick ballast) and Mammoet\'s load-chart datasheet (19.8 × 14 m crawler base, 60 to 132 m P-boom). Boom length, radius, reactor size and the tailing crane are illustrative, not read from a load chart.',
    titleBlock: { title: 'LR 13000 reactor lift', dwg: 'HL-LR13-016', scale: 'NTS' },
    alt: 'Interactive 3D Liebherr LR 13000 crawler crane upending a 1500 tonne reactor',
    layout: 'sheet',
  },
  cycle: 360,
  start: 2,
  phases: [
    { name: 'Set up the crane', nick: 'build', list: 'Set-up', short: 'SET-UP', key: 'Crawlers, ballast, boom up', color: C.setup,
      text: 'The LR 13000 arrives in pieces (the heaviest about 70 t) and is built on crane mats that spread its load. Crawlers and carbody first, then the superstructure with 150 t of central ballast, the superstructure ballast stacks and the derrick ballast tray. The twin-legged PowerBoom is pinned together on the ground and raised by the 54 m derrick.' },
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
  chart: { label: 'Procedure', note: 'Drag to scrub. Loads are the reactor only, without hook block and rigging.', markers: S.filter((s) => !PH.includes(s.a)).map((s) => ({ at: s.a, kind: 'tick' })) },
  layers: [{ key: 'ropes', label: 'Ropes', on: true }, { key: 'radius', label: 'Working radius', on: true }],
  actions: [
    { label: 'Jump to upending', run: () => window.__sheet?.jumpTo(165, 0) },
  ],
  view: { target: [1.4, 3.4, -0.8], dir: [0.42, 0.3, 1], radius: 13, radiusFigure: 12.5, radiusCompact: 11, minDist: 3, maxDist: 60,
    box: [[-4, 0, -3], [7.5, 8, 1.8]] },
  compactCallouts: [1, 3, 4, 6, 8, 10],

  build(kit, { state }) {
    const { THREE, part, M, scene, camera, toon, lineMat } = kit;
    const root = new THREE.Group(); root.scale.setScalar(0.1); scene.add(root);
    camera.far = 400; camera.updateProjectionMatrix();
    const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
    const box = (sx, sy, sz, x, y, z) => new THREE.BoxGeometry(sx, sy, sz).translate(x, y, z);
    const cylY = (r, y0, y1, seg = 40) => new THREE.CylinderGeometry(r, r, y1 - y0, seg).translate(0, (y0 + y1) / 2, 0);
    const lathe = (pts, seg = 56) => { const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg); g.computeVertexNormals(); return g; };
    function mergeG(geos) {
      const pos = [], nor = [];
      for (const g0 of geos) { const g = g0.index ? g0.toNonIndexed() : g0; const p = g.attributes.position.array, n = g.attributes.normal.array; for (let k = 0; k < p.length; k++) { pos.push(p[k]); nor.push(n[k]); } }
      const out = new THREE.BufferGeometry();
      out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      return out;
    }
    const Z = new THREE.Vector3(0, 0, 1);
    function beam(a, b, t) {
      const d = new THREE.Vector3().subVectors(b, a), len = d.length();
      const g = new THREE.BoxGeometry(t, t, len);
      g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Z, d.normalize()));
      return g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
    }
    // lattice section along local +x from 0 to len: four chords, panel frames and diagonals on all four faces
    function lattice(len, h, w, z0 = 0, { chord = 0.32, lace = 0.14, panel = 4, taper = 0 } = {}) {
      const g = [], n = Math.max(1, Math.round(len / panel));
      const hh = (x) => (h / 2) * (1 - taper * Math.abs(x / len - 0.5) * 2), ww = (x) => (w / 2) * (1 - taper * Math.abs(x / len - 0.5) * 2);
      const c = (x, sy, sz) => V3(x, sy * hh(x), z0 + sz * ww(x));
      for (const [sy, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) for (let i = 0; i < n; i++) g.push(beam(c(i * len / n, sy, sz), c((i + 1) * len / n, sy, sz), chord));
      for (let i = 0; i <= n; i++) {
        const x = i * len / n;
        g.push(beam(c(x, 1, 1), c(x, 1, -1), lace), beam(c(x, -1, 1), c(x, -1, -1), lace), beam(c(x, 1, 1), c(x, -1, 1), lace), beam(c(x, 1, -1), c(x, -1, -1), lace));
        if (i < n) {
          const x1 = (i + 1) * len / n, f = i % 2 ? 1 : -1;
          g.push(beam(c(x, f, 1), c(x1, -f, 1), lace), beam(c(x, f, -1), c(x1, -f, -1), lace), beam(c(x, 1, f), c(x1, 1, -f), lace), beam(c(x, -1, f), c(x1, -1, -f), lace));
        }
      }
      return mergeG(g);
    }
    const YEL = toon('#f2cf5b'), YEL2 = toon('#e7b93a'), GREY = toon('#c3ccd8'), BAL = toon('#9aa4b4'), CONC = toon('#d7d9dc'), MAT = toon('#b58f62'), TAIL = toon('#dde3ec');
    const P = (a, b) => smooth(a, b, state.phi[0]);

    // ================= ground: mats and foundation =================
    const mats = new THREE.Group(); root.add(mats);
    for (let i = -6; i <= 6; i++) mats.add(part(box(1.0, 0.35, 24, i * 1.9, 0.175, 0), MAT, { edges: 20 }));
    const fnd = new THREE.Group(); root.add(fnd); fnd.position.set(0, 0, FZ);
    fnd.add(part(new THREE.CylinderGeometry(4.6, 5.0, PED, 8).translate(0, PED / 2, 0), CONC, { edges: 20 }));
    for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; fnd.add(part(cylY(0.09, PED, PED + 0.7, 8).translate(3.0 * Math.cos(a), 0, 3.0 * Math.sin(a)), M.dark, { edges: false, outline: false })); }

    // ================= undercarriage (does not slew) =================
    const under = new THREE.Group(); root.add(under);
    const tracks = new THREE.Group(); under.add(tracks);
    const trackGeo = (() => {
      const s = new THREE.Shape(), L2 = CR.L / 2, h = 2.4, r = h / 2;
      s.moveTo(-L2 + r, 0); s.lineTo(L2 - r, 0); s.absarc(L2 - r, r, r, -Math.PI / 2, Math.PI / 2, false); s.lineTo(-L2 + r, h); s.absarc(-L2 + r, r, r, Math.PI / 2, 3 * Math.PI / 2, false);
      return new THREE.ExtrudeGeometry(s, { depth: 2.2, bevelEnabled: false, curveSegments: 12 }).translate(0, 0.35, -1.1);
    })();
    for (const z of [-5.9, -3.6, 3.6, 5.9]) {                                     // two tracks per side across the 14 m base (layout illustrative)
      tracks.add(part(trackGeo.clone().translate(0, 0, z), GREY, { edges: 25 }));
      for (let i = 0; i < 9; i++) tracks.add(part(new THREE.CylinderGeometry(0.45, 0.45, 2.3, 16).rotateX(Math.PI / 2).translate(-8.4 + i * 2.1, 1.55, z), M.dark, { edges: false, outline: false }));
    }
    const carbody = new THREE.Group(); under.add(carbody);
    carbody.add(part(box(11, 1.6, 9.2, 0, 2.2, 0), YEL2), part(box(4, 1.2, 14, 0, 2.0, 0), YEL2));
    const central = new THREE.Group(); under.add(central);             // 150 t central ballast on the carbody
    for (const x of [-4.2, 3.0]) for (let j = 0; j < 2; j++) central.add(part(box(2.2, 0.7, 7.6, x + 0.6, 3.35 + j * 0.72, 0), BAL, { edges: 20 }));
    under.add(part(cylY(4.2, 3.0, 3.8, 48), M.dark, { edges: 25 }));     // slewing ring

    // ================= slewing part: superstructure, boom, derrick, tray, hook, load =================
    const sl = new THREE.Group(); root.add(sl);
    const upper = new THREE.Group(); sl.add(upper);
    upper.add(part(box(16, 2.2, 9.4, -4, 4.9, 0), YEL));                  // main frame
    upper.add(part(box(7, 3.0, 3.2, -7.5, 7.5, 3.0), YEL), part(box(7, 3.0, 3.2, -7.5, 7.5, -3.0), YEL));   // twin power units (2 diesels)
    upper.add(part(box(2.6, 2.6, 2.4, 2.2, 7.3, 5.4), toon('#eef1f5')));   // cab
    upper.add(part(cylY(0.9, 6.0, 7.6, 24).rotateZ(Math.PI / 2).translate(-1.0, 0, 0).scale(1, 1, 3.4), M.dark, { edges: false }));   // winch drums
    const stacks = new THREE.Group(); upper.add(stacks);                 // superstructure ballast, 400 t on the P-boom charts
    for (const z of [-3.2, 3.2]) for (let j = 0; j < 5; j++) stacks.add(part(box(3.6, 0.9, 3.0, -12.6, 6.5 + j * 0.92, z), BAL, { edges: 20 }));
    // back mast: holds the derrick
    const BM = V3(-9.5, 18, 0);
    upper.add(part(mergeG([beam(V3(-6.5, 6, 3.2), BM, 0.55), beam(V3(-6.5, 6, -3.2), BM, 0.55), beam(V3(-2.5, 6, 3.2), BM, 0.45), beam(V3(-2.5, 6, -3.2), BM, 0.45)]), YEL2, { edges: false }));

    // derrick boom (fixed angle while lifting)
    const derrick = new THREE.Group(); upper.add(derrick);
    derrick.position.set(DFOOT[0], DFOOT[1], 0); derrick.rotation.z = DANG * D2R;
    derrick.add(part(lattice(DER, 3.0, 6.0, 0, { taper: 0.25, panel: 4.5 }), YEL, { edges: false }));
    derrick.add(part(box(2.4, 2.4, 7.6, DER, 0, 0), YEL2));
    // derrick ballast tray, hangs under the derrick head
    const tray = new THREE.Group(); upper.add(tray);
    tray.add(part(box(13, 0.8, 13, 0, 0.4, 0), YEL2));
    const trayBlocks = new THREE.Group(); tray.add(trayBlocks);
    for (const x of [-4.2, 0, 4.2]) for (const z of [-4.2, 0, 4.2]) for (let j = 0; j < 6; j++) trayBlocks.add(part(box(3.8, 0.85, 3.8, x, 1.25 + j * 0.88, z), BAL, { edges: 20 }));
    tray.add(part(box(1.2, 1.8, 1.2, 0, 7.6, 0), YEL2));                // equaliser at the top of the stack
    tray.position.set(DH[0], 0, 0);

    // PowerBoom: two lattice legs joined at foot and head
    const boom = new THREE.Group(); upper.add(boom);
    boom.position.set(FOOT[0], FOOT[1], 0);
    boom.add(part(lattice(BOOM, BW, BW, BGAP, { panel: 4.5 }), YEL, { edges: false }), part(lattice(BOOM, BW, BW, -BGAP, { panel: 4.5 }), YEL, { edges: false }));
    for (const x of [0.6, BOOM * 0.33, BOOM * 0.66]) boom.add(part(mergeG([beam(V3(x, BW / 2, BGAP - BW / 2), V3(x + 2.2, BW / 2, -BGAP + BW / 2), 0.28), beam(V3(x, BW / 2, -BGAP + BW / 2), V3(x + 2.2, BW / 2, BGAP - BW / 2), 0.28)]), YEL2, { edges: false }));
    boom.add(part(box(3.4, 2.6, 2 * BGAP + BW, BOOM + 1.2, 0, 0), YEL2));       // boom head
    for (let k = 0; k < 6; k++) boom.add(part(new THREE.CylinderGeometry(1.1, 1.1, 0.35, 24).rotateX(Math.PI / 2).translate(BOOM + 2.6, -0.4, -2.4 + k * 0.96), M.dark, { edges: false }));   // head sheaves
    // hook block + spreader
    const hook = new THREE.Group(); sl.add(hook);
    hook.add(part(box(2.6, 2.6, 5.4, 0, 1.3, 0), toon('#e5482f')));
    hook.add(part(new THREE.TorusGeometry(0.9, 0.32, 10, 24, Math.PI * 1.4).rotateZ(Math.PI * 0.8).translate(0, -0.6, 0), M.dark, { edges: false }));
    const spreader = new THREE.Group(); sl.add(spreader);
    spreader.add(part(box(1.0, 1.0, 10.2, 0, 0, 0), toon('#eef1f5')));
    // slings as solid rods so they read at a distance
    const slingMat = toon('#3c4a5c');
    const slings = Array.from({ length: 4 }, () => { const m = part(new THREE.CylinderGeometry(0.18, 0.18, 1, 8).translate(0, 0.5, 0), slingMat, { edges: false }); sl.add(m); return m; });
    const UPV = new THREE.Vector3(0, 1, 0);
    function rod(m, a, b) { const d = new THREE.Vector3().subVectors(b, a); m.position.copy(a); m.scale.set(1, d.length(), 1); m.quaternion.setFromUnitVectors(UPV, d.normalize()); }

    // ================= the reactor (in the slewing frame, which is not turned until it hangs free) =================
    const load = new THREE.Group(); sl.add(load);
    const vessel = new THREE.Group(); load.add(vessel);               // local +y = axis, base of skirt at y = 0
    const prof = [[0.01, 3.0], [1.6, 3.15], [2.6, 3.7], [3.1, 4.6], [RV, 5.6], [RV, 40.4], [3.1, 41.5], [2.6, 42.4], [1.6, 43.0], [0.9, 43.2], [0.9, LV], [0.01, LV]];
    vessel.add(part(lathe(prof), M.steel, { edges: 40 }));
    vessel.add(part(lathe([[RV - 0.08, 0], [RV + 0.02, 0], [RV + 0.02, 5.6], [RV - 0.08, 5.6]].concat([[RV - 0.08, 0]])), M.dark, { edges: 40 }));   // skirt
    vessel.add(part(lathe([[RV - 0.3, 0], [RV + 0.5, 0], [RV + 0.5, 0.5], [RV - 0.3, 0.5], [RV - 0.3, 0]]), M.dark, { edges: 40 }));    // base ring
    for (const z of [1, -1]) vessel.add(part(new THREE.CylinderGeometry(0.55, 0.55, 1.3, 20).rotateX(Math.PI / 2).translate(0, TN, z * (RV + 0.6)), M.dark, { edges: 30 }));   // top trunnions
    vessel.add(part(box(2.0, 0.8, 1.6, 0, -0.2, 0).translate(RV + 0.6, 0.4, 0), M.dark, { edges: 30 }));                        // tail lug
    for (const y of [12, 22, 32]) vessel.add(part(lathe([[RV, y], [RV + 0.25, y], [RV + 0.25, y + 0.3], [RV, y + 0.3], [RV, y]]), M.alloy, { edges: false }));   // platform rings
    vessel.add(part(new THREE.CylinderGeometry(0.7, 0.7, 1.6, 20).rotateZ(Math.PI / 2).translate(RV + 0.6, 30, 0), M.steel, { edges: 30 }));   // nozzle

    // ================= transporter and tailing crane (ground frame) =================
    const spmt = new THREE.Group(); root.add(spmt);
    spmt.add(part(box(26, 0.7, 6.4, 0, 1.25, 0), toon('#e5e8ee')));
    for (let i = 0; i < 12; i++) for (const z of [-2.2, 2.2]) spmt.add(part(new THREE.CylinderGeometry(0.45, 0.45, 0.9, 14).rotateX(Math.PI / 2).translate(-12 + i * 2.2, 0.45, z), M.rubber, { edges: false, outline: false }));
    for (const x of [-10.5, 10.5]) spmt.add(part(box(1.4, 1.6, 5.6, x, 2.4, 0), MAT, { edges: 20 }));   // saddles
    const SPMT_X = R + TN - 22.5;

    const tc = new THREE.Group(); root.add(tc);                     // generic tailing crawler crane (illustrative)
    for (const z of [-2.6, 2.6]) tc.add(part(box(8, 1.4, 1.2, 0, 0.7, z), GREY));
    tc.add(part(box(6, 2.2, 4.6, 1.2, 2.5, 0), TAIL), part(box(2.2, 2.0, 1.4, -1.0, 4.4, 2.0), toon('#eef1f5')), part(box(2.4, 2.0, 4.4, 4.2, 4.6, 0), BAL, { edges: 20 }));
    const TCP = V3(-2.4, 3.6, 0), TCT = V3(-11.5, 24, 0);           // tail boom foot and tip, crane frame
    tc.add(part(mergeG([beam(TCP.clone().setZ(1.0), TCT.clone().setZ(0.4), 0.35), beam(TCP.clone().setZ(-1.0), TCT.clone().setZ(-0.4), 0.35), beam(TCP.clone().setZ(1.0).add(V3(0.6, 0.9, 0)), TCT.clone().setZ(0.4).add(V3(0.3, 0.6, 0)), 0.3), beam(TCP.clone().setZ(-1.0).add(V3(0.6, 0.9, 0)), TCT.clone().setZ(-0.4).add(V3(0.3, 0.6, 0)), 0.3)]), TAIL, { edges: false }));
    tc.add(part(box(1.0, 1.0, 1.6, TCT.x, TCT.y, 0), TAIL));
    const tHook = part(box(1.0, 1.4, 1.2, 0, 0, 0), toon('#e5482f')); root.add(tHook);

    // ================= ropes, working radius =================
    const MAXSEG = 80;
    const mkLines = (parent, mat = lineMat) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(MAXSEG * 6), 3)); const l = new THREE.LineSegments(g, mat); l.frustumCulled = false; parent.add(l); return l; };
    const ropeMat = new THREE.LineBasicMaterial({ color: 0x161b26, transparent: true, opacity: 0.9 });
    const ropesSl = mkLines(sl, ropeMat), ropesRoot = mkLines(root, ropeMat);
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

    // ---------- pose ----------
    const tmp = V3(0, 0, 0), q = V3(0, 0, 0);
    let show = { ropes: true, radius: true };
    const live = { tip: V3(0, 0, 0), hookY: 0 };
    function pose() {
      const phi = state.phi[0];
      // build-up
      mats.position.y = 0;
      tracks.position.y = (1 - P(0, 10)) * 8; tracks.visible = phi >= 0;
      carbody.position.y = (1 - P(4, 14)) * 8; central.visible = phi >= 18; central.position.y = (1 - P(18, 26)) * 6;
      sl.position.y = 0; upper.position.y = (1 - P(12, 22)) * 10; upper.visible = phi >= 12;
      stacks.visible = phi >= 28; stacks.position.y = (1 - P(28, 36)) * 8;
      derrick.visible = phi >= 26; trayBlocks.visible = phi >= 34; trayBlocks.position.y = (1 - P(34, 44)) * 8;
      tray.visible = phi >= 30;
      boom.visible = phi >= 38;
      const b = boomAng(phi) * D2R;
      boom.rotation.z = b;
      const tip = V3(FOOT[0] + (BOOM + 2.6) * Math.cos(b) + 0.4 * Math.sin(b), FOOT[1] + (BOOM + 2.6) * Math.sin(b) - 0.4 * Math.cos(b), 0);
      live.tip.copy(tip);
      // slew
      sl.rotation.y = slew(phi) * D2R;
      // tray lifts off when the load comes on, sets down after
      const lift = P(104, 116) * (1 - P(322, 338));
      tray.position.y = 0.05 + lift * 1.2;
      // reactor and hooks
      const a = alpha(phi) * D2R, yT = trunY(phi);
      const vis = phi >= 70;
      load.visible = vis;
      const arrive = (1 - P(70, 88)) * 70;
      const T = V3(R + arrive, yT, 0);
      // vessel: axis from base to top = (-cos a, sin a); trunnion at T
      vessel.rotation.z = Math.PI / 2 - a;                       // local +y rotated to (-cos a, sin a)... rotation.z = +(90 - a) maps +y to (-sin(90-a), cos(90-a))
      const axis = V3(-Math.cos(a), Math.sin(a), 0);
      const base = T.clone().addScaledVector(axis, -TN);
      vessel.position.copy(base);
      // main hook: above the trunnions at the working radius, or parked under the tip before rigging
      const rigged = phi >= 88 && phi < 330;
      const rigH = 14;
      let hookY;
      if (phi < 70) hookY = Math.max(tip.y - 10, 2.6);
      else if (phi < 88) hookY = (tip.y - 14) + (yT + rigH - tip.y + 14) * P(80, 88);
      else if (phi < 330) hookY = yT + rigH;
      else hookY = (PED + TN + rigH) + 8 * P(330, 350);
      hookY = Math.min(hookY, tip.y - 4);
      live.hookY = hookY;
      hook.position.set(phi < 70 ? tip.x : R + (tip.x - R) * (1 - P(70, 80)), hookY, 0); hook.visible = phi >= 44;
      spreader.visible = rigged; spreader.position.set(R, yT + 9, 0);
      // transporter
      spmt.visible = phi >= 70 && phi < 132;
      spmt.position.set(SPMT_X + arrive + 80 * P(120, 130), 0, 0);
      // tailing crane follows the tail lug, lets go at ALPHA_TAIL and backs off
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
      const tTip = V3(tcX + TCT.x, TCT.y, 0);
      const tHy = phi < 88 ? 12 : phi < 200 ? ref.y + 3.0 * P(196, 204) : ref.y + 3 + 6 * P(200, 215);
      tHook.position.set(tTip.x, tHy, 0); tHook.visible = tc.visible;

      // ropes (slewing frame)
      const segs = [];
      if (show.ropes) {
        const dh = V3(DH[0] + 1.6, DH[1], 0), bm = BM;
        if (derrick.visible) for (const z of [-2.6, 2.6]) segs.push([V3(bm.x, bm.y, z * 0.4), V3(dh.x, dh.y, z)]);        // back mast to derrick head
        if (boom.visible) for (const z of [-3.2, -1.6, 1.6, 3.2]) segs.push([V3(dh.x, dh.y, z * 0.9), V3(tip.x - 1.5 * Math.cos(b), tip.y - 1.5 * Math.sin(b) + 1.6, z)]);   // derrick head to boom head (luffing)
        if (tray.visible) for (const [x, z] of [[-3, -3], [-3, 3], [3, -3], [3, 3]]) segs.push([V3(DH[0] + 1.6, DH[1] - 1.2, z * 0.5), V3(DH[0] + x * 0.15, tray.position.y + 8.5, z * 0.15)]);   // tray pendant
        if (tray.visible) segs.push([V3(DH[0] + 1.6, DH[1] - 1.2, 0), V3(DH[0], tray.position.y + 8.5, 0)]);
        if (hook.visible) for (let k = 0; k < 6; k++) { const z = -2.4 + k * 0.96; segs.push([V3(tip.x + 0.4, tip.y - 0.6, z), V3(tip.x + (k % 2 ? 0.6 : -0.6), hookY + 2.6, z * 0.85)]); }   // hoist falls
        if (rigged) {
          const sy = yT + 9;
          rod(slings[0], V3(R, hookY - 1.4, 0), V3(R, sy, 4.6)); rod(slings[1], V3(R, hookY - 1.4, 0), V3(R, sy, -4.6));
          rod(slings[2], V3(R, sy, 4.8), V3(T.x, T.y, RV + 0.6)); rod(slings[3], V3(R, sy, -4.8), V3(T.x, T.y, -RV - 0.6));
        }
      }
      writeLines(ropesSl, segs);
      slings.forEach((m) => { m.visible = rigged && show.ropes; });
      const segs2 = [];
      if (show.ropes && tc.visible) {
        for (const dz of [-0.3, 0.3]) segs2.push([V3(tTip.x, tTip.y, dz), V3(tTip.x, tHy + 0.7, dz)]);
        segs2.push([V3(tcX - 1.5, 6.4, 0), V3(tTip.x + 0.8, tTip.y + 0.8, 0)]);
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
      setLayer(key, on) { show[key] = on; },
      callouts: [
        { n: 1, name: 'Crawlers (19.8 × 14 m base)', at: during(4, 360, (v) => into(v, W_(under, 9.5, 2.6, 7.0))) },
        { n: 2, name: 'Central ballast 150 t', at: during(20, 360, (v) => into(v, W_(central, -3.6, 4.4, 3.8))) },
        { n: 3, name: 'Superstructure + slewing ring', at: during(14, 360, (v) => into(v, W_(upper, 2.4, 6.0, -4.7))) },
        { n: 4, name: 'Superstructure ballast 400 t', at: during(30, 360, (v) => into(v, W_(stacks, -14.4, 10.5, 4.7))) },
        { n: 5, name: 'Derrick boom 54 m', at: during(28, 360, (v) => into(v, W_(derrick, DER * 0.55, 1.5, 3.0))) },
        { n: 6, name: 'Derrick ballast tray, up to 1,500 t', at: during(34, 360, (v) => into(v, W_(tray, 6.5, 6.0, 6.5))) },
        { n: 7, name: 'Back mast', at: during(26, 360, (v) => into(v, W_(upper, BM.x, BM.y, 0))) },
        { n: 8, name: `PowerBoom (twin legs), ${BOOM} m`, at: during(46, 360, (v) => into(v, W_(boom, BOOM * 0.5, BW / 2, BGAP + BW / 2))) },
        { n: 9, name: 'Main hook + spreader', at: during(60, 360, (v) => into(v, W_(hook, 0, 1.3, 2.7))) },
        { n: 10, name: '1,500 t reactor', at: during(72, 360, (v) => into(v, W_(vessel, RV, 26, 0))) },
        { n: 11, name: 'Top trunnions', at: during(90, 330, (v) => into(v, W_(vessel, 0, TN, RV + 1.2))) },
        { n: 12, name: 'Tailing crane (illustrative)', at: during(80, 240, (v) => into(v, W_(tc, TCT.x * 0.5, TCT.y * 0.5, 0.6))) },
        { n: 13, name: 'Transporter (SPMT)', at: during(72, 128, (v) => into(v, W_(spmt, 12, 1.6, 3.2))) },
        { n: 14, name: 'Foundation + anchor bolts', at: during(200, 360, (v) => into(v, W_(fnd, 4.6, PED, 2.0))) },
        { n: 15, name: 'Crane mats', at: during(0, 60, (v) => into(v, W_(mats, 11.4, 0.35, 11))) },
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
