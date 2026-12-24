/* =========================================================================
   Mechanism: tube-to-tubesheet joints, made in front of you on one tubesheet,
   three tubes side by side in a sectioned block:
     1  expanded into two grooves (roller expansion)
     2  expanded + seal welded (the weld only seals; the expansion carries load)
     3  strength welded (+ light expansion): the weld carries the load
   Sourced (secondary summaries of TEMA / ASME): TEMA calls for two grooves about
   1/8 in (3.2 mm) wide by 1/64 in (0.4 mm) deep for roller expansion, at least two
   when the tubesheet is over 1 in thick; ASME VIII-1 UW-20 recognises full-strength,
   partial-strength and seal welds; a seal weld only stops leakage while the
   expansion holds the tube. Wall thinning targets, sizes and the pull-out comparison
   are illustrative. Scene units: 1 = 10 mm (tube 25.4 OD x 2.1 wall).
   ========================================================================= */
import { HUES, smooth, clamp01 } from '../kit.js';

const RO = 1.27, T = 0.21, RI = RO - T;            // 25.4 mm OD tube, 2.11 mm wall
const TS = 4.0;                                     // tubesheet thickness (40 mm)
const PITCH = 3.6, XS = [-PITCH, 0, PITCH];        // three tube positions along x
const GROOVES = [1.2, 2.4];                         // groove centres measured in from the shell-side face (illustrative)
const GW = 0.32, GD = 0.04;                         // 3.2 mm wide, 0.4 mm deep
const THIN = 0.07;                                  // 7 % wall reduction target (illustrative)
const S = [
  { n: 'Drill + ream tube holes', a: 0, b: 25 },
  { n: 'Cut two grooves (joint 1)', a: 25, b: 50 },
  { n: 'Insert tubes', a: 50, b: 75 },
  { n: 'Expand joint 1 into grooves', a: 75, b: 125 },
  { n: 'Expand joint 2', a: 125, b: 165 },
  { n: 'Seal weld joint 2', a: 165, b: 205 },
  { n: 'Strength weld joint 3', a: 205, b: 255 },
  { n: 'Light expansion joint 3', a: 255, b: 285 },
  { n: 'Pull-out comparison', a: 285, b: 360 },
];
const PH = [0, 75, 165, 285];
const stepOf = (phi) => { let k = 0; for (let j = 0; j < S.length; j++) if (phi >= S[j].a) k = j; return k; };
const expand = (phi, j) => (j === 0 ? smooth(75, 125, phi) : j === 1 ? smooth(125, 165, phi) : 0.4 * smooth(255, 285, phi));
// illustrative pull-out strength as a fraction of tube axial strength
const PULL = [0.72, 0.74, 1.05];          // shape of the comparison only, after the trend in the cited study (expanded-only below tube strength, welded above)

export default {
  id: 'tubejoint',
  meta: {
    pageTitle: 'Tube-to-Tubesheet Joints', fig: 'Fig. 13',
    caption: 'Tube-to-tubesheet joints · grooved expansion · seal weld · strength weld',
    title: 'Three ways to fix a <em>tube</em> in a tubesheet',
    lede: 'One tubesheet cut open through three tubes: expanded into grooves, expanded and seal welded, and strength welded. Groove size and the UW-20 weld types are from secondary sources; sizes, thinning and the pull-out comparison are illustrative.',
    titleBlock: { title: 'Tube joints', dwg: 'TJ-3WAY-013', scale: '2:1' }, alt: 'Interactive 3D section of three tube-to-tubesheet joint types', layout: 'sheet',
  },
  cycle: 360, start: 2,
  phases: [
    { name: 'Prepare', nick: 'holes', list: 'Prepare', short: 'PREPARE', key: 'Holes, grooves, tubes in', color: HUES.grey,
      text: 'Holes are drilled and reamed a little over the tube OD. For roller expansion, TEMA calls for two grooves about 3.2 mm wide by 0.4 mm deep cut into the hole wall; at least two when the tubesheet is over 25 mm thick. Then the tubes go in.' },
    { name: 'Expanded', nick: 'roll', list: 'Expand', short: 'EXPAND', key: 'Joint 1: grooved expansion', color: HUES.ochre,
      text: 'A roller expander thins the tube wall by a set amount (about 7 % here), pressing the tube hard against the hole. The metal flows into the grooves and locks there, which gives most of the pull-out strength and the seal. No welding: easy to re-roll, but sealing relies on contact pressure alone.' },
    { name: 'Seal welded', nick: 'seal', list: 'Seal', short: 'SEAL WELD', key: 'Joint 2: expand + seal weld', color: HUES.red,
      text: 'Joint 2 is expanded first, then a small fillet is run round the tube end. The seal weld is only a second leak barrier; the expansion still holds the tube. Used where even a small leak between shell and tube side matters.' },
    { name: 'Strength welded', nick: 'strength', list: 'Strength', short: 'STRENGTH', key: 'Joint 3: strength weld', color: HUES.blue,
      text: 'Joint 3 gets a larger groove-and-fillet weld sized so the weld itself carries the full tube load (a full-strength weld in ASME UW-20 terms), followed by a light expansion just to close the crevice behind it. Used at high pressure, high temperature or cycling service.' },
  ],
  bounds: () => PH,
  instances: { count: 1, label: 'Joints', short: 'Joints', offset: [0] },
  driver: { inputLabel: 'Pace', inputHint: 'Steps per minute.', input: 0.4, target: (x) => 4 + 26 * x, inputFormat: (x) => `${Math.round(4 + 26 * x)} steps/min`, inertia: 2, degPerSec: (spm) => (spm / 60) * (360 / S.length) },
  speeds: [4, 2, 1], speed: 2,
  gauge: { max: 10, red: 9, minor: 0.5, major: 2, label: 'WALL THINNING · %', unit: '%', value: (s) => 100 * THIN * Math.max(expand(s.phi[0], 0), expand(s.phi[0], 1)), readout: (v) => v.toFixed(1) },
  plot: { label: 'Pull-out load as the joints are tested (fraction of tube strength)', x: (phi) => phi / 360, y: (phi) => (phi < 285 ? 0 : PULL[2] * smooth(285, 340, phi)), yUnit: '×', xTicks: ['prepare', 'joints', 'test'], yMin: 1.2 },
  chart: { label: 'Procedure', note: 'Drag to scrub. The section is cut through the middle of all three tubes.', markers: S.filter((s) => !PH.includes(s.a)).map((s) => ({ at: s.a, kind: 'tick' })) },
  layers: [{ key: 'section', label: 'Section', on: true }],
  actions: [{ label: 'Compare joints', run: () => window.__sheet?.jumpTo(330, 0) }],
  view: { target: [0, -3.0, 2], dir: [0.45, 0.45, 1], radius: 8.6, radiusFigure: 8.2, radiusCompact: 10, minDist: 4, maxDist: 60, box: [[-6.5, -2.7, -6], [6.5, 2.7, 6]] },
  compactCallouts: [1, 2, 3, 5, 6],

  build(kit, { state }) {
    const { THREE, part, M, scene, camera, toon } = kit;
    const root = new THREE.Group(); scene.add(root);
    const cylZ = (r, z0, z1, seg = 40, open = false) => new THREE.CylinderGeometry(r, r, z1 - z0, seg, 1, open).rotateX(Math.PI / 2).translate(0, 0, (z0 + z1) / 2);
    const tubeMat = toon('#d39a63', { side: THREE.DoubleSide }), weldMat = toon('#7b8494');

    // ---------- 3D: a tubesheet block, tube-side face towards the viewer at z = TS ----------
    const sheetS = new THREE.Shape(); sheetS.moveTo(-6, -2.6); sheetS.lineTo(6, -2.6); sheetS.lineTo(6, 2.6); sheetS.lineTo(-6, 2.6); sheetS.closePath();
    XS.forEach((x) => { const h = new THREE.Path(); h.absarc(x, 0, RO + 0.02, 0, Math.PI * 2, true); sheetS.holes.push(h); });
    root.add(part(new THREE.ExtrudeGeometry(sheetS, { depth: TS, bevelEnabled: false, curveSegments: 40 }), M.steel, { edges: 25 }));
    const chamfer = part(new THREE.TorusGeometry(RO + 0.14, 0.1, 6, 40).translate(XS[2], 0, TS - 0.02), M.dark, { edges: false }); root.add(chamfer);
    // tubes: hollow cylinders running back through the sheet and out of the shell-side face
    const tubes = XS.map((x) => { const g = new THREE.Group(); g.add(part(cylZ(RO, -6, TS + 0.15, 40, true), tubeMat, { edges: false }), part(cylZ(RI, -6, TS + 0.15, 40, true), tubeMat, { edges: false })); const lip = part(new THREE.RingGeometry(RI, RO, 40).translate(0, 0, TS + 0.15), tubeMat, { edges: false }); g.add(lip); g.position.x = x; root.add(g); return g; });
    const sealW = part(new THREE.TorusGeometry(RO + 0.08, 0.12, 8, 48).translate(XS[1], 0, TS + 0.06), weldMat, { edges: false }); root.add(sealW);
    const strW = part(new THREE.TorusGeometry(RO + 0.2, 0.26, 10, 48).translate(XS[2], 0, TS + 0.08), weldMat, { edges: false }); root.add(strW);
    const expander = new THREE.Group(); root.add(expander);
    expander.add(part(cylZ(0.4, TS + 0.4, TS + 6, 16), M.dark), part(cylZ(RI * 0.7, 0.3, TS + 0.4, 24), M.valve));
    const torch = new THREE.Group(); root.add(torch);
    torch.add(part(new THREE.CylinderGeometry(0.3, 0.18, 2.6, 16).translate(0, 1.3, 0).rotateX(Math.PI / 4), M.dark));
    const arcGlow = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 12), new THREE.MeshBasicMaterial({ color: 0x7fb8ff })); torch.add(arcGlow);

    // ---------- 2D: section through all three joints, drawn to the same illustrative scale ----------
    const inset = document.createElement('div');
    inset.style.cssText = 'position:absolute;z-index:4;background:rgba(248,249,251,.96);border:1px solid #161b26;font:11px/1.3 "Geist Mono",monospace;color:#161b26;pointer-events:none';
    document.getElementById('detail')?.appendChild(inset);
    const K = 34, W = 3 * 190, H = 236;                // px per scene unit (10 mm) and panel size
    const hatch = '<pattern id="tjh" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="#8a93a3" stroke-width="1"/></pattern>';
    function panel(j, phi) {
      const ox = j * 190 + 34, top = 40, bot = top + TS * K;          // tubesheet from top (tube-side face) to bot (shell side)
      const e = expand(phi, j), tIn = phi >= 50;
      const rh = (RO + 0.02) * K, ro = (RO + 0.02 * e) * K, ri = (RI + (0.02 + THIN * T) * e) * K, x0 = ox + 86;   // tube axis at x0; show the left wall only
      const left = x0 - rh;                                                   // hole wall
      // sheet outline (left of the hole), grooves for joint 1, chamfer for joint 3
      let sp = `M${ox - 24} ${top} L${j === 2 ? left - 0.35 * K : left} ${top}`;
      if (j === 2) sp += ` L${left} ${top + 0.35 * K}`;
      const gz = (z) => top + (TS - z) * K;                                    // groove z measured from the shell side
      if (j === 0 && phi >= 30) for (const g of [...GROOVES].reverse()) { const d = GD * K * 3 * Math.min(1, (phi - 25) / 25); sp += ` L${left} ${gz(g) - GW * K / 2} L${left - d} ${gz(g) - GW * K / 2} L${left - d} ${gz(g) + GW * K / 2} L${left} ${gz(g) + GW * K / 2}`; }
      sp += ` L${left} ${bot} L${ox - 24} ${bot} Z`;
      let out = `<path d="${sp}" fill="url(#tjh)" stroke="#161b26" stroke-width="1.2"/>`;
      if (tIn) {
        // tube wall: from above the face down past the shell side; expanded part bulges to the hole wall and into the grooves
        const wallT = (ro - ri);
        let tp = `M${x0 - RO * K} ${top - 0.15 * K} L${x0 - RO * K} ${top + 0.3 * K}`;
        tp += ` L${x0 - ro} ${top + 0.5 * K}`;
        if (j === 0 && e > 0) for (const g of [...GROOVES].reverse()) { const d = GD * K * 3 * e; tp += ` L${x0 - ro} ${gz(g) - GW * K / 2 + 2} L${x0 - ro - d} ${gz(g) - GW * K / 2 + 3} L${x0 - ro - d} ${gz(g) + GW * K / 2 - 3} L${x0 - ro} ${gz(g) + GW * K / 2 - 2}`; }
        tp += ` L${x0 - ro} ${bot - 0.3 * K} L${x0 - RO * K} ${bot} L${x0 - RO * K} ${bot + 0.9 * K} L${x0 - RI * K} ${bot + 0.9 * K} L${x0 - RI * K} ${bot} L${x0 - ri} ${bot - 0.3 * K} L${x0 - ri} ${top + 0.5 * K} L${x0 - RI * K} ${top + 0.3 * K} L${x0 - RI * K} ${top - 0.15 * K} Z`;
        out += `<path d="${tp}" fill="#e8b98c" stroke="#161b26" stroke-width="1.2"/>`;
        out += `<line x1="${x0}" y1="${top - 12}" x2="${x0}" y2="${bot + 28}" stroke="#8a93a3" stroke-dasharray="6 3 1 3"/>`;
        if (wallT > 0 && e > 0.05) out += `<text x="${x0 - ri + 4}" y="${(top + bot) / 2}" font-size="10" fill="#4a5263">-${(THIN * 100 * e).toFixed(1)} %</text>`;
      }
      // welds
      const sw = smooth(170, 200, phi), tw = smooth(210, 250, phi);
      if (j === 1 && sw > 0.02) { const s = 0.32 * K * sw; out += `<path d="M${x0 - RO * K} ${top - 0.15 * K} L${x0 - RO * K - s} ${top} L${x0 - RO * K} ${top - s} Z" fill="#7b8494" stroke="#161b26"/>`; }
      if (j === 2 && tw > 0.02) { const s = tw; out += `<path d="M${x0 - RO * K} ${top + 0.35 * K * s} L${left - 0.35 * K * s} ${top} L${x0 - RO * K - 0.75 * K * s} ${top - 0.05 * K} L${x0 - RO * K} ${top - 0.55 * K * s} Z" fill="#7b8494" stroke="#161b26"/>`; }
      const title = ['1 · Expanded, 2 grooves', '2 · Expanded + seal weld', '3 · Strength weld'][j];
      const note = [phi >= 75 ? 'expansion: load + seal' : 'grooves cut', phi >= 165 ? 'expansion: load; weld: seal' : 'expanded', phi >= 205 ? 'weld: load + seal' : 'chamfer for the weld'][j];
      return `<g>${out}<text x="${ox - 22}" y="18" font-size="11" font-weight="600">${title}</text><text x="${ox - 22}" y="${H - 8}" font-size="10" fill="#4a5263">${note}</text></g>`;
    }
    const drawInset = (phi) => {
      inset.innerHTML = `<div style="padding:4px 8px;border-bottom:1px solid #cfd6e0;font-weight:500">SECTION A-A · HALF SECTIONS · TUBE SIDE UP · GROOVE DEPTH ×3</div><svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${hatch}</defs>${[0, 1, 2].map((j) => panel(j, phi)).join('')}</svg>`;
    };

    // ---------- pose ----------
    let lastKey = '';
    function pose() {
      const phi = state.phi[0], P = (a, b) => smooth(a, b, phi);
      tubes.forEach((g, j) => { g.visible = phi >= 50; g.position.z = -(1 - P(50 + j * 6, 68 + j * 6)) * 8; });
      chamfer.visible = true;
      const tgt = phi < 125 ? 0 : phi < 165 ? 1 : 2;
      expander.visible = (phi >= 75 && phi < 165) || (phi >= 255 && phi < 285);
      expander.position.set(XS[tgt], 0, 0); expander.rotation.z = phi * 0.5;
      sealW.visible = phi >= 170; sealW.scale.setScalar(0.6 + 0.4 * P(170, 200));
      strW.visible = phi >= 210; strW.scale.setScalar(0.6 + 0.4 * P(210, 250));
      torch.visible = (phi >= 165 && phi < 205) || (phi >= 205 && phi < 255);
      const tx = phi < 205 ? XS[1] : XS[2], u = phi < 205 ? P(165, 205) : P(205, 255), a = u * Math.PI * 2;
      torch.position.set(tx + (RO + 0.3) * Math.cos(a), (RO + 0.3) * Math.sin(a), TS + 0.25);
      const key = Math.round(phi * 2);
      if (key !== lastKey) { lastKey = key; drawInset(phi); }
      // pin the section drawing to the free area under the model
      const st = document.getElementById('stage').getBoundingClientRect();
      const lp = document.querySelector('.phase-panel')?.getBoundingClientRect(), rp = document.querySelector('.instr-panel')?.getBoundingClientRect(), cp = document.querySelector('.chart-panel')?.getBoundingClientRect();
      const narrow = innerWidth < 960;
      const L = !narrow && lp?.width ? lp.right + 12 : 8, R = !narrow && rp?.width ? rp.left - 12 : innerWidth - 8, B = !narrow && cp?.height ? cp.top - 10 : st.bottom - 8;
      const sc = Math.min(1, (R - L) / (W + 2));
      inset.style.transformOrigin = 'left bottom'; inset.style.transform = `scale(${sc.toFixed(3)})`;
      inset.style.left = `${Math.round(L + Math.max(0, (R - L - (W + 2) * sc) / 2) - st.left)}px`; inset.style.bottom = `${Math.round(st.bottom - B)}px`;
    }
    const tmp = new THREE.Vector3();
    const hide = (v) => { camera.getWorldDirection(tmp); return v.copy(camera.position).addScaledVector(tmp, -1); };
    const during = (a, b, f) => (v) => { const p = state.phi[0]; return p >= a && p < b ? f(v) : hide(v); };
    return {
      root, pose,
      setLayer(key, on) { if (key === 'section') inset.style.display = on ? '' : 'none'; },
      callouts: [
        { n: 1, name: 'Joint 1: expanded into grooves', at: during(52, 360, (v) => v.set(XS[0] - RO, 0.4, TS + 0.15)) },
        { n: 2, name: 'Joint 2: expanded + seal weld', at: during(52, 360, (v) => v.set(XS[1], RO + 0.1, TS + 0.15)) },
        { n: 3, name: 'Joint 3: strength weld', at: during(52, 360, (v) => v.set(XS[2] + RO + 0.3, 0.3, TS + 0.2)) },
        { n: 4, name: 'Tubesheet', at: during(0, 360, (v) => v.set(-5.2, 2.2, TS)) },
        { n: 5, name: 'Roller expander', at: during(78, 165, (v) => expander.localToWorld(v.set(0, 0.4, TS + 4))) },
        { n: 6, name: 'Weld chamfer', at: during(0, 210, (v) => v.set(XS[2], -RO - 0.14, TS)) },
        { n: 7, name: 'TIG torch', at: during(167, 255, (v) => torch.localToWorld(v.set(0, 1.4, 1.4))) },
      ],
      readouts: [
        { label: 'Now', value: ({ phi }) => S[stepOf(phi)].n },
        { label: 'Joint 1', value: ({ phi }) => (phi < 75 ? 'grooved hole' : phi < 125 ? `rolling · ${(THIN * 100 * expand(phi, 0)).toFixed(1)} %` : phi < 285 ? { text: 'expanded into 2 grooves', cls: 'on' } : `pull-out ≈ ${PULL[0].toFixed(2)} × tube`) },
        { label: 'Joint 2', value: ({ phi }) => (phi < 125 ? 'plain hole' : phi < 165 ? 'rolling' : phi < 205 ? 'seal welding' : phi < 285 ? { text: 'expanded + seal weld', cls: 'on' } : `pull-out ≈ ${PULL[1].toFixed(2)} × tube`) },
        { label: 'Joint 3', value: ({ phi }) => (phi < 205 ? 'chamfered hole' : phi < 255 ? 'strength welding' : phi < 285 ? 'light roll' : { text: `≈ ${PULL[2].toFixed(2)} × tube: tube fails first`, cls: 'on' }) },
      ],
    };
  },
};
