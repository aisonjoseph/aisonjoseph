/* =========================================================================
   Mechanism: a forced-draft air-cooled heat exchanger (air-fin cooler) bay, built
   and run, with the two header types side by side:
     left  = removable cover-plate header (inlet/outlet, pass partition, nozzles on the box)
     right = plug-type header (return), a shoulder plug opposite every tube
   Plug detail switches between a single plug (shoulder plug + gasket) and a double
   plug (inner plug + gasket + outer plug).
   API 661 (as summarised in the sources): plug, removable cover-plate and bonnet
   headers are options below about 435 psig (3 MPa); plug headers above that or in
   hydrogen service; plugs are shoulder type with straight threads and hex heads,
   hollow plugs not allowed; a cover plate must come off without disturbing the
   header piping. Everything else (sizes, tube count, fan speed) is illustrative.
   Scene units: 1 = 100 mm; tube length drawn short.
   ========================================================================= */
import { HUES, smooth, clamp01 } from '../kit.js';
import { threadedPart } from '../threads.js';

const XT = 6.0, XB = 7.4;                     // tubesheet inner face, header outer face
const HY = 1.35, HZ = 2.6, WALL = 0.15;       // header box half-height / half-width
const ROWS = [0.78, 0.26, -0.26, -0.78];
const TUBES = ROWS.flatMap((y, r) => Array.from({ length: 8 }, (_, i) => [y, -2.1 + i * 0.6 + (r % 2 ? 0.3 : 0)]).filter(([, z]) => Math.abs(z) < 2.4));
const RPM = 280;
const S = [
  { n: 'Header boxes set out', a: 0, b: 15 },
  { n: 'Side frames + supports', a: 15, b: 30 },
  { n: 'Finned tubes slid in', a: 30, b: 80 },
  { n: 'Tubes expanded', a: 80, b: 110 },
  { n: 'Cover gasket placed', a: 110, b: 125 },
  { n: 'Cover plate bolted', a: 125, b: 165 },
  { n: 'Plugs + gaskets in', a: 165, b: 190 },
  { n: 'Structure + plenum', a: 190, b: 215 },
  { n: 'Fan ring + fan', a: 215, b: 235 },
  { n: 'Bundle lifted on', a: 235, b: 255 },
  { n: 'Motor + drive', a: 255, b: 270 },
  { n: 'Running', a: 270, b: 320 },
  { n: 'Plug out: one tube', a: 320, b: 338 },
  { n: 'Cover off: all tubes', a: 338, b: 360 },
];
const PH = [0, 110, 190, 270];
const stepOf = (phi) => { let k = 0; for (let j = 0; j < S.length; j++) if (phi >= S[j].a) k = j; return k; };
const fanRpm = (phi) => RPM * smooth(270, 285, phi) * (1 - smooth(318, 324, phi));

export default {
  id: 'airfin',
  meta: {
    pageTitle: 'Air-Cooled Heat Exchanger Headers', fig: 'Fig. 12',
    caption: 'Air-cooled exchanger · forced draft · cover-plate header and plug header',
    title: 'How an <em>air-fin cooler</em> goes together',
    lede: 'One forced-draft bay, built and run, with a removable cover-plate header on the left and a plug header on the right. Use the buttons to switch the plug detail between single and double. Sizes and tube count are illustrative; length drawn short.',
    titleBlock: { title: 'Air cooler bay', dwg: 'AC-HDR-012', scale: 'NTS' }, alt: 'Interactive 3D air-cooled heat exchanger with cover plate and plug headers', layout: 'sheet',
  },
  cycle: 360, start: 2,
  phases: [
    { name: 'Tube bundle', nick: 'tubes', list: 'Bundle', short: 'BUNDLE', key: 'Bundle + expanding', color: HUES.ochre,
      text: 'The two header boxes are set out and joined by side frames and tube supports. Finned tubes slide through the tubesheets and are expanded into them; on the plug header the expander reaches each tube end through the plug hole opposite it.' },
    { name: 'Close the headers', nick: 'seal', list: 'Headers', short: 'HEADERS', key: 'Cover plate + plugs', color: HUES.red,
      text: 'Left: a full gasket and a bolted cover plate close the whole box; the nozzles sit on the box, so the cover comes off without touching the piping. Right: a shoulder plug goes into every hole, a single plug on its gasket, or an inner plug, gasket and outer plug. API 661 lists cover-plate and bonnet headers below about 435 psig; above that, or in hydrogen service, plug headers.' },
    { name: 'Assemble the bay', nick: 'bay', list: 'Bay', short: 'BAY', key: 'Plenum, fan, drive', color: HUES.blue,
      text: 'Columns carry a plenum box; under it sits the fan ring with the fan, driven from the motor below. The finished bundle is lifted onto the top of the plenum.' },
    { name: 'Run + access', nick: 'cool', list: 'Run', short: 'RUN', key: 'Running, maintenance', color: HUES.grey,
      text: 'The fan pushes air up through the fins while the process fluid makes two passes: out along the top rows, back along the bottom. For cleaning, one plug gives access to one tube; the cover plate opens every tube at once but means a large gasket to remake.' },
  ],
  bounds: () => PH,
  instances: { count: 1, label: 'Bay', short: 'Bay', offset: [0] },
  driver: { inputLabel: 'Crew pace', inputHint: 'Steps per minute.', input: 0.4, target: (x) => 4 + 26 * x, inputFormat: (x) => `${Math.round(4 + 26 * x)} steps/min`, inertia: 2, degPerSec: (spm) => (spm / 60) * (360 / S.length) },
  speeds: [4, 2, 1], speed: 2,
  gauge: { max: 400, minor: 10, major: 100, label: 'FAN · rpm', unit: 'rpm', value: (s) => fanRpm(s.phi[0]), readout: (v) => Math.round(v) },
  plot: { label: 'Fan speed through the cycle', x: (phi) => phi / 360, y: (phi) => fanRpm(phi), yUnit: 'rpm', xTicks: ['build', 'cycle', 'service'], yMin: 320 },
  chart: { label: 'Build + run', note: 'Drag to scrub. The plug detail follows the Single / Double button.', markers: S.filter((s) => !PH.includes(s.a)).map((s) => ({ at: s.a, kind: 'tick' })) },
  layers: [{ key: 'glass', label: 'See-through', on: true }, { key: 'flow', label: 'Flow', on: true }],
  actions: [
    { label: 'Single plug', run: (s) => { s.mech.plug = 'single'; } },
    { label: 'Double plug', run: (s) => { s.mech.plug = 'double'; } },
  ],
  view: { target: [0.4, -2.3, 0], dir: [0.55, 0.42, 1], radius: 9.4, radiusFigure: 9.0, radiusCompact: 10.5, minDist: 6, maxDist: 90, box: [[-7.8, -7.2, -3], [7.8, 2.6, 3]] },
  compactCallouts: [1, 2, 4, 6, 9],

  build(kit, { state }) {
    const { THREE, part, ghost, M, xCyl, scene, camera, stream, toon, lineMat } = kit;
    const root = new THREE.Group(); scene.add(root);
    const glassBits = [];
    state.mech.plug = state.mech.plug || 'single';
    const D2R = Math.PI / 180;
    const box = (sx, sy, sz, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(sx, sy, sz).translate(x, y, z);
    const cylX = (r, x0, x1, seg = 24) => xCyl(r, x1 - x0, seg).translate((x0 + x1) / 2, 0, 0);
    const cylY = (r, y0, y1, seg = 32) => new THREE.CylinderGeometry(r, r, y1 - y0, seg).translate(0, (y0 + y1) / 2, 0);
    function glass(geo, parent) { const m = new THREE.Mesh(geo, M.glass); m.renderOrder = 2; const g = ghost(geo); parent.add(m, g); glassBits.push(m, g); return m; }
    function merge(geos) {
      const pos = [], nor = [];
      for (const g0 of geos) { const g = g0.index ? g0.toNonIndexed() : g0; const p = g.attributes.position.array, n = g.attributes.normal.array; for (let k = 0; k < p.length; k++) { pos.push(p[k]); nor.push(n[k]); } }
      const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); return out;
    }
    /** a plate in the y-z plane between x0 and x1: rectangle with optional rectangular or round holes */
    function plateX(hy, hz, x0, x1, { rectHole = null, holes = [] } = {}) {
      const s = new THREE.Shape(); s.moveTo(-hz, -hy); s.lineTo(hz, -hy); s.lineTo(hz, hy); s.lineTo(-hz, hy); s.closePath();
      if (rectHole) { const [ry, rz] = rectHole, h = new THREE.Path(); h.moveTo(-rz, -ry); h.lineTo(-rz, ry); h.lineTo(rz, ry); h.lineTo(rz, -ry); h.closePath(); s.holes.push(h); }
      for (const [y, z, r] of holes) { const h = new THREE.Path(); h.absarc(-z, y, r, 0, Math.PI * 2, true); s.holes.push(h); }
      const g = new THREE.ExtrudeGeometry(s, { depth: x1 - x0, bevelEnabled: false, curveSegments: 16 }); g.rotateY(Math.PI / 2); return g.translate(x0, 0, 0);
    }
    function label(text, w = 340) {
      const cv = document.createElement('canvas'); cv.width = w; cv.height = 64;
      const x = cv.getContext('2d'); x.font = '600 28px Geist Mono, monospace'; x.textBaseline = 'middle'; x.fillStyle = '#161b26'; x.fillText(text, 4, 33);
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true })); sp.scale.set(w / 64 * 0.8, 0.8, 1); sp.center.set(0, 0.5); sp.renderOrder = 7; return sp;
    }

    const bundle = new THREE.Group(); root.add(bundle);
    // ---------- plug header (right): tubesheet, plug sheet with a hole opposite every tube, top/bottom glass, end plates ----------
    const plugHdr = new THREE.Group(); bundle.add(plugHdr);
    plugHdr.add(part(plateX(HY, HZ, XT, XT + WALL), M.steel));
    const plugSheet = part(plateX(HY, HZ, XB - WALL, XB, { holes: TUBES.map(([y, z]) => [y, z, 0.12]) }), M.steel, { edges: 25 }); plugHdr.add(plugSheet);
    glass(box(XB - XT, WALL, 2 * HZ, (XT + XB) / 2, HY - WALL / 2, 0), plugHdr); glass(box(XB - XT, WALL, 2 * HZ, (XT + XB) / 2, -HY + WALL / 2, 0), plugHdr);
    glass(box(XB - XT, 2 * HY, WALL, (XT + XB) / 2, 0, HZ - WALL / 2), plugHdr); glass(box(XB - XT, 2 * HY, WALL, (XT + XB) / 2, 0, -HZ + WALL / 2), plugHdr);
    // plugs: single = hex shoulder plug on a gasket; double = inner plug, gasket, outer plug (seen from outside as a taller stack)
    const plugs1 = part(merge(TUBES.filter((_, i) => i !== 3).map(([y, z]) => cylX(0.15, XB + 0.015, XB + 0.13, 6).translate(0, y, z))), M.dark, { edges: 20 });
    const gask1 = part(merge(TUBES.map(([y, z]) => cylX(0.17, XB, XB + 0.015, 20).translate(0, y, z))), toon(HUES.red), { edges: false });
    const plugs2 = part(merge(TUBES.map(([y, z]) => cylX(0.17, XB + 0.015, XB + 0.2, 6).translate(0, y, z))), M.dark, { edges: 20 });
    const caps2 = part(merge(TUBES.map(([y, z]) => cylX(0.1, XB + 0.2, XB + 0.26, 16).translate(0, y, z))), M.steel, { edges: false });
    const plugSet = new THREE.Group(); plugSet.add(gask1, plugs1, plugs2, caps2); plugHdr.add(plugSet);
    const onePlug = part(cylX(0.15, XB + 0.015, XB + 0.13, 6).translate(0, TUBES[3][0], TUBES[3][1]), M.dark, { edges: 20 }); plugSet.add(onePlug);   // the one taken out for access

    // ---------- cover-plate header (left): tubesheet, box, pass partition, flange frame, gasket, cover plate, bolts, nozzles ----------
    const covHdr = new THREE.Group(); bundle.add(covHdr);
    covHdr.add(part(plateX(HY, HZ, -XT - WALL, -XT), M.steel));
    glass(box(XB - XT - WALL, WALL, 2 * HZ, -(XT + XB - WALL) / 2, HY - WALL / 2, 0), covHdr); glass(box(XB - XT - WALL, WALL, 2 * HZ, -(XT + XB - WALL) / 2, -HY + WALL / 2, 0), covHdr);
    glass(box(XB - XT - WALL, 2 * HY, WALL, -(XT + XB - WALL) / 2, 0, HZ - WALL / 2), covHdr); glass(box(XB - XT - WALL, 2 * HY, WALL, -(XT + XB - WALL) / 2, 0, -HZ + WALL / 2), covHdr);
    covHdr.add(part(box(XB - XT - 2 * WALL, 0.05, 2 * HZ - 0.3, -(XT + XB - WALL) / 2, 0, 0), M.valve));                 // pass partition
    covHdr.add(part(plateX(HY + 0.3, HZ + 0.3, -XB, -XB + WALL, { rectHole: [HY - WALL, HZ - WALL] }), M.steel, { edges: 25 }));   // flange frame
    for (const [up, z] of [[true, -1.2], [false, 1.2]]) {
      const s = up ? 1 : -1;
      covHdr.add(part(cylY(0.24, s > 0 ? HY : -HY - 0.6, s > 0 ? HY + 0.6 : -HY, 28).translate(-6.7, 0, z), M.steel));
      covHdr.add(part(cylY(0.36, s > 0 ? HY + 0.6 : -HY - 0.68, s > 0 ? HY + 0.68 : -HY - 0.6, 32).translate(-6.7, 0, z), M.steel));
    }
    const cover = new THREE.Group(); bundle.add(cover);
    cover.add(part(plateX(HY + 0.3, HZ + 0.3, -XB - 0.015, -XB, { rectHole: [HY - WALL, HZ - WALL] }), toon(HUES.red), { edges: false }));   // gasket
    cover.add(part(plateX(HY + 0.3, HZ + 0.3, -XB - 0.17, -XB - 0.015), M.steel, { edges: 25 }));
    const boltPts = [];
    for (let i = 0; i <= 10; i++) { const z = -HZ - 0.15 + i * (2 * HZ + 0.3) / 10; boltPts.push([HY + 0.15, z], [-HY - 0.15, z]); }
    for (let i = 1; i < 5; i++) { const y = -HY - 0.15 + i * (2 * HY + 0.3) / 5; boltPts.push([y, HZ + 0.15], [y, -HZ - 0.15]); }
    const covBolts = threadedPart(kit, boltPts.map(([y, z]) => ({ a: [-XB - 0.3, y, z], b: [-XB + 0.25, y, z], r: 0.045 })), M.dark); bundle.add(covBolts);

    // ---------- finned tubes: core tube plus fin envelope with fin rings drawn as lines ----------
    const finMat = toon('#e4e9f0');
    const tubeGroups = [0, 1, 2, 3].map((r) => {
      const pts = TUBES.filter(([y]) => y === ROWS[r]);
      const g = new THREE.Group();
      g.add(part(merge(pts.map(([y, z]) => cylX(0.127, -XT - WALL, XT + WALL, 12).translate(0, y, z))), M.copper, { edges: false }));
      g.add(part(merge(pts.map(([y, z]) => cylX(0.27, -XT + 0.2, XT - 0.2, 16).translate(0, y, z))), finMat, { edges: false }));
      const seg = [];
      for (const [y, z] of pts) for (let x = -XT + 0.3; x < XT - 0.2; x += 0.22) for (let k = 0; k < 16; k++) {
        const a0 = k / 16 * Math.PI * 2, a1 = (k + 1) / 16 * Math.PI * 2;
        seg.push(x, y + 0.272 * Math.cos(a0), z + 0.272 * Math.sin(a0), x, y + 0.272 * Math.cos(a1), z + 0.272 * Math.sin(a1));
      }
      g.add(new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(seg, 3)), new THREE.LineBasicMaterial({ color: 0x8a93a3, transparent: true, opacity: 0.55 })));
      bundle.add(g); return g;
    });
    const rollMat = toon(HUES.red);
    const rolls = part(merge(TUBES.flatMap(([y, z]) => [cylX(0.13, XT + WALL - 0.02, XT + WALL + 0.02, 16).translate(0, y, z), cylX(0.13, -XT - WALL - 0.02, -XT - WALL + 0.02, 16).translate(0, y, z)])), rollMat, { edges: false }); bundle.add(rolls);
    // side frames and tube supports
    const frames = new THREE.Group(); bundle.add(frames);
    for (const z of [HZ + 0.06, -HZ - 0.06]) { for (const y of [HY - 0.08, -HY + 0.08]) frames.add(part(box(2 * XT, 0.16, 0.3, 0, y, z), M.dark)); glass(box(2 * XT, 2 * HY - 0.3, 0.04, 0, 0, z), frames); }
    for (const x of [-3, 0, 3]) frames.add(part(box(0.15, 0.12, 2 * HZ, x, -HY + 0.1, 0), M.dark), part(box(0.15, 0.12, 2 * HZ, x, HY - 0.1, 0), M.dark));

    // ---------- the bay: columns, plenum, fan ring, fan, drive ----------
    const YP = -HY - 0.05;                        // plenum top
    const bay = new THREE.Group(); root.add(bay);
    for (const [x, z] of [[-6.6, -2.7], [-6.6, 2.7], [6.6, -2.7], [6.6, 2.7]]) bay.add(part(box(0.25, 6.2, 0.25, x, YP - 3.1, z), M.dark));
    bay.add(part(box(13.4, 0.15, 0.2, 0, YP - 0.1, 2.7), M.dark), part(box(13.4, 0.15, 0.2, 0, YP - 0.1, -2.7), M.dark));
    glass(box(11, 2.0, 5.2, 0, YP - 1.0, 0), bay);
    const ring = new THREE.Group(); bay.add(ring);
    glass(new THREE.CylinderGeometry(2.3, 2.3, 0.9, 64, 1, true).translate(0, YP - 2.45, 0), ring);
    ring.add(part(new THREE.TorusGeometry(2.3, 0.05, 6, 64).rotateX(Math.PI / 2).translate(0, YP - 2.0, 0), M.dark, { edges: false }));
    const fan = new THREE.Group(); fan.position.set(0, YP - 2.45, 0); bay.add(fan);
    fan.add(part(cylY(0.35, -0.12, 0.12, 24), M.dark));
    for (let k = 0; k < 4; k++) { const b = part(box(1.9, 0.04, 0.45, 1.15, 0, 0).rotateX(12 * D2R), M.valve); b.rotation.y = k * Math.PI / 2; fan.add(b); }
    const drive = new THREE.Group(); bay.add(drive);
    drive.add(part(cylY(0.07, YP - 5.2, YP - 2.55, 12), M.valve));                               // fan shaft
    drive.add(part(cylY(0.45, YP - 5.35, YP - 5.2, 32), M.dark), part(cylY(0.2, YP - 5.35, YP - 5.2, 24).translate(1.3, 0, 0), M.dark));   // pulleys
    drive.add(part(box(1.5, 0.08, 0.9, 0.65, YP - 5.28, 0), M.rubber, { edges: false }));       // belt
    drive.add(part(cylY(0.5, YP - 6.4, YP - 5.4, 32).translate(1.3, 0, 0), M.alloy));          // motor
    drive.add(part(box(3.0, 0.15, 1.2, 0.7, YP - 6.47, 0), M.dark));

    // ---------- Detail A: plug section as a drafting inset in the stage corner ----------
    const inset = document.createElement('div');
    inset.style.cssText = 'position:absolute;left:10px;bottom:10px;width:230px;z-index:4;background:rgba(248,249,251,.94);border:1px solid #161b26;font:11px/1.3 "Geist Mono",monospace;color:#161b26;pointer-events:none';
    document.getElementById('detail')?.appendChild(inset);
    const sheet = (holePath) => `<path d="${holePath}" fill="#dde3ec" stroke="#161b26" stroke-width="1.2"/>`;
    const hatch = '<pattern id="h" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="#8a93a3" stroke-width="1"/></pattern>';
    const txt = (x, y, t, a = 'start') => `<text x="${x}" y="${y}" text-anchor="${a}" font-size="10" fill="#161b26">${t}</text>`;
    const lead = (x1, y1, x2, y2) => `<polyline points="${x1},${y1} ${x2},${y2}" fill="none" stroke="#161b26" stroke-width=".8"/><circle cx="${x1}" cy="${y1}" r="1.8" fill="#161b26"/>`;
    const SVG = {
      single: `<svg viewBox="0 0 230 150" width="230" height="150"><defs>${hatch}</defs>
        <rect x="40" y="18" width="50" height="38" fill="url(#h)" stroke="#161b26"/><rect x="40" y="94" width="50" height="38" fill="url(#h)" stroke="#161b26"/>
        <rect x="42" y="57" width="48" height="36" fill="#a4afbe" stroke="#161b26"/>
        <rect x="90" y="54" width="5" height="42" fill="#e5482f"/><rect x="95" y="48" width="30" height="54" fill="#a4afbe" stroke="#161b26"/>
        ${[0, 1, 2, 3, 4].map((k) => `<line x1="${48 + k * 9}" y1="56" x2="${52 + k * 9}" y2="60" stroke="#161b26"/><line x1="${48 + k * 9}" y1="94" x2="${52 + k * 9}" y2="90" stroke="#161b26"/>`).join('')}
        ${lead(65, 30, 150, 24)}${txt(153, 27, 'plug sheet')}${lead(110, 75, 150, 62)}${txt(153, 65, 'shoulder plug')}${lead(92, 98, 150, 104)}${txt(153, 107, 'gasket')}
        ${txt(8, 144, 'thread')}${lead(60, 92, 30, 136)}</svg>`,
      double: `<svg viewBox="0 0 230 150" width="230" height="150"><defs>${hatch}</defs>
        <path d="M40 18 H90 V56 H64 V62 H40 Z" fill="url(#h)" stroke="#161b26"/><path d="M40 132 H90 V94 H64 V88 H40 Z" fill="url(#h)" stroke="#161b26"/>
        <path d="M42 63 H62 V57 H74 V93 H62 V87 H42 Z" fill="#dde3ec" stroke="#161b26"/>
        <rect x="62" y="57" width="2" height="36" fill="#e5482f"/>
        <rect x="75" y="57" width="15" height="36" fill="#a4afbe" stroke="#161b26"/><rect x="90" y="50" width="28" height="50" fill="#a4afbe" stroke="#161b26"/>
        ${lead(55, 30, 150, 22)}${txt(153, 25, 'plug sheet')}${lead(52, 75, 150, 50)}${txt(153, 53, 'inner plug')}${lead(63, 89, 150, 78)}${txt(153, 81, 'gasket')}${lead(105, 75, 150, 106)}${txt(153, 109, 'outer plug')}</svg>`,
    };
    const setInset = (kind) => {
      inset.innerHTML = `<div style="padding:5px 8px;border-bottom:1px solid #cfd6e0;font-weight:500">DETAIL A · PLUG SECTION</div>${SVG[kind]}<div style="padding:0 8px 6px;color:#4a5263">${kind === 'double' ? 'Double: inner plug, gasket, outer plug' : 'Single: shoulder plug + gasket'}</div>`;
    };

    // ---------- flow ----------
    const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
    const proc = stream([V(-6.7, HY + 0.8, -1.2), V(-6.7, 0.5, -1.2), V(-6, 0.52, 0.3), V(0, 0.52, 0.3), V(6.2, 0.52, 0.3), V(6.7, 0, 0.3), V(6.2, -0.52, 0.3), V(0, -0.52, 0.3), V(-6, -0.52, 0.3), V(-6.7, -0.6, 1.2), V(-6.7, -HY - 0.8, 1.2)], HUES.red, { count: 80, size: 6, parent: root });
    const air = [];
    for (const [x, z] of [[-1.3, -0.8], [0.4, 1.0], [1.4, -0.4], [-0.5, 0.3], [3.5, 1.2], [-3.4, -1.1]]) air.push(stream([V(x * 0.4, YP - 3.4, z * 0.4), V(x * 0.45, YP - 2.3, z * 0.45), V(x, YP - 0.6, z), V(x * 1.05, HY + 0.2, z), V(x * 1.1, HY + 1.6, z)], HUES.blue, { count: 14, size: 5, parent: root }));
    for (const f of [proc, ...air]) f.mat.depthTest = false;

    let last = null, fanAngle = 0;
    const show = (o, phi, a, b = 1e9) => { o.visible = phi >= a && phi < b; };
    function pose(theta, dt) {
      const phi = state.phi[0], P = (a, b) => smooth(a, b, phi), dbl = state.mech.plug === 'double';
      // bundle build
      plugHdr.position.y = (1 - P(0, 12)) * 3; covHdr.position.y = (1 - P(3, 15)) * 3;
      show(frames, phi, 15); frames.position.y = (1 - P(15, 28)) * 3;
      tubeGroups.forEach((g, k) => { const a = 30 + k * 11; show(g, phi, a); g.position.x = (1 - P(a, a + 14)) * 13; });
      show(rolls, phi, 80, 112);
      show(cover, phi, 110); cover.position.x = -(1 - P(110, 140)) * 2.2;
      cover.children[0].visible = phi >= 110;
      show(covBolts, phi, 140); covBolts.position.x = -(1 - P(140, 162)) * 1.0;
      const pIn = P(165, 188);
      plugSet.visible = phi >= 165; plugSet.position.x = (1 - pIn) * 1.2;
      plugs1.visible = gask1.visible = !dbl; plugs2.visible = caps2.visible = dbl;
      // bay
      show(bay, phi, 190); bay.position.y = -(1 - P(190, 212)) * 4;
      ring.visible = phi >= 215; fan.visible = phi >= 222; fan.position.y = YP - 2.45 - (1 - P(222, 234)) * 2;
      bundle.position.y = 3.5 * P(190, 200) * (1 - P(235, 254));
      drive.visible = phi >= 255; drive.position.x = (1 - P(255, 268)) * 4;
      // run, then access
      const rpm = fanRpm(phi);
      fanAngle += (rpm / 60) * Math.PI * 2 * Math.min(dt || 0, 0.05) * 0.25; fan.rotation.y = fanAngle;
      onePlug.visible = !dbl; onePlug.position.x = P(320, 334) * 1.3;
      cover.position.x += -P(338, 352) * 2.2; covBolts.visible = phi >= 140 && phi < 340;
      cover.position.y = P(338, 352) * 0.8;
      // detail inset
      if (inset.dataset.kind !== state.mech.plug) { setInset(state.mech.plug); inset.dataset.kind = state.mech.plug; }
      {
        const st = document.getElementById('stage').getBoundingClientRect();
        const lp = document.querySelector('.phase-panel')?.getBoundingClientRect(), cp = document.querySelector('.chart-panel')?.getBoundingClientRect();
        const narrow = innerWidth < 960;
        const left = (!narrow && lp && lp.width ? lp.right + 14 : 16) - st.left;
        const bottom = st.bottom - (!narrow && cp && cp.height ? cp.top - 12 : st.bottom - 70);
        inset.style.left = `${Math.round(left)}px`; inset.style.bottom = `${Math.round(bottom)}px`;
        inset.style.transform = innerHeight < 800 ? 'scale(.82)' : ''; inset.style.transformOrigin = 'left bottom';
      }
      // flow
      const on = state.layers.flow ? P(285, 292) * (1 - P(316, 322)) : 0;
      for (const f of [proc, ...air]) { f.mat.opacity = on * 0.9; f.points.visible = on > 0.01; }
      let d = last == null ? 0 : theta - last; if (Math.abs(d) > 90) d = 0; last = theta;
      if (on > 0.01) { proc.advance(d * 0.01); air.forEach((f) => f.advance(d * 0.02)); }
    }
    const tmp = new THREE.Vector3();
    const hide = (v) => { camera.getWorldDirection(tmp); return v.copy(camera.position).addScaledVector(tmp, -1); };
    const during = (a, b, f) => (v) => { const p = state.phi[0]; return p >= a && p < b ? f(v) : hide(v); };
    return {
      root, pose,
      setLayer(key, on) { if (key === 'glass') glassBits.forEach((o) => { o.visible = on; }); },
      callouts: [
        { n: 1, name: 'Cover-plate header (inlet/outlet)', at: during(5, 360, (v) => covHdr.localToWorld(v.set(-6.7, HY, 1.6))) },
        { n: 2, name: 'Cover plate + gasket', at: during(115, 352, (v) => cover.localToWorld(v.set(-XB - 0.17, 0.8, 1.8))) },
        { n: 3, name: 'Pass partition', at: during(5, 360, (v) => covHdr.localToWorld(v.set(-6.7, 0, -1.5))) },
        { n: 4, name: 'Plug header (return)', at: during(5, 360, (v) => plugHdr.localToWorld(v.set(6.7, HY, 1.6))) },
        { n: 5, name: 'Shoulder plugs', at: during(170, 360, (v) => plugSet.localToWorld(v.set(XB + 0.12, ROWS[1], TUBES[10][1]))) },
        { n: 6, name: 'Finned tubes', at: during(34, 360, (v) => tubeGroups[0].localToWorld(v.set(2.5, ROWS[0] + 0.27, 0.3))) },
        { n: 7, name: 'Side frame', at: during(18, 360, (v) => frames.localToWorld(v.set(-2, -HY + 0.08, HZ + 0.21))) },
        { n: 8, name: 'Plenum', at: during(195, 360, (v) => bay.localToWorld(v.set(-4, YP - 1.6, 2.6))) },
        { n: 9, name: 'Fan + fan ring', at: during(225, 360, (v) => bay.localToWorld(v.set(2.0, YP - 2.0, 1.0))) },
        { n: 10, name: 'Motor + belt drive', at: during(258, 360, (v) => drive.localToWorld(v.set(1.8, YP - 5.9, 0.3))) },
        { n: 11, name: 'Inlet / outlet nozzles', at: during(5, 360, (v) => covHdr.localToWorld(v.set(-6.7, HY + 0.68, -1.2))) },
      ],
      readouts: [
        { label: 'Now', value: ({ phi }) => S[stepOf(phi)].n },
        { label: 'Cover header', value: ({ phi }) => (phi < 110 ? 'open box' : phi < 165 ? 'gasket + cover plate' : phi < 338 ? 'closed · 30 bolts' : { text: 'cover off: every tube open', cls: 'on' }) },
        { label: 'Plug header', value: ({ phi, s }) => (phi < 165 ? 'holes open (expander access)' : s.mech.plug === 'double' ? { text: 'double: inner + gasket + outer', cls: 'on' } : { text: phi >= 320 && phi < 340 ? 'one plug out: one tube open' : 'single: shoulder plug + gasket', cls: 'on' }) },
        { label: 'Fan', value: ({ phi }) => (fanRpm(phi) > 1 ? `${Math.round(fanRpm(phi))} rpm · air up through fins` : 'stopped') },
      ],
    };
  },
};
