/* =========================================================================
   Mechanism: six finned tubes for air-cooled exchangers, one after another,
   each made on the same 25 mm OD x 2.5 mm wall base tube and then cut open
   so the fin root shows in section:
     L-foot (tension wound)     LL (overlapped foot)     KL (knurled foot)
     G-type (embedded)          extruded (bimetal)       welded steel (serrated)
   API 661 groups air-cooler fins as tension wound (L, LL, KL), embedded (G)
   and extruded; welded steel fins are used for hotter duties.
   Each tube's slot of 100 degrees: bare tube (0-12), tube prepared (12-35:
   knurled, grooved or sleeved), fin formed along the tube (35-75), locked
   (75-85: end bands, peened groove), cut open in section (85-100).
   Sourced: base tube 25 x 2.5 mm (AISON); maximum temperatures and corrosion
   ratings for L, LL, KL, G and extruded from a maker listing (gsalloy.com);
   construction from GEA Rainey and Beam Expansion fin pages.
   Illustrative: 57 mm fin OD, 11 fins per inch (5 for welded), 0.4 mm fins,
   groove depth, knurl, foot overlap, sleeve and weld sizes, welded-fin
   temperature and the relative costs. Scene units: 1 = 10 mm (built in mm,
   group scaled by 0.1).
   ========================================================================= */
import { HUES, smooth, clamp01 } from '../kit.js';

const R0 = 12.5, RI = 10.0, RT = 28.5;           // base tube 25 OD x 2.5 wall; 57 mm fin OD
const XL = -46, XR = 40, X0 = -30;               // tube ends; fins start at X0
const TAU = Math.PI * 2;
const SC = 0.1;                                  // mm -> scene units
const lerp = (a, b, t) => a + (b - a) * t;

// ---------- fin profiles in (a, r): a = axial offset from the start of the turn, r = radius (mm) ----------
const T = 0.4;                                   // aluminium fin strip
const P11 = 25.4 / 11;                           // 11 fins per inch
function profL(p) { return [[0, RT], [0, R0], [p - 0.04, R0], [p - 0.04, R0 + T], [T, R0 + T], [T, RT]]; }
function profLL(p) {
  const o = 0.6;                                  // overlap: this foot's tail runs under the next turn's raised foot
  return [[0, RT], [0, R0 + T], [o, R0 + T], [o + 0.15, R0], [p + o, R0], [p + o, R0 + T], [o + 0.3, R0 + T], [o + 0.15, R0 + 2 * T], [T, R0 + 2 * T], [T, RT]];
}
function profKL(p) {
  const pts = [[0, RT], [0, R0 - 0.08]];
  const n = 6;                                    // foot underside pressed into the knurl
  for (let i = 1; i <= n; i++) pts.push([(p - 0.04) * (i - 0.5) / n, R0 + 0.02], [(p - 0.04) * i / n, R0 - 0.08]);
  pts.push([p - 0.04, R0 + T], [T, R0 + T], [T, RT]);
  return pts;
}
const GD = 0.45;                                  // groove depth (illustrative)
function profG() { return [[0, RT], [0, R0 - GD], [T, R0 - GD], [T, RT]]; }
// tube land between grooves (G): before and after the groove edges are peened over onto the fin
function landPre(p) { return [[T + 0.04, R0 - GD], [p - 0.04, R0 - GD], [p - 0.04, R0], [T + 0.04, R0]]; }
function landPost(p) { return [[T + 0.01, R0 - GD], [p - 0.01, R0 - GD], [p - 0.01, R0 + 0.12], [p - 0.22, R0 + 0.2], [p - 0.5, R0 - 0.05], [T + 0.5, R0 - 0.05], [T + 0.22, R0 + 0.2], [T + 0.01, R0 + 0.12]]; }
const SB = 1.0;                                   // aluminium left under the extruded fins
function profEx(p) {
  const c = p / 2;
  return [[0, R0], [p, R0], [p, R0 + SB], [c + 0.5, R0 + SB], [c + 0.24, R0 + SB + 0.6], [c + 0.17, RT], [c - 0.17, RT], [c - 0.24, R0 + SB + 0.6], [c - 0.5, R0 + SB]];
}
const TW = 1.0, RS = 19.5;                        // welded: 1 mm steel strip, slit down to 19.5 mm radius
function profWin() { return [[-0.7, R0], [TW + 0.7, R0], [TW, R0 + 0.7], [TW, RS], [0, RS], [0, R0 + 0.7]]; }
function profWout() { return [[0, RS], [TW, RS], [TW, RT], [0, RT]]; }

// ---------- the six tubes ----------
const TYPES = [
  { key: 'L', name: 'L-foot', p: P11, turns: 26, fam: 'Tension wound', prof: profL, temp: 150,
    bond: 'Foot held on by winding tension only', corr: 'Medium: thin gaps between feet', cost: 'Lowest',
    prep: 'Tube cleaned, ready to wind', make: 'Strip wound on under tension', lock: 'Ends banded',
    std: 'API 661 tension wound' },
  { key: 'LL', name: 'LL (overlapped L)', p: P11, turns: 26, fam: 'Tension wound', prof: profLL, temp: 180,
    bond: 'Tension; feet overlap the next turn', corr: 'High: tube fully covered', cost: 'Low',
    prep: 'Tube cleaned, ready to wind', make: 'Strip wound, each foot over the last', lock: 'Ends banded',
    std: 'API 661 tension wound' },
  { key: 'KL', name: 'KL (knurled L)', p: P11, turns: 26, fam: 'Tension wound', prof: profKL, temp: 260,
    bond: 'Foot knurled into a knurled tube', corr: 'Medium', cost: 'Low to medium',
    prep: 'Tube surface knurled', make: 'Strip wound, foot knurled in', lock: 'Ends banded',
    std: 'API 661 tension wound' },
  { key: 'G', name: 'G-type (embedded)', p: P11, turns: 26, fam: 'Embedded', prof: profG, temp: 400,
    bond: 'Fin locked in a groove by peened tube metal', corr: 'Low: tube bare between fins', cost: 'Medium',
    prep: 'Helical groove cut', make: 'Fin wound into the groove', lock: 'Groove edges peened over',
    std: 'API 661 embedded' },
  { key: 'EX', name: 'Extruded (bimetal)', p: P11, turns: 26, fam: 'Extruded', prof: profEx, temp: 285,
    bond: 'Fins rolled from the sleeve; sleeve pressed on liner', corr: 'High: liner fully sealed', cost: 'Highest of the aluminium fins',
    prep: 'Aluminium sleeve slid over the liner', make: 'Fins rolled up out of the sleeve', lock: 'Sleeve squeezed onto the liner',
    std: 'API 661 extruded' },
  { key: 'W', name: 'Welded steel (serrated)', p: 5.08, turns: 12, fam: 'Welded', prof: profWin, temp: 450,
    bond: 'Continuous high-frequency weld at the root', corr: 'Set by the fin steel; CS fins rust', cost: 'High',
    prep: 'Tube shot-blasted clean', make: 'Slit steel strip HF welded on edge', lock: 'Weld checked',
    std: 'Maker standard (hot duty)' },
];
const SLOT = 100, CYC = SLOT * TYPES.length;
const slotOf = (phi) => Math.min(TYPES.length - 1, Math.max(0, Math.floor(phi / SLOT)));
const STEP_AT = [0, 12, 35, 75, 85];
const stepIdx = (u) => { let k = 0; STEP_AT.forEach((a, i) => { if (u >= a) k = i; }); return k; };
const stepName = (t, u) => ['Bare tube 25 × 2.5', t.prep, t.make, t.lock, 'Cut open: fin root in section'][stepIdx(u)];
const tempOf = (phi) => { const k = slotOf(phi), u = phi - k * SLOT; return TYPES[k].temp * smooth(75, 85, u); };

const PHASES = [
  { name: 'L-foot fin', nick: 'L', list: 'L', short: 'L-FOOT', key: 'L-foot', color: HUES.ochre,
    text: 'An aluminium strip with a foot bent at its root is wound round the tube under tension. Only the tension holds the foot on the tube, so the contact loosens as the tube heats and cools. The cheapest fin, for mild duties up to about 150 °C.' },
  { name: 'LL overlapped fin', nick: 'LL', list: 'LL', short: 'LL', key: 'LL overlapped', color: HUES.ochre,
    text: 'Wound like the L-foot, but each foot runs under the next one, so the tube is covered end to end. The tube is shielded from the air, which makes the LL a cheaper choice than extruded fins in moderately corrosive air, up to about 180 °C.' },
  { name: 'KL knurled fin', nick: 'KL', list: 'KL', short: 'KL', key: 'KL knurled', color: HUES.ochre,
    text: 'The tube is knurled first, then the L-foot is wound on and knurled into it. The keyed contact holds better as the tube heats and cools, so it can run to about 260 °C.' },
  { name: 'G-type embedded fin', nick: 'G', list: 'G', short: 'G-FIN', key: 'G embedded', color: HUES.red,
    text: 'A helical groove is cut in the tube wall, the fin is wound into the groove, and the groove edges are peened back onto it. The fin is held mechanically in the tube, so it keeps its grip to about 400 °C. The tube is bare between fins, and the groove takes metal out of the wall.' },
  { name: 'Extruded fin', nick: 'extruded', list: 'Ext', short: 'EXTRUDED', key: 'Extruded', color: HUES.blue,
    text: 'A thick aluminium sleeve is slid over the liner tube, then rollers squeeze the fins up out of the sleeve. The fins and sleeve are one piece and the liner is fully sealed, so it is the best choice for corrosive air. About 285 °C.' },
  { name: 'Welded steel fin', nick: 'welded', list: 'Weld', short: 'WELDED', key: 'Welded steel', color: HUES.grey,
    text: 'A steel strip, slit into segments at its edge, is wound on edge and joined to the tube by a continuous high-frequency weld. The welded root does not loosen with heat, so the temperature limit is set by the fin steel. Used for hot gas and flue duties more than for API 661 air coolers.' },
];

export default {
  id: 'fintubes',
  meta: {
    pageTitle: 'Finned Tube Types for Air Coolers', fig: 'Fig. 15',
    caption: 'Air-cooler finned tubes · L · LL · KL · G · extruded · welded · 25 × 2.5 mm tube',
    title: 'Finned tubes for <em>air coolers</em>',
    lede: 'Six fin types made one after another on the same 25 mm × 2.5 mm tube, then cut open so the fin root shows in section. Temperature limits and corrosion ratings are from maker data. Fin height, pitch, groove, knurl and weld sizes are illustrative.',
    titleBlock: { title: 'Finned tube types', dwg: 'FT-TYPES-015', scale: 'NTS' }, alt: 'Interactive 3D drawing of six finned tube types for air-cooled heat exchangers', layout: 'sheet',
  },
  cycle: CYC, start: 3 * SLOT + 88,
  phases: PHASES,
  bounds: () => TYPES.map((_, k) => k * SLOT),
  instances: { count: 1, label: 'Tube', short: 'Tube', offset: [0] },
  driver: { inputLabel: 'Pace', inputHint: 'Tubes per minute.', input: 0.35, target: (x) => 1 + 7 * x, inputFormat: (x) => `${(1 + 7 * x).toFixed(1)} per min`, inertia: 2, degPerSec: (tpm) => (tpm / 60) * SLOT },
  speeds: [4, 2, 1], speed: 2,
  gauge: { max: 500, minor: 25, major: 100, label: 'MAX SERVICE · °C', unit: '°C', value: (s) => tempOf(s.phi[0]), readout: (v) => Math.round(v) },
  plot: { label: 'Maximum service temperature of each fin type (°C)', x: (phi) => phi / CYC, y: (phi) => TYPES[slotOf(phi)].temp, yUnit: '°C', xTicks: ['tension wound', 'embedded', 'extruded, welded'], yMin: 460 },
  chart: { label: 'Fin types', note: 'Drag to scrub. Each tube is prepared, finned, locked, then cut open to show the root.', markers: TYPES.flatMap((_, k) => [12, 35, 75, 85].map((a) => ({ at: k * SLOT + a, kind: 'tick' }))) },
  layers: [{ key: 'cut', label: 'Section', on: true }],
  view: { target: [-0.3, 0, 0], dir: [0.75, 0.55, 1.35], radius: 6.6, radiusFigure: 6.4, radiusCompact: 7.6, minDist: 3, maxDist: 60, box: [[-6, -4, -4], [6, 4, 4]] },
  compactCallouts: [1, 2, 3, 5],

  build(kit, { state }) {
    const { THREE, scene, toon, lineMat } = kit;
    kit.renderer.localClippingEnabled = true;
    const DS = THREE.DoubleSide;
    const root = new THREE.Group(); root.scale.setScalar(SC); scene.add(root);
    const layer = { cut: true };

    // ---------- helical sweep of a closed profile, with capped ends ----------
    // keep(k): keep segment k (between rings k and k+1). Runs of kept segments get a cap at each end.
    function sweep(prof, { x0 = 0, p = 0, turns = 1, seg = 64, keep = () => true } = {}) {
      const N = Math.round(turns * seg), side = { pos: [], idx: [] }, cap = { pos: [], idx: [] };
      const at = (k, [a, r], out) => { const t = TAU * k / seg; out.push(x0 + p * k / seg + a, r * Math.cos(t), r * Math.sin(t)); };
      const tris = THREE.ShapeUtils.triangulateShape(prof.map(([a, r]) => new THREE.Vector2(a, r)), []);
      const addCap = (k) => { const b = cap.pos.length / 3; for (const q of prof) at(k, q, cap.pos); for (const t of tris) cap.idx.push(b + t[0], b + t[1], b + t[2]); };
      let k = 0;
      while (k < N) {
        if (!keep(k)) { k++; continue; }
        const s = k; while (k < N && keep(k)) k++;
        const e = k;
        for (let i = 0; i < prof.length; i++) {
          const A = prof[i], B = prof[(i + 1) % prof.length], b = side.pos.length / 3;
          for (let j = s; j <= e; j++) { at(j, A, side.pos); at(j, B, side.pos); }
          for (let j = 0; j < e - s; j++) { const a0 = b + 2 * j; side.idx.push(a0, a0 + 2, a0 + 1, a0 + 1, a0 + 2, a0 + 3); }
        }
        if (!(p === 0 && s === 0 && e === N)) { addCap(s); addCap(e); }
      }
      const mk = (o) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o.pos, 3)); g.setIndex(o.idx); g.computeVertexNormals(); return g; };
      return { side: mk(side), cap: cap.idx.length ? mk(cap) : null };
    }
    const quarter = (seg) => (k) => { const t = ((k + 0.5) / seg) % 1; return !(t > 0 && t < 0.25); };   // cut the quadrant facing the camera (+y, +z)
    const lathe = (prof, cut, seg = 96) => sweep(prof.map(([x, r]) => [x, r]), { seg, keep: cut ? quarter(seg) : () => true });

    // ---------- materials and parts with their own clip planes ----------
    const mats = {};
    const mat = (hex) => (mats[hex] ||= toon(hex, { side: DS }));
    /** a part: toon side + darker cap + ink edges; clip = 'le' keeps x <= plane, 'ge' keeps x >= plane */
    function piece(sw, hex, capHex, { clip = null, edges = 30 } = {}) {
      const g = new THREE.Group();
      let planes = [];
      if (clip) { const pl = new THREE.Plane(new THREE.Vector3(clip === 'le' ? -1 : 1, 0, 0), 0); planes = [pl]; g.userData.plane = pl; g.userData.sign = clip === 'le' ? 1 : -1; }
      const m = clip ? toon(hex, { side: DS, clippingPlanes: planes }) : mat(hex);
      g.add(new THREE.Mesh(sw.side, m));
      if (sw.cap) g.add(new THREE.Mesh(sw.cap, clip ? toon(capHex, { side: DS, clippingPlanes: planes }) : mat(capHex)));
      if (edges) {
        const lm = clip ? new THREE.LineBasicMaterial({ color: lineMat.color, transparent: true, opacity: 0.85, clippingPlanes: planes }) : lineMat;
        g.add(new THREE.LineSegments(new THREE.EdgesGeometry(sw.side, edges), lm));
        if (sw.cap) g.add(new THREE.LineSegments(new THREE.EdgesGeometry(sw.cap, edges), lm));
      }
      return g;
    }
    // set the clip plane of a piece at world x = xmm * SC
    const setClip = (g, xmm) => { if (g.userData.plane) g.userData.plane.constant = g.userData.sign * xmm * SC; };
    const COL = { tube: '#c3ccd8', tubeCut: '#9aa5b5', al: '#e4e9f0', alCut: '#b8c2cf', cs: '#a4afbe', csCut: '#7f8a9b', band: '#d9ad6e', tool: '#5b6474' };

    // ---------- build one set per type: full (while being made) and cut (section view) ----------
    const sets = TYPES.map((t) => {
      const span = t.p * t.turns, x1 = X0 + span;
      const H = { x0: X0, p: t.p, turns: t.turns, seg: 64 };
      const s = { t, span, x1, full: new THREE.Group(), cut: new THREE.Group(), all: new THREE.Group(), clipFins: [], extras: {} };
      s.all.add(s.full, s.cut); root.add(s.all);
      const tubeProf = (t.key === 'G')
        ? [[XL, RI], [XR, RI], [XR, R0], [x1 + 1, R0], [x1 + 1, R0 - GD], [X0 - 0.6, R0 - GD], [X0 - 0.6, R0], [XL, R0]]
        : [[XL, RI], [XR, RI], [XR, R0], [XL, R0]];
      const liner = t.key === 'EX';
      for (const [grp, cut] of [[s.full, false], [s.cut, true]]) {
        grp.add(piece(lathe(tubeProf, cut), COL.tube, COL.tubeCut, { edges: 25 }));
        const keep = cut ? quarter(64) : () => true;
        if (t.key === 'W') {
          const fin = new THREE.Group();
          fin.add(piece(sweep(profWin(), { ...H, keep }), COL.cs, COL.csCut, { clip: cut ? null : 'le' }));
          fin.add(piece(sweep(profWout(), { ...H, keep: (k) => keep(k) && k % 5 !== 4 }), COL.cs, COL.csCut, { clip: cut ? null : 'le' }));
          grp.add(fin); if (!cut) s.clipFins.push(...fin.children);
        } else {
          const f = piece(sweep(t.prof(t.p), { ...H, keep }), COL.al, COL.alCut, { clip: cut ? null : 'le' });
          grp.add(f); if (!cut) s.clipFins.push(f);
        }
        if (t.key === 'G') {
          // tube land between grooves: plain skin before grooving, square land after, peened land at the end
          const lp = { ...H, keep, turns: t.turns };
          if (cut) grp.add(piece(sweep(landPost(t.p), lp), COL.tube, COL.tubeCut, { edges: 40 }));
          else {
            s.extras.skin = piece(lathe([[X0 - 0.6, R0 - GD], [x1 + 1, R0 - GD], [x1 + 1, R0], [X0 - 0.6, R0]], false), COL.tube, COL.tubeCut, { clip: 'ge', edges: 25 });
            s.extras.landPre = piece(sweep(landPre(t.p), lp), COL.tube, COL.tubeCut, { clip: 'le', edges: 40 });
            s.extras.landPost = piece(sweep(landPost(t.p), lp), COL.tube, COL.tubeCut, { clip: 'le', edges: 40 });
            grp.add(s.extras.skin, s.extras.landPre, s.extras.landPost);
          }
        }
        if (['L', 'LL', 'KL'].includes(t.key)) {                      // end bands holding the wound strip
          for (const [a, b] of [[X0 - 3.2, X0 - 0.1], [x1 + 0.7, x1 + 3.8]]) {
            const band = piece(lathe([[a, R0], [b, R0], [b, R0 + 1.6], [a, R0 + 1.6]], cut, 64), COL.band, '#b98d50', { edges: 25 });
            grp.add(band); (s.extras.bands ||= []).push(band);
          }
        }
      }
      // knurl lines on the tube (KL): two crossed fine helices, drawn ahead of the fin
      if (t.key === 'KL') {
        const pos = [];
        for (const dir of [1, -1]) for (let j = 0; j < 36; j++) {
          const a0 = j / 36 * TAU;
          for (let x = X0 - 0.5; x < x1 + 0.5; x += 0.5) {
            const t0 = a0 + dir * (x - X0) / 6, t1 = a0 + dir * (x + 0.5 - X0) / 6, r = R0 + 0.01;
            pos.push(x, r * Math.cos(t0), r * Math.sin(t0), x + 0.5, r * Math.cos(t1), r * Math.sin(t1));
          }
        }
        const pl = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0);
        const kn = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)), new THREE.LineBasicMaterial({ color: 0x5b6474, transparent: true, opacity: 0.5, clippingPlanes: [pl] }));
        kn.userData = { plane: pl, sign: 1 }; s.full.add(kn); s.extras.knurl = kn;
      }
      // extruded: the plain aluminium sleeve ahead of the rolls
      if (liner) {
        const RSL = 17.3;
        s.extras.sleeve = piece(lathe([[X0 - 0.5, R0], [x1 + 0.5, R0], [x1 + 0.5, RSL], [X0 - 0.5, RSL]], false), COL.al, COL.alCut, { clip: 'ge', edges: 25 });
        s.full.add(s.extras.sleeve);
      }
      // ---------- tools ----------
      const tool = new THREE.Group(); s.full.add(tool); s.extras.tool = tool;
      if (['L', 'LL', 'KL', 'G', 'W'].includes(t.key)) {
        // the strip coming in on a tangent, in the fin's own section
        const pr = t.key === 'W' ? [[0, R0], [TW, R0], [TW, RT], [0, RT]] : t.key === 'G' ? profG() : t.prof(t.p).filter(([, r]) => r >= R0);
        const sh = new THREE.Shape(pr.map(([a, r]) => new THREE.Vector2(a, r)));
        const g = new THREE.ExtrudeGeometry(sh, { depth: 70, bevelEnabled: false });
        tool.add(piece({ side: g, cap: null }, t.key === 'W' ? COL.cs : COL.al, COL.alCut, { edges: 30 }));
        if (t.key === 'W') {
          const glow = new THREE.Mesh(new THREE.SphereGeometry(1.4, 16, 12), new THREE.MeshBasicMaterial({ color: 0xff7a2f, transparent: true, opacity: 0.85 }));
          glow.position.set(0.5, R0 + 0.3, 1.2); tool.add(glow); s.extras.glow = glow;
        }
      }
      if (t.key === 'EX') {
        // three roll arbors at 120 degrees: stacks of discs that squeeze the fins up
        for (let i = 0; i < 3; i++) {
          const arb = new THREE.Group(), a = i * TAU / 3 + 0.3;
          for (let j = -3; j <= 3; j++) arb.add(piece({ side: new THREE.CylinderGeometry(9.5 - Math.abs(j) * 0.6, 9.5 - Math.abs(j) * 0.6, 0.7, 40).rotateZ(Math.PI / 2).translate(j * t.p, 0, 0), cap: null }, COL.tool, COL.tool, { edges: 40 }));
          arb.add(piece({ side: new THREE.CylinderGeometry(3, 3, 26, 20).rotateZ(Math.PI / 2), cap: null }, COL.tool, COL.tool, { edges: 40 }));
          const d = R0 + SB + 9.5 - 0.3;
          arb.position.set(0, d * Math.cos(a), d * Math.sin(a)); tool.add(arb);
        }
      }
      if (t.key === 'G' || t.key === 'KL') {
        // groove cutter / knurling wheel / peening wheel: a small wheel riding on the tube at the top
        const w = new THREE.Group();
        w.add(piece({ side: new THREE.CylinderGeometry(5, 5, t.key === 'KL' ? 3 : 1.2, 28).rotateZ(Math.PI / 2), cap: null }, COL.tool, COL.tool, { edges: 40 }));
        w.add(piece({ side: new THREE.BoxGeometry(2, 14, 2).translate(0, 11, 0), cap: null }, COL.tool, COL.tool, { edges: 40 }));
        w.position.set(0, R0 + 5, 0); s.full.add(w); s.extras.wheel = w;
      }
      return s;
    });

    // ---------- Detail A: fin root in section, per type ----------
    const inset = document.createElement('div');
    inset.style.cssText = 'position:absolute;left:10px;bottom:10px;width:236px;z-index:4;background:rgba(248,249,251,.94);border:1px solid #161b26;font:11px/1.3 "Geist Mono",monospace;color:#161b26;pointer-events:none';
    document.getElementById('detail')?.appendChild(inset);
    const hatch = '<pattern id="fh" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="#8a93a3" stroke-width="1"/></pattern>';
    const txt = (x, y, t2) => `<text x="${x}" y="${y}" font-size="10" fill="#161b26">${t2}</text>`;
    const lead = (x1, y1, x2, y2) => `<polyline points="${x1},${y1} ${x2},${y2}" fill="none" stroke="#161b26" stroke-width=".8"/><circle cx="${x1}" cy="${y1}" r="1.8" fill="#161b26"/>`;
    const AL = '#e4e9f0', ST = 'url(#fh)';
    const wall = (top = 104) => `<rect x="8" y="${top}" width="150" height="${130 - top}" fill="${ST}" stroke="#161b26"/>`;
    const poly = (pts, fill) => `<polygon points="${pts.map((q) => q.join(',')).join(' ')}" fill="${fill}" stroke="#161b26" stroke-width="1"/>`;
    const fins3 = (fn) => [20, 66, 112].map(fn).join('');
    const SVG = {
      L: `${wall()}${fins3((x) => poly([[x, 20], [x, 104], [x + 44, 104], [x + 44, 98], [x + 6, 98], [x + 6, 20]], AL))}
        ${lead(90, 50, 168, 36)}${txt(171, 39, 'fin')}${lead(100, 101, 168, 80)}${txt(171, 83, 'foot')}${lead(50, 118, 168, 120)}${txt(171, 123, 'tube')}`,
      LL: `${wall()}${fins3((x) => poly([[x, 20], [x, 98], [x + 10, 98], [x + 12, 104], [x + 54, 104], [x + 54, 98], [x + 14, 98], [x + 12, 92], [x + 6, 92], [x + 6, 20]], AL))}
        ${lead(90, 50, 168, 36)}${txt(171, 39, 'fin')}${lead(70, 95, 168, 76)}${txt(171, 79, 'overlap')}${lead(50, 118, 168, 120)}${txt(171, 123, 'tube')}`,
      KL: `<path d="M8 130 V106 ${Array.from({ length: 25 }, (_, i) => `L${8 + i * 6 + 3} 102 L${8 + i * 6 + 6} 106`).join(' ')} V130 Z" fill="${ST}" stroke="#161b26"/>
        ${fins3((x) => poly([[x, 20], [x, 104], ...Array.from({ length: 7 }, (_, i) => [[x + i * 6 + 3, 100], [x + i * 6 + 6, 104]]).flat(), [x + 44, 104], [x + 44, 96], [x + 6, 96], [x + 6, 20]], AL))}
        ${lead(90, 50, 168, 36)}${txt(171, 39, 'fin')}${lead(96, 101, 168, 80)}${txt(171, 83, 'knurl')}${lead(50, 118, 168, 120)}${txt(171, 123, 'tube')}`,
      G: `<path d="M8 130 V104 ${[20, 66, 112].map((x) => `H${x - 2} L${x} 100 V114 H${x + 6} V100 L${x + 8} 104`).join(' ')} H158 V130 Z" fill="${ST}" stroke="#161b26"/>
        ${fins3((x) => poly([[x, 20], [x, 114], [x + 6, 114], [x + 6, 20]], AL))}
        ${lead(90, 50, 168, 36)}${txt(171, 39, 'fin')}${lead(65, 102, 168, 80)}${txt(171, 83, 'peened lip')}${lead(40, 122, 168, 120)}${txt(171, 123, 'tube')}`,
      EX: `<rect x="8" y="112" width="150" height="18" fill="${ST}" stroke="#161b26"/>
        <path d="M8 112 V98 ${[20, 66, 112].map((x) => `H${x + 14} Q${x + 18} 98 ${x + 19} 90 L${x + 21} 20 H${x + 25} L${x + 27} 90 Q${x + 28} 98 ${x + 32} 98`).join(' ')} H158 V112 Z" fill="${AL}" stroke="#161b26"/>
        ${lead(91, 50, 168, 36)}${txt(171, 39, 'fin')}${lead(60, 105, 168, 82)}${txt(171, 85, 'Al sleeve')}${lead(50, 122, 168, 120)}${txt(171, 123, 'liner')}`,
      W: `${wall()}${[24, 100].map((x) => poly([[x, 20], [x, 98], [x - 8, 104], [x + 22, 104], [x + 14, 98], [x + 14, 20]], '#c3ccd8')).join('')}
        <line x1="24" y1="56" x2="38" y2="56" stroke="#161b26" stroke-dasharray="3 2"/><line x1="100" y1="56" x2="114" y2="56" stroke="#161b26" stroke-dasharray="3 2"/>
        ${lead(107, 36, 168, 30)}${txt(171, 33, 'segment')}${lead(107, 62, 168, 56)}${txt(171, 59, 'slit to here')}${lead(116, 101, 168, 86)}${txt(171, 89, 'HF weld')}${lead(50, 118, 168, 120)}${txt(171, 123, 'tube')}`,
    };
    const setInset = (k) => {
      const t = TYPES[k];
      inset.innerHTML = `<div style="padding:5px 8px;border-bottom:1px solid #cfd6e0;font-weight:500">DETAIL A · FIN ROOT · ${t.key === 'EX' ? 'EXTRUDED' : t.key === 'W' ? 'WELDED' : t.key + '-FIN'}</div><svg viewBox="0 0 236 140" width="236" height="140"><defs>${hatch}</defs>${SVG[t.key]}</svg><div style="padding:0 8px 6px;color:#4a5263">${t.bond}</div>`;
    };

    // ---------- pose ----------
    function pose() {
      const phi = state.phi[0], k = slotOf(phi), u = phi - k * SLOT;
      const P = (a, b) => smooth(a, b, u);
      sets.forEach((s, i) => { s.all.visible = i === k; });
      const s = sets[k], t = s.t;
      const sectioned = layer.cut && u >= 85;
      s.full.visible = !sectioned; s.cut.visible = sectioned;
      // tube drops in
      s.all.position.y = (1 - P(0, 10)) * 30;
      // fin front along the tube
      const front = lerp(X0 - 1, s.x1 + 1.5, P(35, 75));
      const finsOn = u >= 35;
      s.clipFins.forEach((g) => { g.visible = finsOn; setClip(g, front); });
      if (s.extras.bands) s.extras.bands.forEach((b) => { b.visible = u >= 75; b.scale.setScalar(1); });
      // tool: at the front during forming; prep tools during prep
      const tool = s.extras.tool;
      tool.visible = u >= 33 && u < 77;
      const kf = (front - X0) / t.p;                                   // turns laid
      if (t.key === 'EX') { tool.position.x = front; tool.rotation.x = 0; tool.children.forEach((a) => { a.rotation.x = kf * 4; }); }
      else { tool.position.x = front - (front >= s.x1 ? (front - s.x1) : 0); tool.rotation.x = TAU * Math.min(kf, t.turns); }
      if (s.extras.glow) s.extras.glow.visible = u >= 36 && u < 74;
      // prep: knurl / groove sweep, sleeve slide
      const prepFront = lerp(X0 - 1, s.x1 + 1.5, P(14, 32));
      if (s.extras.knurl) { s.extras.knurl.visible = u >= 14; setClip(s.extras.knurl, prepFront); }
      if (s.extras.wheel) {
        const peen = t.key === 'G' && u >= 75;
        const wx = peen ? lerp(X0 - 1, s.x1 + 1.5, P(76, 84)) : prepFront;
        s.extras.wheel.visible = (u >= 12 && u < 34) || (peen && u < 85);
        s.extras.wheel.position.x = wx;
        s.extras.wheel.children[0].rotation.x = wx * 0.6;
      }
      if (t.key === 'G') {
        const peenFront = lerp(X0 - 1, s.x1 + 1.5, P(76, 84));
        setClip(s.extras.skin, prepFront); s.extras.skin.visible = u < 34;
        setClip(s.extras.landPre, u < 75 ? prepFront : 1e3); s.extras.landPre.visible = u >= 13 && u < 85;
        if (u >= 75) { s.extras.landPre.userData.plane.normal.set(1, 0, 0); s.extras.landPre.userData.sign = -1; setClip(s.extras.landPre, peenFront); }
        else { s.extras.landPre.userData.plane.normal.set(-1, 0, 0); s.extras.landPre.userData.sign = 1; setClip(s.extras.landPre, prepFront); }
        s.extras.landPost.visible = u >= 75; setClip(s.extras.landPost, peenFront);
      }
      if (s.extras.sleeve) {
        s.extras.sleeve.visible = u >= 12 && u < 76;
        s.extras.sleeve.position.x = -(1 - P(12, 32)) * 75;
        setClip(s.extras.sleeve, u < 34 ? -1e3 : front);
      }
      // detail inset
      if (inset.dataset.k !== String(k)) { setInset(k); inset.dataset.k = String(k); }
      {
        const st = document.getElementById('stage').getBoundingClientRect();
        const lp = document.querySelector('.phase-panel')?.getBoundingClientRect(), cp = document.querySelector('.chart-panel')?.getBoundingClientRect();
        const narrow = innerWidth < 960;
        const left = (!narrow && lp && lp.width ? lp.right + 14 : 16) - st.left;
        const bottom = st.bottom - (!narrow && cp && cp.height ? cp.top - 12 : st.bottom - 70);
        inset.style.left = `${Math.round(left)}px`; inset.style.bottom = `${Math.round(bottom)}px`;
        inset.style.transform = innerHeight < 800 ? 'scale(.82)' : ''; inset.style.transformOrigin = 'left bottom';
        inset.style.opacity = String(0.25 + 0.75 * P(78, 88));
        inset.style.display = innerWidth < 700 ? 'none' : '';
      }
    }

    const tmp = new THREE.Vector3();
    const hide = (v) => { kit.camera.getWorldDirection(tmp); return v.copy(kit.camera.position).addScaledVector(tmp, -1); };
    const cur = () => { const p = state.phi[0], k = slotOf(p); return { k, u: p - k * SLOT, s: sets[k] }; };
    const W = (s, x, y, z) => s.all.localToWorld(tmp.set(x, y, z));   // mm in the slot group -> world
    const when = (test, f) => (v) => { const c = cur(); return test(c) ? v.copy(f(c)) : hide(v); };
    return {
      root, pose,
      setLayer(key, on) { layer[key] = on; },
      callouts: [
        { n: 1, name: 'Base tube 25 × 2.5', at: when(() => true, ({ s }) => W(s, XL + 6, 0, R0)) },
        { n: 2, name: 'Fin', at: when(({ u }) => u >= 60, ({ s }) => W(s, X0 + s.span * 0.35, RT * 0.7, -RT * 0.7)) },
        { n: 3, name: 'Fin root (bond)', at: when(({ u }) => u >= 86, ({ s }) => W(s, X0 + s.span * 0.55, R0 + 0.6, 0.2)) },
        { n: 4, name: 'Strip / rolls', at: when(({ u }) => u >= 38 && u < 72, ({ s }) => W(s, lerp(X0, s.x1, (cur().u - 35) / 40), RT + 2, 0)) },
        { n: 5, name: 'Section cut', at: when(({ u }) => u >= 86 && layer.cut, ({ s }) => W(s, X0 + s.span * 0.85, 0.2, RT * 0.62)) },
        { n: 6, name: 'End band', at: when(({ u, s }) => u >= 78 && !!s.extras.bands, ({ s }) => W(s, s.x1 + 2.2, 0, -R0 - 1.6)) },
      ],
      readouts: [
        { label: 'Now', value: ({ phi }) => { const k = slotOf(phi); return stepName(TYPES[k], phi - k * SLOT); } },
        { label: 'Type', value: ({ phi }) => { const t = TYPES[slotOf(phi)]; return { text: t.std, cls: 'on' }; } },
        { label: 'Max temp', value: ({ phi }) => { const t = TYPES[slotOf(phi)]; return t.key === 'W' ? 'about 450 °C, CS fins (illustrative)' : `about ${t.temp} °C (maker data)`; } },
        { label: 'Corrosion', value: ({ phi }) => TYPES[slotOf(phi)].corr },
        { label: 'Cost', value: ({ phi }) => `${TYPES[slotOf(phi)].cost} (relative)` },
      ],
    };
  },
};
