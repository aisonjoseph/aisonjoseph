/* =========================================================================
   Mechanism: making up an NPS 6 Class 900 ring-type joint (RTJ), by torque and,
   as the alternative, by hydraulic tensioning, then pressurising the line.
   The bolt loads come from rtj-sim.js (a deterministic replay of the procedure).
   Dimensions (ASME B16.5 / B16.36 Class 900 NPS 6, R45 ring and groove):
     flange OD 380, thickness 55.6, hub 235, bolt circle 317.5, 12 x 1-1/8 in studs,
     groove pitch dia 211.12, depth 7.92, width 11.91; ring width 11.13, height 15.9,
     flat 7.75, 23 deg flanks; made-up flange gap about 4.1 mm.
   Scene units: 1 unit = 100 mm. x is the pipe axis; the tightening side is +x.
   ========================================================================= */
import { HUES, smooth, clamp01 } from '../kit.js';
import * as SIM from './rtj-sim.js';
import { threadedPart } from '../threads.js';

const { N, FT, T_TARGET, EVENTS, SET_A, SET_B } = SIM;
// geometry (units of 100 mm)
const R_OD = 1.90, T_FL = 0.556, RF_R = 1.205, RF_H = 0.064, HUB_R = 1.175, PIPE_R = 0.8415, BORE_R = 0.66;
const BC = 1.5875, STUD_R = 0.1429, NUT_RC = 0.46 / Math.sqrt(3), NUT_H = 0.286;
const RING = { r0: 1.0556, a: 0.05565, f: 0.03875, fac: 0.0398, c: 0.0795 };
const GRV = { to: 1.11515, ti: 0.99605, bo: 1.0815, bi: 1.0297, d: 0.0792 };
const STUD_X0 = -T_FL - NUT_H - 0.06, STUD_X1 = 1.30;
const CUT = [268, 332];                      // section wedge facing the camera (deg, bolt-angle convention); studs 10 and 11 are drawn whole
const boltAngle = (n) => (n - 1) * 30 + 15;  // bolt n, clockwise from the top seen from the tightening side
const BAR0 = 2.1, BAR_L = 0.6;               // load bars: start radius, length at 100 % of target
const PH = [0, 60, 200, 300];
const D2R = Math.PI / 180;
const gapU = (phi) => SIM.gapAt(phi) / 100;  // flange gap in scene units

export default {
  id: 'rtj',
  meta: {
    pageTitle: 'RTJ Bolted Joint: Torque vs Tension',
    fig: 'Fig. 05',
    caption: 'NPS 6 Class 900 RTJ · R45 octagonal ring · 12 × 1-1/8 in studs',
    title: 'Making up a <em>ring joint</em>: torque vs tension',
    lede: 'NPS 6 Class 900 flanges, soft-iron R45 ring, 12 B7 studs. Torque it, then tension it, then pressurise. Bars: each stud\'s load. Dial: ring stress. Stud target, K, losses, tools and the 153 bar are illustrative.',
    titleBlock: { title: 'RTJ make-up', dwg: 'BJ-RTJ-005', scale: 'NTS' },
    alt: 'Interactive 3D ring-type joint flange being tightened by torque wrench and by hydraulic tensioners',
    layout: 'sheet',
  },
  cycle: 360,
  start: 2,
  phases: [
    { name: 'Fit-up', nick: 'fit', list: 'Fit-up', short: 'FIT-UP', key: 'Fit-up + snug', color: HUES.grey,
      text: 'The octagonal ring sits in the grooves and bears only on their 23° flanks, never the bottoms. The flange faces never touch: about 6 mm apart now, about 4 mm once the ring is seated. Studs in, nuts run on and snugged.' },
    { name: 'Torque', nick: 'turn', list: 'Torque', short: 'TORQUE', key: 'Torque (PCC-1 passes)', color: HUES.ochre,
      text: `PCC-1 legacy cross pattern 1-7-4-10-2-8-5-11-3-9-6-12 at about 30, 70 and 100 % of ${Math.round(T_TARGET)} N·m, then in order round the circle until no nut turns. Each pull unloads the neighbours. Torque reaches load only through friction, so here studs end about ±13 % apart.` },
    { name: 'Tension', nick: 'pull', list: 'Tension', short: 'TENSION', key: 'Hydraulic tensioning', color: HUES.blue,
      text: 'The alternative: nuts backed off, tensioners on every other stud, studs stretched hydraulically with no friction involved. Pass A runs higher because set B relaxes set A; then Pass B; then a check on set A at B pressure. Tools pull about 26 % over target to cover the loss as the nut takes over. Spread here ends near ±2 %.' },
    { name: 'Pressurise', nick: 'hold', list: 'Pressure', short: 'PRESSURE', key: 'Line pressure', color: HUES.red,
      text: `At ${SIM.P_DES} bar the line pushes the flanges apart with about ${Math.round(SIM.H_END)} kN. The studs take a small share; most comes off the ring, so ring stress drops. It stays tight while ring load beats the ASME operating requirement, about ${Math.round(SIM.HP)} kN.` },
  ],
  bounds: () => PH,
  instances: { count: 1, label: 'Joint', short: 'Joint', offset: [0] },
  driver: {
    inputLabel: 'Crew pace',
    inputHint: 'How fast the crew works, in steps per minute.',
    input: 0.5,
    target: (x) => 4 + 26 * x,
    inputFormat: (x) => `${Math.round(4 + 26 * x)} steps/min`,
    inertia: 2,
    degPerSec: (spm) => (spm / 60) * 9,
  },
  speeds: [4, 2, 1],
  speed: 2,
  gauge: { max: 350, minor: 10, major: 50, label: 'RING STRESS · MPa', unit: 'MPa',
    value: (s) => SIM.joint(s.phi[0]).sigma, readout: (v) => Math.round(v) },
  plot: { label: 'Stud load spread, max − min (% of target)', x: (phi) => phi / 360, y: (phi) => 100 * SIM.joint(phi).scatter,
    yUnit: '%', xTicks: ['fit-up', 'procedure', 'service'], yMin: 40 },
  chart: {
    label: 'Procedure',
    note: 'Drag to scrub; ticks mark torque rounds and tensioning passes. Ring stress = ring load ÷ (π × 211.12 × 11.13 mm²), an average over the ring width, not comparable with ASME y.',
    markers: [...[1, 2, 3, 4].map((r) => ({ at: SIM.T0 + r * (SIM.T1 - SIM.T0) / 5, kind: 'tick' })), ...[214, 244, 272].map((a) => ({ at: a, kind: 'tick' }))],
  },
  layers: [{ key: 'section', label: 'Section', on: true }, { key: 'bars', label: 'Load bars', on: true }],
  actions: [
    { label: 'Torque done', run: () => window.__sheet?.jumpTo(199, 0) },
    { label: 'Tension done', run: () => window.__sheet?.jumpTo(299, 0) },
  ],
  view: { target: [-0.95, 0, 0], dir: [0.5, 0.55, 1.25], radius: 4.6, radiusFigure: 4.4, radiusCompact: 5.2, minDist: 3, maxDist: 40,
    box: [[-4.1, -2.85, -2.85], [1.7, 2.85, 2.85]] },
  compactCallouts: [1, 2, 6, 7, 9],

  build(kit, { state }) {
    const { THREE, part, M, xCyl, scene, camera, toon, markLine, lineMat, ghostLine, stream } = kit;
    const root = new THREE.Group();
    scene.add(root);
    const DS = { side: THREE.DoubleSide };
    const matFlange = toon('#c3ccd8', DS), matCap = toon('#dde3ec', DS), matRing = toon('#a4afbe', DS);

    // ---------- helpers ----------
    const cylX = (r, x0, x1, seg = 32) => xCyl(r, x1 - x0, seg).translate((x0 + x1) / 2, 0, 0);
    const polar = (r, a) => [r * Math.cos(a * D2R), -r * Math.sin(a * D2R)];      // (y, z) for bolt angle a
    // lathe a closed (r, x) profile about the x axis; leave out the section wedge if cut
    function lathe(profile, cut) {
      const pts = [...profile, profile[0]].map(([r, x]) => new THREE.Vector2(r, x));
      const [a1, a2] = CUT;
      const g = cut ? new THREE.LatheGeometry(pts, 120, (-a1 - 90) * D2R, (360 - (a2 - a1)) * D2R) : new THREE.LatheGeometry(pts, 120);
      g.rotateZ(-Math.PI / 2);
      const n = g.toNonIndexed(); n.computeVertexNormals();
      return n;
    }
    function caps(profile) {                       // the two cut faces of the section wedge
      const s = new THREE.Shape(profile.map(([r, x]) => new THREE.Vector2(r, x)));
      const out = [];
      for (const a of CUT) {
        const g = new THREE.ShapeGeometry(s);
        const p = g.attributes.position;
        for (let k = 0; k < p.count; k++) { const r = p.getX(k), x = p.getY(k); const [y, z] = polar(r, a); p.setXYZ(k, x, y, z); }
        g.computeVertexNormals();
        out.push(g);
      }
      return out;
    }
    function sectioned(profile, mat, capMat, inner = profile, outer = null) {   // returns { full, cut } groups
      const full = part(lathe(profile, false), mat, { edges: 35 });
      const cut = new THREE.Group();
      cut.add(part(lathe(inner, true), mat, { edges: 35 }));
      for (const c of caps(inner)) cut.add(part(c, capMat, { edges: 20, outline: false }));
      if (outer) cut.add(part(lathe(outer, false), mat, { edges: 35 }));
      return { full, cut };
    }
    // flange profile (r, x) with the RTJ face at x = 0 and the body towards -x
    const FL = [[BORE_R, -1.9], [PIPE_R, -1.9], [PIPE_R, -1.22], [HUB_R, -T_FL], [R_OD, -T_FL], [R_OD, -RF_H], [RF_R, -RF_H], [RF_R, 0],
      [GRV.to, 0], [GRV.bo, -GRV.d], [GRV.bi, -GRV.d], [GRV.ti, 0], [BORE_R, 0]];
    const FR = FL.map(([r, x]) => [r, -x]).reverse();
    const RG = [[RING.r0 + RING.f, RING.c], [RING.r0 + RING.a, RING.c - RING.fac], [RING.r0 + RING.a, -RING.c + RING.fac], [RING.r0 + RING.f, -RING.c],
      [RING.r0 - RING.f, -RING.c], [RING.r0 - RING.a, -RING.c + RING.fac], [RING.r0 - RING.a, RING.c - RING.fac], [RING.r0 - RING.f, RING.c]];

    // ---------- flanges and ring ----------
    const left = sectioned(FL, matFlange, matCap);
    const rightGrp = new THREE.Group();
    const right = sectioned(FR, matFlange, matCap);
    rightGrp.add(right.full, right.cut);
    root.add(left.full, left.cut, rightGrp);
    const ringGrp = new THREE.Group();
    const ring = sectioned(RG, matRing, matRing);
    ringGrp.add(ring.full, ring.cut);
    root.add(ringGrp);

    // ---------- studs and nuts (each stud its own material so its colour can show load) ----------
    const steel = new THREE.Color('#c3ccd8'), loaded = new THREE.Color(HUES.blue), over = new THREE.Color(HUES.red);
    const bolts = Array.from({ length: N }, (_, i) => {
      const n = i + 1, a = boltAngle(n), [y, z] = polar(BC, a);
      const mat = toon('#c3ccd8');
      const stud = threadedPart(kit, [{ a: [STUD_X0, y, z], b: [STUD_X1, y, z], r: STUD_R, p: STUD_R * 2 / 9 }], mat);   // 1-1/8-8UN
      const nutL = part(cylX(NUT_RC, -T_FL - NUT_H, -T_FL, 6), M.dark, { edges: 20 });
      const nutLg = new THREE.Group(); nutLg.add(nutL); nutLg.position.set(0, y, z);
      const nutR = new THREE.Group();
      nutR.add(part(cylX(NUT_RC, 0, NUT_H, 6), M.dark, { edges: 20 }));
      const mk = markLine(NUT_RC * 0.75, 0.05); mk.position.x = NUT_H + 0.003; nutR.add(mk);
      const nutRg = new THREE.Group(); nutRg.add(nutR); nutRg.position.set(0, y, z);
      root.add(stud, nutLg, nutRg);
      return { n, a, y, z, mat, stud, nutLg, nutR, nutRg };
    });

    // ---------- per-stud load bars, numbers and the 100 % circle ----------
    const bars = new THREE.Group();
    root.add(bars);
    const barParts = bolts.map((b) => {
      const g = new THREE.Group(); g.rotation.x = -b.a * D2R;
      const bar = part(new THREE.BoxGeometry(0.05, 1, 0.11), toon('#a4afbe'), { edges: false });
      g.add(bar); bars.add(g);
      return bar;
    });
    const tgt = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 96 }, (_, k) => { const [y, z] = polar(BAR0 + BAR_L, k * 3.75); return new THREE.Vector3(0, y, z); })), ghostLine);
    tgt.computeLineDistances(); bars.add(tgt);
    function numSprite(text) {
      const cv = document.createElement('canvas'); cv.width = cv.height = 64;
      const x = cv.getContext('2d');
      x.fillStyle = '#f8f9fb'; x.strokeStyle = '#161b26'; x.lineWidth = 3;
      x.beginPath(); x.arc(32, 32, 26, 0, Math.PI * 2); x.fill(); x.stroke();
      x.fillStyle = '#161b26'; x.font = '600 28px Geist Mono, monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 32, 34);
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true }));
      sp.scale.setScalar(0.17); sp.renderOrder = 6;
      return sp;
    }
    bolts.forEach((b) => { const sp = numSprite(String(b.n)); const [y, z] = polar(BAR0 - 0.08 + 0.0, b.a); sp.position.set(0.12, y * 0.955, z * 0.955); bars.add(sp); b.num = sp; });

    // ---------- Detail A: groove and ring at 5:1, facing the camera ----------
    // local 2D coords: u along the pipe axis, v radial, both relative to the ring centre
    const DET_S = 5, DET_POS = new THREE.Vector3(-3.0, 1.35, 0.2);
    const detail = new THREE.Group();
    detail.position.copy(DET_POS);
    detail.lookAt(DET_POS.clone().add(new THREE.Vector3(0.5, 0.55, 1.25)));
    detail.scale.setScalar(DET_S);
    root.add(detail);
    const vto = GRV.to - RING.r0, vti = GRV.ti - RING.r0, vbo = GRV.bo - RING.r0, vbi = GRV.bi - RING.r0;
    const chunkShape = (sgn) => {                  // a slice of flange around the groove, face at u = 0
      const P = [[-0.22, -0.13], [0, -0.13], [0, vti], [-GRV.d, vbi], [-GRV.d, vbo], [0, vto], [0, 0.13], [-0.22, 0.13]];
      return new THREE.Shape(P.map(([u, v]) => new THREE.Vector2(sgn * u, v)));
    };
    const ext = (shape) => new THREE.ExtrudeGeometry(shape, { depth: 0.012, bevelEnabled: false }).translate(0, 0, -0.006);
    const detL = part(ext(chunkShape(1)), matCap, { edges: 20 });
    const detR = part(ext(chunkShape(-1)), matCap, { edges: 20 });
    const detRingMat = toon('#c3ccd8');
    const ringShape = new THREE.Shape(RG.map(([r, x]) => new THREE.Vector2(x, r - RING.r0)));
    const detRing = part(ext(ringShape).translate(0, 0, 0.002), detRingMat, { edges: 20 });
    detail.add(detL, detR, detRing);
    function textSprite(text, w = 256) {
      const cv = document.createElement('canvas'); cv.width = w; cv.height = 48;
      const x = cv.getContext('2d');
      x.fillStyle = '#161b26'; x.font = '500 26px Geist Mono, monospace'; x.textBaseline = 'middle'; x.fillText(text, 4, 26);
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true }));
      sp.scale.set(0.9 * w / 256, 0.17, 1); sp.renderOrder = 6;
      return sp;
    }
    const detTitle = textSprite('DETAIL A · 5:1');
    detTitle.position.copy(DET_POS).add(new THREE.Vector3(0.1, 0.95, 0));
    root.add(detTitle);

    // ---------- hydraulic torque wrench (reacts on the next nut clockwise) ----------
    const wrench = new THREE.Group();
    const wr = new THREE.Group();                  // built for a bolt at angle 0: (y = BC, z = 0)
    wr.add(part(cylX(NUT_RC + 0.05, -0.02, 0.24, 6).translate(0, BC, 0), M.steel));                // socket
    wr.add(part(new THREE.BoxGeometry(0.32, 0.8, 0.46).translate(0.40, BC + 0.14, 0), M.alloy));   // cassette body
    wr.add(part(cylX(0.07, 0.56, 0.78, 16).translate(0, BC + 0.4, 0), M.steel));                    // hose swivel
    const [ny, nz] = polar(BC, 30);
    wr.add(part(new THREE.BoxGeometry(0.12, 0.12, Math.abs(nz) + 0.05).translate(0.30, ny + NUT_RC + 0.12, nz / 2), M.steel));   // reaction arm
    wr.add(part(new THREE.BoxGeometry(0.42, 0.1, 0.16).translate(0.12, ny + NUT_RC + 0.06, nz), M.steel));   // reaction foot on the next nut
    wrench.add(wr); root.add(wrench);

    // ---------- hydraulic tensioners: six tools linked by a hose ring ----------
    const tools = new THREE.Group();
    const toolUnits = SET_A.map((n) => {
      const g = new THREE.Group(); g.rotation.x = -boltAngle(n) * D2R;
      const bridge = new THREE.Mesh(cylX(0.33, 0, 0.36, 32).translate(0, BC, 0), M.glass); bridge.renderOrder = 2;
      g.add(bridge);
      g.add(part(new THREE.CylinderGeometry(0.33, 0.33, 0.36, 32, 1, true).rotateZ(Math.PI / 2).translate(0.18, BC, 0), M.glass, { edges: 0, outline: false }));
      g.add(part(cylX(0.37, 0.36, 0.62, 32).translate(0, BC, 0), M.alloy));              // load cell / cylinder
      const piston = part(cylX(0.22, 0.62, 0.74, 24).translate(0, BC, 0), M.steel);      // puller
      g.add(piston);
      tools.add(g);
      return { g, piston };
    });
    const hose = part(new THREE.TorusGeometry(BC, 0.025, 8, 96).rotateY(Math.PI / 2).translate(0.5, 0, 0), M.rubber, { edges: false, outline: false });
    tools.add(hose);
    root.add(tools);

    // ---------- line fluid when pressurised ----------
    const fluidMat = toon(HUES.red, { transparent: true, opacity: 0, depthWrite: false });
    const fluid = new THREE.Mesh(cylX(BORE_R - 0.01, -1.9, 1.95, 48), fluidMat); fluid.renderOrder = 1;
    root.add(fluid);
    const flow = stream([new THREE.Vector3(-1.9, 0.2, 0.3), new THREE.Vector3(0, 0.2, 0.3), new THREE.Vector3(1.95, 0.2, 0.3)], HUES.red, { count: 26, size: 5, parent: root });

    // ---------- pose ----------
    const F = new Array(N), T = new Array(N);
    let last = null;
    const ease = (a, b, phi) => smooth(a, b, phi);
    function setSection(on) { for (const s of [left, right, ring]) { s.full.visible = !on; s.cut.visible = on; } }
    function pose(theta) {
      const phi = state.phi[0];
      const g = gapU(phi);
      SIM.loads(phi, F); SIM.turns(phi, T);
      // fit-up motions
      ringGrp.position.set(g / 2, (1 - ease(0, 10, phi)) * 1.4, 0);
      // detail A follows the same fit-up and gap, and colours the ring by its stress
      detL.position.x = -g / 2;
      detR.position.x = g / 2 + (1 - ease(10, 22, phi)) * 0.12;
      detRing.position.y = (1 - ease(0, 10, phi)) * 0.2;
      detRingMat.color.set('#c3ccd8').lerp(loaded, clamp01(SIM.joint(phi).sigma / 280));
      rightGrp.position.x = g + (1 - ease(10, 22, phi)) * 1.8;
      bolts.forEach((b, i) => {
        const a = 22 + i * 1.0, p = ease(a, a + 4, phi), q = ease(36 + i * 0.8, 42 + i * 0.8, phi);
        b.stud.visible = phi >= a; b.stud.position.x = -(1 - p) * 2.4;
        b.nutLg.visible = b.nutRg.visible = phi >= 36 + i * 0.8;
        b.nutLg.position.x = -(1 - q) * 0.5; b.nutRg.position.x = g + T_FL + (1 - q) * 0.5;
        b.nutR.rotation.x = -((1 - q) * 6 * Math.PI) - T[i] * 60 * D2R;     // run on, then about 60° per target load
        b.nutLg.rotation.x = (1 - q) * 6 * Math.PI;
        const r = F[i] / FT;
        b.mat.color.copy(steel).lerp(loaded, clamp01(r));
        const bar = barParts[i], L = Math.max(0.002, BAR_L * r);
        bar.scale.y = L; bar.position.set(0, BAR0 + L / 2, 0);
        bar.children[0].material.color.set(r > 1.1 ? '#e5482f' : r > 0.9 ? '#2f7de1' : '#a4afbe');
      });
      // torque wrench: travels to the event's stud, then pulls
      const e = SIM.eventAt(phi);
      const inTorque = phi >= SIM.T0 - 4 && phi < SIM.T1 + 4;
      wrench.visible = inTorque;
      if (inTorque) {
        const k = EVENTS.indexOf(e), cur = e.kind === 'torque' ? e : EVENTS.find((x) => x.kind === 'torque');
        const prev = EVENTS[k - 1]?.kind === 'torque' ? EVENTS[k - 1] : cur;
        const u = e.kind === 'torque' ? clamp01((phi - e.a) / (e.b - e.a)) : 1;
        const m = smooth(0, 0.35, u);
        let a0 = boltAngle(prev.bolt), a1 = boltAngle(cur.bolt);
        if (a1 - a0 > 180) a0 += 360; else if (a0 - a1 > 180) a1 += 360;
        const ang = a0 + (a1 - a0) * m;
        wrench.rotation.x = -ang * D2R;
        const lift = Math.sin(m * Math.PI) * 0.35 + (1 - ease(SIM.T0 - 4, SIM.T0, phi)) * 1.2 + ease(SIM.T1, SIM.T1 + 4, phi) * 1.2;
        wrench.position.x = g + T_FL + NUT_H + 0.01 + lift;
      }
      // tensioners
      const tOn = phi >= 206 && phi < 300;
      tools.visible = tOn;
      if (tOn) {
        const lab = e.tools || '';
        let rot = 0, lift = 0;
        if (lab === 'A' || lab === 'Aoff') rot = 0;
        if (lab === 'B') rot = 30;
        if (lab === 'AB') { const u = (phi - e.a) / (e.b - e.a); rot = 30 * smooth(0.3, 0.7, u); lift = Math.sin(clamp01(u) * Math.PI) * 0.5; }
        if (lab === 'BA') { const u = (phi - e.a) / (e.b - e.a); rot = 30 * (1 - smooth(0.3, 0.7, u)); lift = Math.sin(clamp01(u) * Math.PI) * 0.5; }
        lift += (1 - ease(206, 214, phi)) * 1.2 + ease(292, 300, phi) * 1.2;
        tools.rotation.x = -rot * D2R;
        tools.position.x = g + T_FL + lift;
        const stroke = e.kind === 'tPress' ? clamp01((phi - e.a) / (e.b - e.a)) : e.kind === 'tRun' ? 1 : e.kind === 'tRelease' ? 1 - clamp01((phi - e.a) / (e.b - e.a)) : 0;
        toolUnits.forEach((t) => { t.piston.position.x = stroke * 0.07 * (e.F ? e.F / SIM.F_B : 1); });
      }
      // pressure
      const P = SIM.pressureAt(phi);
      fluidMat.opacity = 0.28 * (P / SIM.P_DES);
      fluid.visible = P > 0.5;
      flow.mat.opacity = P > 0.5 ? 0.9 * (P / SIM.P_DES) : 0; flow.points.visible = P > 0.5;
      let d = last == null ? 0 : theta - last; if (Math.abs(d) > 90) d = 0; last = theta;
      if (P > 0.5) flow.advance(d * 0.02);
    }

    // callouts: gated to when their part is on stage
    const tmp = new THREE.Vector3();
    const hide = (v) => { camera.getWorldDirection(tmp); return v.copy(camera.position).addScaledVector(tmp, -1); };
    const during = (a, b, f) => (v) => { const p = state.phi[0]; return p >= a && p < b ? f(v) : hide(v); };
    const atPolar = (v, x, r, a) => { const [y, z] = polar(r, a); return v.set(x, y, z); };
    const mid = (CUT[0] + CUT[1]) / 2;
    return {
      root,
      pose,
      setLayer(key, on) { if (key === 'section') setSection(on); if (key === 'bars') bars.visible = on; },
      callouts: [
        { n: 1, name: 'R45 octagonal ring', at: during(4, 360, (v) => atPolar(v, ringGrp.position.x, RING.r0 + RING.a, CUT[0] + 2).add(tmp.set(0, ringGrp.position.y, 0))) },
        { n: 2, name: 'Groove, 23° flanks', at: during(0, 360, (v) => atPolar(v, -0.05, GRV.to - 0.02, CUT[0])) },
        { n: 3, name: 'Weld-neck flange', at: during(0, 360, (v) => atPolar(v, -0.9, 1.0, 250)) },
        { n: 4, name: 'Stud, 1-1/8 in', at: during(30, 360, (v) => atPolar(v, 1.15, BC, boltAngle(9))) },
        { n: 5, name: 'Heavy hex nut', at: during(44, 360, (v) => atPolar(v, gapU(state.phi[0]) + T_FL + NUT_H, BC + 0.2, boltAngle(12))) },
        { n: 6, name: 'Hydraulic torque wrench', at: during(SIM.T0, SIM.T1, (v) => wrench.localToWorld(v.set(0, BC + 0.5, 0.2))) },
        { n: 7, name: 'Bolt tensioner', at: during(214, 292, (v) => toolUnits[1].g.localToWorld(v.set(0.5, BC + 0.37, 0))) },
        { n: 8, name: 'Face gap, about 4 mm', at: during(22, 360, (v) => atPolar(v, gapU(state.phi[0]) / 2, R_OD, mid - 25)) },
        { n: 10, name: 'Ring on groove flanks', at: during(0, 360, (v) => detRing.localToWorld(v.set(0, RING.c * 0.6, 0))) },
        { n: 9, name: 'Stud load bar (100 % ring)', at: during(50, 360, (v) => atPolar(v, 0, BAR0 + BAR_L, boltAngle(3))) },
      ],
      readouts: [
        { label: 'Now', value: ({ phi }) => SIM.eventAt(phi).label },
        { label: 'Tool', value: ({ phi }) => {
          const e = SIM.eventAt(phi);
          if (e.kind === 'torque') return { text: `${Math.round(T_TARGET * e.pct)} N·m`, cls: 'on' };
          if (e.kind === 'tPress') return { text: `${Math.round(((e.F * 1000) / SIM.A_TOOL) * 10 * clamp01((phi - e.a) / (e.b - e.a)))} bar`, cls: 'on' };
          if (e.kind === 'tRun') return `${Math.round((e.set === SET_A && phi > 270 ? SIM.P_B : e.set === SET_A ? SIM.P_A : SIM.P_B))} bar held`;
          if (phi >= 300) return `line ${Math.round(SIM.pressureAt(phi))} bar`;
          return '—';
        } },
        { label: 'Studs', value: ({ phi }) => { const j = SIM.joint(phi); return `${Math.round(j.avg)} kN · ${Math.round(j.min)}–${Math.round(j.max)}`; } },
        { label: 'Ring', value: ({ phi }) => { const j = SIM.joint(phi); return `${Math.round(j.gasket)} kN · gap ${SIM.gapAt(phi).toFixed(1)} mm`; } },
      ],
    };
  },
};
