/* =========================================================================
   Mechanism: a constant-load spring support (bell-crank type) holding a hot pipe
   while thermal growth of the riser lifts it, side by side with a variable spring
   hanger on the same pipe.
   Principle (idealised): spring from a fixed point A, a distance d straight above the
   pivot, to a point B on the lever at radius r; load W hangs from the lever at radius L.
   With a zero-free-length spring of rate k, spring moment = k·r·d·cos(beta) and load
   moment = W·L·cos(beta), so k·r·d = W·L balances at every lever angle. Real units use
   a pre-compressed coil spring with maker-specific geometry; here the spring is given a
   small free length so a little deviation shows.
   Sourced (manufacturer guidance / MSS SP-58): constant supports hold load within about
   ±6 % through their travel; variable springs should not vary more than 25 %; travel
   stops stay in for hydrotest and are removed afterwards, before start-up.
   Illustrative: pipe load 20 kN, riser 20 m, alpha 12.5e-6 /°C, spring rates, geometry.
   Scene units: 1 = 100 mm.
   ========================================================================= */
import { HUES, smooth, clamp01 } from '../kit.js';

const W = 20;                 // kN operating (hot) load at each support
const RISER = 20000;          // mm
const ALPHA = 12.5e-6;        // per °C, carbon steel (illustrative mean value)
const T0 = 20;
const tempOp = (x) => Math.round(100 + 350 * x);               // slider: 100..450 °C
const growth = (T) => RISER * ALPHA * (T - T0);                 // mm
// constant support geometry (scene units)
const CS = { x: -4, y: 6.2, L: 3.0, r: 1.6, d: 2.0 };
const K_CS = (W * CS.L) / (CS.r * CS.d);                        // kN per unit, ideal zero-free-length
const L0 = 0.08;                                                // small free length (units): the non-ideal part
const K_VS = 0.05;                                              // kN/mm variable spring rate (illustrative)
const C = { cold: HUES.grey, rel: HUES.ochre, heat: HUES.red, cool: HUES.blue };
const PH = [0, 60, 90, 260];
// procedure: temperature fraction 0..1 through the cycle
const heat = (phi) => (phi < 90 ? 0 : phi < 220 ? smooth(90, 220, phi) : phi < 260 ? 1 : 1 - smooth(260, 350, phi));
const water = (phi) => (phi < 20 ? 0 : phi < 50 ? smooth(20, 30, phi) * (1 - smooth(42, 50, phi)) : 0);   // hydrotest fill and drain
const stopsIn = (phi) => phi < 70;

export function loads(phi, x) {
  const T = T0 + (tempOp(x) - T0) * heat(phi), dTot = growth(tempOp(x)), d = growth(T);   // mm
  const dmm = stopsIn(phi) ? 0 : d;                                                           // stops hold the cold position
  // constant support: lever angle from the pipe position, centred on mid-travel
  const sinB = clamp01(((dmm - dTot / 2) / 100) / CS.L * 0.5 + 0.5) * 2 - 1;
  const b = Math.asin(Math.max(-0.99, Math.min(0.99, sinB)));
  const Bx = CS.r * Math.cos(b), By = CS.r * Math.sin(b), Ax = 0, Ay = CS.d;
  const len = Math.hypot(Ax - Bx, Ay - By), F = K_CS * (len - L0);
  const M = (Bx * (Ay - By) - By * (Ax - Bx)) * F / len;                                      // moment about the pivot
  const cs = M / (CS.L * Math.cos(b));
  // variable spring: set so the hot load equals W
  const vs = W + K_VS * (dTot - dmm);
  const wHydro = water(phi) * 6;                                                              // kN of test water, carried by the stops
  return { T, d: dmm, dTot, beta: b, cs, vs, wHydro, csDev: (cs - W) / W, vsDev: (vs - W) / W, vsRange: (K_VS * dTot) / W };
}

export default {
  id: 'constant',
  meta: {
    pageTitle: 'How a Constant-Load Spring Support Works',
    fig: 'Fig. 08',
    caption: 'Constant-load support (bell-crank) beside a variable spring · hot riser growth',
    title: 'How a <em>constant-load</em> support holds a moving pipe',
    lede: 'A hot riser grows and lifts the line. The bell-crank support keeps pushing the same load whatever its position; the variable spring next to it does not. Load, riser length and geometry are illustrative.',
    titleBlock: { title: 'Constant support', dwg: 'PS-CLS-008', scale: 'NTS' },
    alt: 'Interactive 3D constant-load spring support and variable spring hanger on a pipe with thermal growth',
    layout: 'sheet',
  },
  cycle: 360,
  start: 2,
  phases: [
    { name: 'Installed cold', nick: 'lock', list: 'Cold', short: 'COLD', key: 'Installed, hydrotest', color: C.cold,
      text: 'Both supports arrive set to their cold position with travel stops locked in. The line is hydrotested like that: the extra water weight goes into the stops, so the springs are never overloaded.' },
    { name: 'Release', nick: 'pins out', list: 'Release', short: 'RELEASE', key: 'Stops removed', color: C.rel,
      text: 'After the hydrotest and before start-up the red travel stops come out. Now each support carries the pipe on its spring alone, and the indicator sits on the cold mark.' },
    { name: 'Heat-up', nick: 'grow', list: 'Heat', short: 'HEAT-UP', key: 'Riser grows', color: C.heat,
      text: 'As the line heats the 20 m riser grows and lifts the run. The bell-crank turns, its spring arm moving so the spring moment matches the load moment at every angle: the load barely changes. The variable spring relaxes as it rises, so it carries less and less.' },
    { name: 'Cool-down', nick: 'settle', list: 'Cool', short: 'COOL', key: 'Back to cold', color: C.cool,
      text: 'On shutdown the riser shrinks and both supports go back down. A constant support suits big travels like this; a variable spring is only allowed where its load changes by no more than 25 %.' },
  ],
  bounds: () => PH,
  instances: { count: 1, label: 'Support', short: 'Support', offset: [0] },
  driver: {
    inputLabel: 'Operating temperature',
    inputHint: 'Sets how far the riser grows (alpha × ΔT × 20 m).',
    input: 0.5,
    target: () => 10,
    inputFormat: (x) => `${tempOp(x)} °C`,
    inertia: 3,
    degPerSec: (r) => r * 2.2,
  },
  speeds: [4, 2, 1],
  speed: 1,
  gauge: { max: 140, minor: 5, major: 20, label: 'TRAVEL · mm', unit: 'mm', value: (s) => loads(s.phi[0], s.input).d, readout: (v) => Math.round(v) },
  plot: { label: 'Variable spring load through the cycle (kN)', x: (phi) => phi / 360, y: (phi, s) => loads(phi, s.input).vs, yUnit: 'kN', xTicks: ['cold', 'cycle', 'cold'], yMin: 30 },
  chart: { label: 'Cycle', note: 'Drag to scrub. Move the temperature slider to see when a variable spring stops being acceptable.', markers: [{ at: 20, kind: 'tick' }, { at: 50, kind: 'tick' }, { at: 220, kind: 'tick' }] },
  layers: [{ key: 'glass', label: 'See-through', on: true }],
  view: { target: [0.2, 1.6, 0], dir: [0.35, 0.28, 1], radius: 10.5, radiusFigure: 10, radiusCompact: 12, minDist: 6, maxDist: 80,
    box: [[-10.5, -9.5, -1.8], [8.5, 9.8, 1.8]] },
  compactCallouts: [1, 2, 3, 5, 7, 9],

  build(kit, { state }) {
    const { THREE, part, ghost, M, xCyl, scene, camera, springGeometry, toon, markLine } = kit;
    const root = new THREE.Group(); scene.add(root);
    const glassBits = [];
    const box = (sx, sy, sz, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(sx, sy, sz).translate(x, y, z);
    const cylY = (r, y0, y1, seg = 32) => new THREE.CylinderGeometry(r, r, y1 - y0, seg).translate(0, (y0 + y1) / 2, 0);
    const cylZ = (r, z0, z1, seg = 24) => new THREE.CylinderGeometry(r, r, z1 - z0, seg).rotateX(Math.PI / 2).translate(0, 0, (z0 + z1) / 2);
    const cylX = (r, x0, x1, seg = 48) => xCyl(r, x1 - x0, seg).translate((x0 + x1) / 2, 0, 0);
    function glass(geo, parent) { const m = new THREE.Mesh(geo, M.glass); m.renderOrder = 2; const g = ghost(geo); parent.add(m, g); glassBits.push(m); return m; }
    const RP = 1.62;                                   // 12 in pipe

    // ---------- structure: beam overhead ----------
    root.add(part(box(17, 0.15, 1.6, 0.5, 9.75), M.dark), part(box(17, 0.15, 1.6, 0.5, 9.0), M.dark), part(box(17, 0.6, 0.12, 0.5, 9.375), M.dark));

    // ---------- the pipe: hot run on top of a riser, anchored at the bottom ----------
    const pipeMat = toon('#c3ccd8');
    const pipe = new THREE.Group(); root.add(pipe);
    pipe.add(part(cylX(RP, -7, 8.5, 64), pipeMat));
    pipe.add(part(new THREE.TorusGeometry(2.4, RP, 24, 32, Math.PI / 2).rotateZ(Math.PI / 2).translate(-7, -2.4, 0), pipeMat, { edges: 50 }));
    const riser = part(cylY(RP, 0, 1, 64), pipeMat, { edges: 50 }); root.add(riser);
    root.add(part(box(5.5, 0.8, 4.0, -9.4, -9.4), M.dark));                          // anchor at the bottom of the riser
    const breakA = part(box(4, 0.06, 0.06, -9.4, -5.6).rotateZ(0.2), M.dark, { edges: false }); root.add(breakA);
    const clamps = []; for (const x of [-1, 4]) { const c = part(new THREE.TorusGeometry(RP + 0.08, 0.1, 8, 48).rotateY(Math.PI / 2).translate(x, 0, 0), M.dark, { edges: false }); pipe.add(c); clamps.push(c); }

    // ---------- constant support: housing, lever, spring, load rod, indicator, travel stop ----------
    const cs = new THREE.Group(); root.add(cs);
    glass(box(4.4, 3.8, 1.3, CS.x + 1.6, CS.y + 0.4), cs);
    cs.add(part(cylY(0.12, CS.y + 2.3, 9.0), M.dark), part(box(0.6, 0.3, 0.6, CS.x + 0.0, CS.y + 2.3), M.steel));     // hanger rod and lug to the beam
    cs.add(part(cylZ(0.12, -0.75, 0.75).translate(CS.x, CS.y, 0), M.valve));                                                // pivot pin
    cs.add(part(cylZ(0.1, -0.75, 0.75).translate(CS.x, CS.y + CS.d, 0), M.valve));                                         // spring anchor A
    const lever = new THREE.Group(); lever.position.set(CS.x, CS.y, 0); cs.add(lever);
    lever.add(part(box(CS.L + 0.4, 0.3, 0.35, CS.L / 2, 0, 0), M.alloy));
    lever.add(part(cylZ(0.14, -0.3, 0.3).translate(CS.r, 0, 0), M.valve), part(cylZ(0.12, -0.3, 0.3).translate(CS.L, 0, 0), M.valve));
    const ptr = markLine(0.6, 0.0); ptr.rotation.z = -Math.PI / 2; ptr.position.set(CS.L + 0.2, 0, 0.7); lever.add(ptr);
    const spring = part(springGeometry(0.32, 11, 0.05), toon(HUES.ochre), { edges: false }); cs.add(spring);
    const loadRod = part(cylY(0.1, 0, 1, 12), M.dark, { edges: false }); cs.add(loadRod);
    // travel indicator plate with cold (C) and hot (H) marks
    const plate = part(box(0.08, 1.6, 0.9, CS.x + CS.L + 0.55, CS.y, 0.2), M.ceramic, { edges: 20 }); cs.add(plate);
    const markC = part(box(0.1, 0.05, 0.5, CS.x + CS.L + 0.6, 0, 0.2), toon(HUES.blue), { edges: false });
    const markH = part(box(0.1, 0.05, 0.5, CS.x + CS.L + 0.6, 0, 0.2), toon(HUES.red), { edges: false }); cs.add(markC, markH);
    const stopCS = part(cylZ(0.11, -1.0, 1.0), toon(HUES.red), { edges: false }); cs.add(stopCS);

    // ---------- variable spring hanger: can, spring, piston, rod, scale ----------
    const VX = 4, CAN0 = 5.5, CAN1 = 8.3;
    const vs = new THREE.Group(); root.add(vs);
    glass(cylY(0.95, CAN0, CAN1, 48).translate(VX, 0, 0), vs);
    vs.add(part(cylY(0.12, CAN1, 9.0).translate(VX, 0, 0), M.dark), part(cylY(1.0, CAN1 - 0.1, CAN1, 48).translate(VX, 0, 0), M.steel), part(cylY(1.0, CAN0, CAN0 + 0.1, 48).translate(VX, 0, 0), M.steel));
    const vspring = part(springGeometry(0.75, 6, 0.09), toon(HUES.ochre), { edges: false }); vs.add(vspring);
    const piston = part(cylY(0.82, 0, 0.12, 48), M.alloy); vs.add(piston);
    const vrod = part(cylY(0.1, 0, 1, 12), M.dark, { edges: false }); vs.add(vrod);
    const vptr = markLine(0.5, 0.0); vptr.rotation.z = -Math.PI / 2; vs.add(vptr);
    const stopVS = part(cylZ(0.09, -1.2, 1.2), toon(HUES.red), { edges: false }); vs.add(stopVS);

    // ---------- pose ----------
    const cold = new THREE.Color('#c3ccd8'), hotC = new THREE.Color('#e5482f');
    const up = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3();
    function pose() {
      const phi = state.phi[0], x = state.input, L = loads(phi, x);
      const dy = L.d / 100, dTot = L.dTot / 100;
      pipe.position.y = dy;
      pipeMat.color.copy(cold).lerp(hotC, 0.55 * clamp01((L.T - 20) / 430));
      riser.scale.y = 9 - 2.4 + dy; riser.position.set(-9.4 - 0.22 + 0.22, -9.0, 0); riser.position.x = -9.4;
      // constant support lever, spring and rod
      lever.rotation.z = L.beta;
      const Bx = CS.x + CS.r * Math.cos(L.beta), By = CS.y + CS.r * Math.sin(L.beta);
      dir.set(CS.x - Bx, CS.y + CS.d - By, 0); const len = dir.length(); dir.normalize();
      spring.position.set(Bx, By, 0); spring.quaternion.setFromUnitVectors(up, dir); spring.scale.set(1, len, 1);
      const Lx = CS.x + CS.L * Math.cos(L.beta), Ly = CS.y + CS.L * Math.sin(L.beta);
      loadRod.position.set(Lx, RP + 0.1 + dy, 0); loadRod.scale.y = Ly - (RP + 0.1 + dy);
      const yC = CS.y + CS.L * Math.sin(Math.asin(-dTot / 2 / CS.L)), yH = CS.y + CS.L * Math.sin(Math.asin(dTot / 2 / CS.L));
      markC.position.y = yC; markH.position.y = yH;
      stopCS.visible = stopsIn(phi) || (phi < 80); stopCS.position.set(CS.x + CS.L - 0.2, yC, (phi >= 60 ? smooth(60, 80, phi) : 0) * 2.2);
      // variable spring: piston follows the pipe, spring between can bottom and piston
      const pY = CAN0 + 1.1 + dy;
      piston.position.set(VX, pY, 0);
      vspring.position.set(VX, CAN0 + 0.1, 0); vspring.scale.set(1, pY - (CAN0 + 0.1), 1); vspring.quaternion.identity();
      vrod.position.set(VX, RP + 0.1 + dy, 0); vrod.scale.y = pY - (RP + 0.1 + dy);
      vptr.position.set(VX + 1.0, pY + 0.06, 0.5);
      stopVS.visible = phi < 80; stopVS.position.set(VX, pY + 0.4, (phi >= 60 ? smooth(60, 80, phi) : 0) * 2.4);
    }
    const tmp = new THREE.Vector3();
    const hide = (v) => { camera.getWorldDirection(tmp); return v.copy(camera.position).addScaledVector(tmp, -1); };
    const during = (a, b, f) => (v) => { const p = state.phi[0]; return p >= a && p < b ? f(v) : hide(v); };
    return {
      root, pose,
      setLayer(key, on) { if (key === 'glass') glassBits.forEach((m) => { m.visible = on; }); },
      callouts: [
        { n: 1, name: 'Constant-load support', at: during(0, 360, (v) => v.set(CS.x - 0.4, CS.y + 1.9, 0.65)) },
        { n: 2, name: 'Bell-crank lever + pivot', at: during(0, 360, (v) => lever.localToWorld(v.set(0.9, 0.15, 0.18))) },
        { n: 3, name: 'Spring (moment matched)', at: during(0, 360, (v) => spring.localToWorld(v.set(0.32, 0.5, 0))) },
        { n: 4, name: 'Travel indicator, C and H marks', at: during(0, 360, (v) => v.set(CS.x + CS.L + 0.6, CS.y + 0.6, 0.65)) },
        { n: 5, name: 'Travel stop (red)', at: during(0, 75, (v) => stopCS.localToWorld(v.set(0, 0, 0.9))) },
        { n: 6, name: 'Load rod + pipe clamp', at: during(0, 360, (v) => loadRod.localToWorld(v.set(0.1, 0.5, 0))) },
        { n: 7, name: 'Variable spring hanger', at: during(0, 360, (v) => v.set(VX + 0.95, CAN1 - 0.4, 0.3)) },
        { n: 8, name: 'Variable spring', at: during(0, 360, (v) => vspring.localToWorld(v.set(0.75, 0.5, 0))) },
        { n: 9, name: 'Hot pipe run', at: during(0, 360, (v) => pipe.localToWorld(v.set(6.5, RP * 0.7, RP * 0.7))) },
        { n: 10, name: 'Riser, 20 m (shown short)', at: during(0, 360, (v) => v.set(-9.4 + RP * 0.7, -6.8, RP * 0.7)) },
        { n: 11, name: 'Anchor', at: during(0, 360, (v) => v.set(-7.0, -9.0, 2.0)) },
      ],
      readouts: [
        { label: 'Pipe', value: ({ phi, s }) => { const L = loads(phi, s.input); return `${Math.round(L.T)} °C · up ${Math.round(L.d)} of ${Math.round(L.dTot)} mm`; } },
        { label: 'Constant', value: ({ phi, s }) => { const L = loads(phi, s.input); return { text: `${L.cs.toFixed(1)} kN (${L.csDev >= 0 ? '+' : ''}${(L.csDev * 100).toFixed(1)} %)`, cls: Math.abs(L.csDev) <= 0.06 ? 'on' : 'hot' }; } },
        { label: 'Variable', value: ({ phi, s }) => { const L = loads(phi, s.input); return { text: `${L.vs.toFixed(1)} kN (+${(L.vsDev * 100).toFixed(0)} %)`, cls: L.vsRange > 0.25 ? 'hot' : '' }; } },
        { label: 'Verdict', value: ({ phi, s }) => { const L = loads(phi, s.input); return L.wHydro > 0.1 ? { text: `hydrotest: stops carry +${L.wHydro.toFixed(1)} kN`, cls: 'hot' } : L.vsRange > 0.25 ? { text: `variable spring ${Math.round(L.vsRange * 100)} % > 25 %`, cls: 'hot' } : `variable spring ${Math.round(L.vsRange * 100)} % ≤ 25 %`; } },
      ],
    };
  },
};
