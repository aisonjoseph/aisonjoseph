/* =========================================================================
   Mechanism: six gaskets, one after another, each fitted into the NPS 8
   flange pair it is made for, cut away so the section shows:
     soft cut full-face (Cl 150 FF) and ring (Cl 150 RF)      ASME B16.21
     spiral wound, kammprofile (Cl 300 RF)                    ASME B16.20
     corrugated, double-jacketed (Cl 300 RF)                  not in B16.20
     RTJ R oval and R octagonal (Cl 1500 RTJ, R50)            ASME B16.20
     lens ring (lens flange, illustrative)                    DIN 2696
   Shown (KEEP below): full face, ring, spiral wound, kammprofile, double-
   jacketed, R octagonal. Corrugated, R oval and lens stay defined.
   Each gasket's slot of 100 degrees: build it (0-28), set it on the lower
   face (30-48), close the upper flange (50-62), studs and nuts (62-70),
   bolt-up compresses it (70-88), pressurised (88-100).
   Sourced: B16.5 flange OD, bolt circle and bolt count for NPS 8; B16.20
   spiral-wound and R50 ring sizes (cross-checked against maker listings);
   B16.21 ring sizes; m and y from ASME VIII-1 Mandatory Appendix 2,
   Table 2-5.1 (non-mandatory suggestions); filler limits from Garlock.
   Illustrative: hubs, flange thicknesses drawn, kammprofile serrations,
   corrugation pitch, jacket build-up, lens-joint geometry, all compressed
   thicknesses and the stress ramp. Scene units: 1 = 10 mm.
   ========================================================================= */
import { HUES, smooth, clamp01 } from '../kit.js';

const PIPE_R = 10.955, BORE_R = 10.135;          // NPS 8: 219.1 OD, Sch 40 bore 202.7
const TAN23 = Math.tan(23 * Math.PI / 180);
const lerp = (a, b, t) => a + (b - a) * t;

// ---------- flanges (B16.5 NPS 8; thickness and hub drawn approximately) ----------
const FL = {
  '150FF': { cls: 'Class 150 flat face', Ro: 17.15, T: 2.84, BC: 14.92, n: 8, bd: 1.905, hd: 2.22, face: 'FF', rf: 0 },
  '150RF': { cls: 'Class 150 raised face', Ro: 17.15, T: 2.84, BC: 14.92, n: 8, bd: 1.905, hd: 2.22, face: 'RF', rf: 0.16 },
  '300RF': { cls: 'Class 300 raised face', Ro: 19.05, T: 4.13, BC: 16.51, n: 12, bd: 2.22, hd: 2.54, face: 'RF', rf: 0.16 },
  '1500RTJ': { cls: 'Class 1500 ring joint', Ro: 27.62, T: 9.21, BC: 23.5, n: 12, bd: 4.13, hd: 4.45, face: 'RTJ', rf: 0 },
  LENS: { cls: 'Lens flange (illustrative)', Ro: 24.0, T: 7.0, BC: 20.0, n: 12, bd: 3.3, hd: 3.6, face: 'LENS', rf: 0 },
};
const RF_R = 13.495;                             // raised face 269.9 mm dia
const GRV = { P: 13.494, w: 1.667, d: 1.113 };  // R50 groove: pitch dia 269.88, width 16.67, depth 11.13
const SEAT = { Rs: 12.3, hs: 2.4 };             // lens seat cone (illustrative)

// Ro = f.Ro for the full section; a smaller Ro gives the turned part inside the drilled ring
const drillR = (f) => f.BC - f.hd / 2 - 0.6;
function flangeProfile(f, Ro = f.Ro) {
  const yb = -(f.rf + f.T), L = f.T * 1.1 + 1.2, hubR = PIPE_R + Math.max(1.6, f.T * 0.32);
  const p = [[BORE_R, yb - L - 3], [PIPE_R, yb - L - 3], [PIPE_R, yb - L], [hubR, yb], [Ro, yb]];
  if (f.face === 'RF') p.push([Ro, -f.rf], [RF_R, -f.rf], [RF_R, 0], [BORE_R, 0]);
  else if (f.face === 'FF') p.push([Ro, 0], [BORE_R, 0]);
  else if (f.face === 'RTJ') { const { P, w, d } = GRV; p.push([Ro, 0], [P + w / 2, 0], [P + w / 2 - d * TAN23, -d], [P - w / 2 + d * TAN23, -d], [P - w / 2, 0], [BORE_R, 0]); }
  else p.push([Ro, 0], [SEAT.Rs, 0], [BORE_R, -SEAT.hs]);
  return p;
}

// ---------- gasket cross-sections ----------
const rect = (r0, r1, t, y = 0) => [[r0, y], [r1, y], [r1, y + t], [r0, y + t]];
function chevron(r, w, t, v) { return [[r, 0], [r + w, 0], [r + w + v, t / 2], [r + w, t], [r, t], [r + v, t / 2]]; }
function serrated(r0, r1, t, pitch, dep) {
  const top = [], bot = [];
  for (let r = r0; r <= r1 + 1e-6; r += pitch / 2) { const k = Math.round((r - r0) / (pitch / 2)) % 2; bot.push([r, k ? dep : 0]); top.push([r, k ? t - dep : t]); }
  return [...bot, ...top.reverse()];
}
function corrugated(r0, r1, amp, sheet, pitch) {
  const lo = [], hi = [], n = Math.round((r1 - r0) / pitch * 12);
  for (let i = 0; i <= n; i++) { const r = r0 + (r1 - r0) * i / n, y = amp + amp * Math.sin((r - r0) / pitch * Math.PI * 2); lo.push([r, y]); hi.push([r, y + sheet]); }
  return [...lo, ...hi.reverse()];
}
function ellipse(cx, a, b, n = 28) { const p = []; for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2; p.push([cx + a * Math.cos(t), b * Math.sin(t)]); } return p; }
const RA = 0.794, OCT = { c: 0.525, h: 1.19 }, OVAL_B = 1.27;   // R50: width 15.88, oval height 25.4, octagonal height 23.8, flat 10.49
function octagon(P) { const { c, h } = OCT, dy = (RA - c) / TAN23; return [[P - c, -h], [P + c, -h], [P + RA, -h + dy], [P + RA, h - dy], [P + c, h], [P - c, h], [P - RA, h - dy], [P - RA, -h + dy]]; }
// half-gap at which a ring centred at y = c just touches both 23-degree groove walls
function ringSeat(pts) {
  const wall = (y) => GRV.w / 2 - Math.abs(Math.min(0, y)) * TAN23;    // groove half-width at depth y (y <= 0)
  let lo = 0, hi = 2;
  for (let it = 0; it < 40; it++) {
    const c = (lo + hi) / 2;
    const clash = pts.some(([r, y]) => { const yy = y + c; return yy < 0 && Math.abs(r - GRV.P) > wall(yy) + 1e-4; });
    clash ? (lo = c) : (hi = c);
  }
  return hi;
}
const LENS_R = { ri: BORE_R, ro: 11.95 };
function lensProfile() {
  // spherical-looking faces touching the cone at mid-height; c is the half-gap
  const n = 14, pts = [];
  const f = (r) => 2.21 - 0.521 * (r - LENS_R.ri) ** 2;   // spherical-ish face, tangent to the cone near mid-seat
  for (let i = 0; i <= n; i++) { const r = lerp(LENS_R.ri, LENS_R.ro, i / n); pts.push([r, -f(r)]); }
  for (let i = n; i >= 0; i--) { const r = lerp(LENS_R.ri, LENS_R.ro, i / n); pts.push([r, f(r)]); }
  return pts;
}
function lensSeat(pts) {
  const cone = (r) => -SEAT.hs * (SEAT.Rs - r) / (SEAT.Rs - BORE_R);      // lower seat surface (y <= 0)
  let lo = 0, hi = 3;
  for (let it = 0; it < 40; it++) { const c = (lo + hi) / 2; const clash = pts.some(([r, y]) => y < 0 && r < SEAT.Rs && y + c < cone(r) - 1e-4); clash ? (lo = c) : (hi = c); }
  return hi;
}

// ---------- materials palette (hex) ----------
const COL = { fibre: '#e9d7a6', ss: '#dde3ec', cs: '#c3ccd8', ringPaint: '#a9d39e', graphite: '#9aa3b1', ptfe: '#ffffff', mica: '#efe2b8', therm: '#d9ad6e', iron: '#c9cfd8', soft: '#d39a63' };
const FILLERS = {
  graphite: { name: 'Flexible graphite', col: COL.graphite, temp: '−200 to 454 °C in air', note: 'Graphite oxidises in air above about 450 °C and slowly burns out from the exposed edge, so 454 °C (850 °F) is the usual limit in oxidising service. In steam or inert gas makers allow more. Best all-round sealing, fire-safe.' },
  ptfe: { name: 'PTFE', col: COL.ptfe, temp: '−240 to 260 °C', note: 'For aggressive chemicals and very clean service. Soft and prone to cold flow, so B16.20 requires an inner ring with PTFE filler. Not fire-safe.' },
  mica: { name: 'Mica (phlogopite)', col: COL.mica, temp: 'to about 1000 °C (maker data)', note: 'Does not oxidise, but seals poorly on its own. Most often used as thin layers at the inner and outer edge of a graphite-filled winding, to shield the graphite from oxygen.' },
  therm: { name: 'Thermiculite (vermiculite)', col: COL.therm, temp: 'about −200 to 982 °C (maker data)', note: 'Chemically exfoliated vermiculite. Keeps sealing far above the graphite oxidation limit and is fire-safe: the usual pick for hot oxidising service such as flue gas or reformer lines.' },
};

// ---------- the gaskets (corrugated, R oval and lens are defined but not shown) ----------
// comps: { pts, col, at(c, g) -> [y, sy] }   c = bolt-up progress 0..1, g = face gap
const sq = (y0, t0, y1, t1) => (c) => [lerp(y0, y1, c), lerp(t0, t1, c) / t0];
const mid = (t) => (c, g) => [(g - t) / 2, 1];
const ctr = () => (c, g) => [g / 2, 1];

function gaskets() {
  const G = [];
  // 0 full face
  G.push({
    key: 'ff', fl: '150FF', fam: 0, G0: 0.3, G1: 0.25, y: 11.0, yNote: 'illustrative', m: '2.00', std: 'ASME B16.21',
    comps: [{ pts: rect(PIPE_R, FL['150FF'].Ro, 0.3), col: COL.fibre, at: sq(0, 0.3, 0, 0.25), name: 'sheet', drill: '150FF' }],
    sec: [PIPE_R - 0.9, PIPE_R + 1.4],
    size: 'NPS ½ to 24 (B16.5), larger to B16.47 · 3 mm shown (1.5 mm also common) · ID 219, OD = flange OD 343 mm, 8 bolt holes 22 mm on a 298.5 mm circle',
    metal: 'Compressed non-asbestos fibre (aramid or glass fibre in NBR binder), PTFE (filled or expanded), flexible graphite (often on a 316 tanged insert), or rubber for water service',
    temp: 'Fibre about −40 to 250 °C (pressure × temperature limit) · PTFE to 260 °C · graphite to 454 °C in air',
    use: 'Flat-face flanges: cast iron, ductile iron, FRP and Class 125/150 water and utility lines, where a raised-face gasket would let the flange bend and crack',
  });
  // 1 ring (IBC)
  G.push({
    key: 'ibc', fl: '150RF', fam: 0, G0: 0.3, G1: 0.25, y: 11.0, yNote: 'illustrative', m: '2.00', std: 'ASME B16.21',
    comps: [{ pts: rect(PIPE_R, 13.81, 0.3), col: COL.fibre, at: sq(0, 0.3, 0, 0.25), name: 'sheet' }],
    sec: [12.6, 14.6],
    size: 'NPS ½ to 24 (B16.5), larger to B16.47 · 3 mm shown · NPS 8 Class 150: ID 219, OD 276 mm (inside the bolts)',
    metal: 'Same sheet choices as full face: non-asbestos fibre, PTFE, flexible graphite with metal insert, elastomer',
    temp: 'Fibre about −40 to 250 °C · PTFE to 260 °C · graphite to 454 °C in air',
    use: 'Raised-face Class 150 and 300 lines in utilities and mild process service. The OD sits just inside the bolts so the studs centre it',
  });
  // 2 spiral wound with inner and outer ring
  const sw = [];
  const W0 = 11.67, W1 = 13.49, N = 14, dw = (W1 - W0) / N;
  for (let i = 0; i < N; i++) sw.push({ pts: chevron(W0 + i * dw, dw * 0.98, 0.45, 0.09), col: i % 2 ? 'FILLER' : COL.ss, at: sq(0, 0.45, 0, 0.33), name: 'winding', strip: i });
  sw.push({ pts: rect(10.69, W0, 0.3), col: COL.ss, at: mid(0.3), name: 'inner', enter: 'in' });
  sw.push({ pts: rect(W1, 15.39, 0.3), col: COL.ringPaint, at: mid(0.3), name: 'outer', enter: 'out' });
  G.push({
    key: 'sw', fl: '300RF', fam: 1, G0: 0.45, G1: 0.33, y: 68.9, m: '3.00', std: 'ASME B16.20 (Part SW)', comps: sw, sec: [11.3, 14.0], fillers: true,
    size: 'NPS ½ to 24, Class 150 to 2500 (B16.5); NPS 26 to 60 (B16.47 A and B) · winding 4.5 mm, compressed to about 3.3 mm; rings 3 mm · NPS 8 Class 300: inner ring ID 214, winding 233 to 270, centering ring OD 308 mm',
    metal: 'Winding: V-formed 304 or 316L strip (also 321, 347, Alloy 600/625/825, Monel 400, C-276, titanium). Inner ring: same alloy as the winding. Centering ring: carbon steel, painted to the B16.20 colour code (ring colour = winding metal, 316L green; stripe = filler, graphite grey, PTFE white)',
    temp: 'Set by the filler: see the filler buttons',
    use: 'The default process gasket on raised-face flanges, Class 150 to 2500, refinery and petrochemical lines, cycling temperature. The centering ring is also the compression stop',
  });
  // 3 kammprofile
  const kc = serrated(11.0, 13.49, 0.4, 0.16, 0.035);
  G.push({
    key: 'kamm', fl: '300RF', fam: 1, G0: 0.5, G1: 0.43, y: 69.6, yNote: 'bare grooved metal row; makers quote far less with facings', m: '4.25', std: 'ASME B16.20 (Part GM)',
    comps: [
      { pts: rect(11.0, 13.49, 0.05), col: COL.graphite, at: sq(0, 0.05, 0, 0.015), name: 'facing', enter: 'below' },
      { pts: kc, col: COL.ss, at: sq(0.05, 0.4, 0.015, 0.4), name: 'core' },
      { pts: rect(11.0, 13.49, 0.05), col: COL.graphite, at: sq(0.45, 0.05, 0.415, 0.015), name: 'facing', enter: 'above' },
      { pts: rect(13.49, 15.39, 0.2), col: COL.cs, at: mid(0.2), name: 'locator', enter: 'out' },
    ],
    sec: [12.1, 14.0],
    size: 'NPS ½ to 24, Class 150 to 2500 (B16.5), and B16.47 sizes · core about 3 to 4 mm with concentric serrations (4 mm drawn), facings about 0.5 mm',
    metal: 'Core: 316L (also 304, 321, 347, carbon steel, Alloy 625, duplex). Facing: flexible graphite, PTFE or Thermiculite. Locating ring integral or loose, carbon steel',
    temp: 'Graphite facing to 454 °C in air; Thermiculite facing higher; core metal sets the upper limit',
    use: 'Heat exchanger and high-pressure joints where a spiral wound would be crushed or unwound, and where low leakage is needed. The core can be refaced and reused',
  });
  // 4 corrugated
  const corr = corrugated(11.0, 13.49, 0.08, 0.05, 0.42);
  G.push({
    key: 'corr', fl: '300RF', fam: 1, G0: 0.31, G1: 0.2, y: 52.4, yNote: 'bare corrugated stainless row', m: '3.75', std: 'Not in B16.20 (maker standard, B16.5 ring sizes)',
    comps: [
      { pts: rect(11.0, 13.49, 0.05), col: COL.graphite, at: sq(0, 0.05, 0, 0.03), name: 'facing', enter: 'below' },
      { pts: corr, col: COL.ss, at: sq(0.05, 0.21, 0.03, 0.14), name: 'core' },
      { pts: rect(11.0, 13.49, 0.05), col: COL.graphite, at: sq(0.26, 0.05, 0.17, 0.03), name: 'facing', enter: 'above' },
    ],
    sec: [12.1, 13.8],
    size: 'Usually NPS ½ to 24, Class 150 to 300 (some to 600) · 0.4 to 0.5 mm sheet, corrugation pitch about 4 mm (drawn), facings about 0.5 mm',
    metal: 'Corrugated 316L or 304 sheet (also carbon steel, copper, Monel), faced both sides with flexible graphite (or PTFE)',
    temp: 'Graphite facing to 454 °C in air',
    use: 'Low-pressure, larger or lightly built flanges and equipment covers: needs less bolt load than a spiral wound and is thin, so it suits weak flanges',
  });
  // 5 double jacketed
  const OJ = [[11.25, 0], [13.49, 0], [13.49, 0.32], [11.25, 0.32], [11.25, 0.28], [13.45, 0.28], [13.45, 0.04], [11.25, 0.04]];
  const IJ = [[10.95, 0.04], [11.9, 0.04], [11.9, 0.08], [10.99, 0.08], [10.99, 0.24], [11.9, 0.24], [11.9, 0.28], [10.95, 0.28]];
  const s5 = 0.27 / 0.32;
  G.push({
    key: 'dj', fl: '300RF', fam: 1, G0: 0.32, G1: 0.27, y: 62.1, yNote: 'stainless, asbestos-filled row', m: '3.75', std: 'Not in B16.20 (heat exchangers: TEMA, maker drawings)',
    comps: [
      { pts: rect(11.0, 13.44, 0.16, 0.08), col: COL.graphite, at: sq(0, 0.32, 0, 0.27), name: 'filler', enter: 'in' },
      { pts: OJ, col: COL.iron, at: sq(0, 0.32, 0, 0.27), name: 'jacket', enter: 'out' },
      { pts: IJ, col: COL.iron, at: sq(0, 0.32, 0, 0.27), name: 'jacket', enter: 'in' },
    ],
    sec: [12.3, 13.8],
    size: 'Any size and shape: round, oval, and with pass-partition bars for exchanger channels, up to several metres · about 3.2 mm thick, jacket 0.4 to 0.5 mm',
    metal: 'Jacket: soft iron, 304 or 316L, copper, Monel, titanium. Filler: flexible graphite or ceramic paper (asbestos in old units)',
    temp: 'Graphite filler to 454 °C in air; ceramic filler higher; jacket metal sets the upper limit',
    use: 'Shell-and-tube heat exchanger girth, channel and cover joints, and reactor manways. Needs smooth, flat faces and high seating stress; usually replaced at every opening',
  });
  // 6, 7 RTJ oval and octagonal
  const oval = ellipse(GRV.P, RA, OVAL_B), oct = octagon(GRV.P);
  const cOval = ringSeat(oval), cOct = ringSeat(oct);
  const rtjCommon = {
    fl: '1500RTJ', fam: 2, y: 124.1, yNote: 'soft iron; 179 MPa for stainless', m: '5.50', std: 'ASME B16.20 (Part RJ), API 6A',
    sec: [GRV.P - 2.6, GRV.P + 2.6],
    size: 'R11 to R105 rings for NPS ½ to 36, Class 150 to 2500; NPS 8 Class 1500 takes R50: pitch dia 269.9, width 15.9 mm',
    metal: 'Softer than the flange groove. B16.20 hardness limits: soft iron 90 HBW, low-carbon steel 120, F5 (4-6 Cr) 130, 410 SS 170, 304/316/347 SS 160',
    temp: 'Set by the ring metal and flange: soft iron and carbon steel about 540 °C; stainless and alloy rings higher with alloy flanges',
  };
  G.push({
    ...rtjCommon, key: 'oval', G0: 2 * cOval + 0.06, G1: 2 * cOval,
    comps: [{ pts: oval, col: COL.iron, at: ctr(), name: 'ring' }],
    use: 'The original ring shape. Line contact on the groove walls; fits the old round-bottom and the modern flat-bottom groove. Oil and gas wellheads, high-pressure steam and hydrocarbon lines, Class 600 and up',
  });
  G.push({
    ...rtjCommon, key: 'oct', G0: 2 * cOct + 0.06, G1: 2 * cOct,
    comps: [{ pts: oct, col: COL.iron, at: ctr(), name: 'ring' }],
    size: rtjCommon.size + ' · octagonal height 23.8 mm (oval 25.4)',
    use: 'Flat-bottom grooves only. Its 23° faces bear on the groove walls over a band, so it seals better than the oval for the same bolt load. RX (pressure-energised) and BX (API 6A, face-to-face) rings grow from this shape',
  });
  // 8 lens
  const lens = lensProfile(), cLens = lensSeat(lens);
  G.push({
    key: 'lens', fl: 'LENS', fam: 2, G0: 2 * cLens + 0.03, G1: 2 * cLens, y: null, yNote: 'not in Table 2-5.1', m: '–', std: 'DIN 2696 (lens joints, PN 64 to 400)',
    comps: [{ pts: lens, col: COL.cs, at: ctr(), name: 'lens' }],
    sec: [BORE_R - 0.6, 13.0],
    size: 'DN 10 to DN 300, PN 64 to PN 400 (DIN 2696) · bore matches the pipe, so there is no step or cavity · seat and lens shown here are illustrative',
    metal: 'Same family as the pipe, slightly softer than the seats: C22.8 / P250GH, 13CrMo4-5, 10CrMo9-10, 1.4571 (316Ti) and other stainless grades',
    temp: 'Set by the lens and flange metal, as for RTJ rings',
    use: 'Very high pressure lines in ammonia, urea, hydrogen and high-pressure steam plants, mainly in DIN/EN practice. The spherical faces make a line seal on the cone seats that tolerates small misalignment',
  });
  return G;
}
const KEEP = ['ff', 'ibc', 'sw', 'kamm', 'dj', 'oct'];
const ALL = gaskets();

const ALL_PHASES = [
  { name: 'Soft cut: full face', nick: 'full face', list: 'FF', short: 'FULL FACE', key: 'Soft cut · B16.21', color: HUES.grey,
    text: 'A sheet gasket cut to the full flange OD, with bolt holes, for flat-face flanges. The whole face carries the bolt load, so a brittle cast-iron or FRP flange is not bent over a raised face. Compressed fibre, PTFE or graphite sheet; sizes to ASME B16.21.' },
  { name: 'Soft cut: ring (IBC)', nick: 'ring', list: 'Ring', short: 'RING', key: 'Soft cut · B16.21', color: HUES.grey,
    text: 'The same sheet cut as a ring that sits on the raised face, inside the bolt circle ("inside bolt circle", IBC). The studs centre it. Cheap and easy to fit, for lower pressures and temperatures.' },
  { name: 'Spiral wound', nick: 'spiral', list: 'SW', short: 'SPIRAL', key: 'Semi-metallic · B16.20', color: HUES.ochre,
    text: 'A V-shaped metal strip wound with a soft filler between the turns, inside a solid inner ring and an outer centering ring. The winding springs back as the joint moves; the rings stop it being crushed and centre it on the studs. Switch the filler with the buttons above the section.' },
  { name: 'Kammprofile', nick: 'kamm', list: 'Kamm', short: 'KAMM', key: 'Semi-metallic · B16.20', color: HUES.ochre,
    text: 'A solid metal core with fine concentric grooves, faced with thin graphite. The bolt load presses the facing into the grooves, giving many small sealing rings at high stress. The rigid core does not blow out.' },
  { name: 'Corrugated metal', nick: 'corrugated', list: 'Corr', short: 'CORR', key: 'Semi-metallic · maker std', color: HUES.ochre,
    text: 'A thin corrugated metal sheet faced with graphite. The corrugations concentrate the load into rings, so it seals with less bolt force than a spiral wound. Not covered by B16.20; made to the B16.5 raised-face sizes.' },
  { name: 'Double metal-jacketed', nick: 'jacketed', list: 'DJ', short: 'JACKET', key: 'Semi-metallic · TEMA', color: HUES.ochre,
    text: 'A soft filler sealed inside two interlocking metal jackets. It is the standard heat exchanger gasket because it can be made in any shape, with pass-partition bars. It needs high stress and smooth faces and does not spring back much.' },
  { name: 'Ring joint: R oval', nick: 'oval', list: 'Oval', short: 'OVAL', key: 'Metallic · B16.20', color: HUES.blue,
    text: 'A solid soft-metal ring that sits in a groove machined in both flanges. Bolting forces the ring into the 23° groove walls, which it deforms plastically to seal. The flange faces never touch.' },
  { name: 'Ring joint: R octagonal', nick: 'octagonal', list: 'Oct', short: 'OCT', key: 'Metallic · B16.20', color: HUES.blue,
    text: 'A solid soft-metal ring in a groove machined in both flanges. Its flat 23° faces bear on the groove walls over a band and deform plastically to seal; the flange faces never touch. It replaced the older oval ring for flat-bottom grooves.' },
  { name: 'Lens ring', nick: 'lens', list: 'Lens', short: 'LENS', key: 'Metallic · DIN 2696', color: HUES.blue,
    text: 'A metal ring with spherical faces that seat on cones machined in the flange bores. The joint makes a line seal, centres itself and keeps the bore smooth. Used on very high pressure lines in DIN practice.' },
];
const IDX = KEEP.map((k) => ALL.findIndex((g) => g.key === k));
const GK = IDX.map((i) => ALL[i]);
const PHASES = IDX.map((i) => ALL_PHASES[i]);

const SLOT = 100, CYC = SLOT * GK.length;
const slotOf = (phi) => Math.min(GK.length - 1, Math.max(0, Math.floor(phi / SLOT)));
const pitchOf = (bd) => { const d = bd / 2.54; return 2.54 / (d < 0.8 ? 10 : d < 0.95 ? 9 : 8); };   // 3/4-10, 7/8-9, 1-8 UNC; 8UN above
const STEPS = ['Build the gasket', 'Gasket cross section', 'Bring in the flanges', 'Set on the lower face', 'Close the upper flange', 'Studs and nuts', 'Bolt up', 'Pressurised'];
const STEP_AT = [0, 28, 40, 50, 60, 70, 76, 90];
// gasket height in the scene: centred on the view target while it is built alone, then lifted over the flange and set down
const gYoff = (u) => (u < 50 ? lerp(-1.5, 3.2, smooth(40, 48, u)) : 3.2 * (1 - smooth(50, 60, u)));
const flIn = (u) => smooth(40, 50, u);
const madeT = (g) => { const ys = g.comps.flatMap((c) => c.pts.map((p) => p[1])); return Math.max(...ys) - Math.min(...ys); };
const stepIdx = (u) => { let k = 0; STEP_AT.forEach((a, i) => { if (u >= a) k = i; }); return k; };
const boltC = (u) => smooth(76, 90, u);
const gapOf = (k, u) => { const g = GK[k]; return lerp(g.G0, g.G1, boltC(u)); };
const stressOf = (phi) => { const k = slotOf(phi), u = phi - k * SLOT; return (GK[k].y || 0) * boltC(u); };

export default {
  id: 'gaskets',
  meta: {
    pageTitle: 'Gasket Types, Side by Side', fig: 'Fig. 14',
    caption: 'Flange gaskets · soft · spiral wound · kammprofile · jacketed · RTJ · NPS 8',
    title: 'Flange <em>gaskets</em> · NPS 8',
    lede: 'NPS 8 flanges cut open, one gasket at a time: each gasket is first built on its own and shown in section, then fitted, bolted up and pressurised. Standards, sizes and metallurgy are listed for each; flange sizes are from B16.5, ring and spiral sizes from B16.20 and B16.21. Hubs, serrations, jackets and all compressed thicknesses are illustrative.',
    titleBlock: { title: 'Gasket types', dwg: 'GK-TYPES-014', scale: 'NTS' }, alt: 'Interactive 3D cutaway of six flange gasket types between NPS 8 flanges', layout: 'figure',
  },
  cycle: CYC, start: 2 * SLOT + 20,
  phases: PHASES,
  bounds: () => GK.map((_, k) => k * SLOT),
  instances: { count: 1, label: 'Gasket', short: 'Gasket', offset: [0] },
  driver: { inputLabel: 'Pace', inputHint: 'Gaskets per minute.', input: 0.35, target: (x) => 1 + 7 * x, inputFormat: (x) => `${(1 + 7 * x).toFixed(1)} per min`, inertia: 2, degPerSec: (gpm) => (gpm / 60) * SLOT },
  speeds: [4, 2, 1], speed: 2,
  gauge: { max: 40, minor: 1, major: 10, label: 'COMPRESSION · %', unit: '%', value: (s) => { const p = s.phi[0], k = slotOf(p), g = GK[k]; return 100 * (g.G0 - gapOf(k, p - k * SLOT)) / g.G0; }, readout: (v) => v.toFixed(0) },
  plot: { label: 'Gasket stress at bolt-up, rising to its Table 2-5.1 y value (MPa)', x: (phi) => phi / CYC, y: (phi) => stressOf(phi), yUnit: 'MPa', xTicks: ['soft', 'semi-metallic', 'metallic'], yMin: 140 },
  chart: { label: 'Gaskets', note: 'Drag to scrub. Each gasket is built on its own and shown in section, then fitted between its flanges, bolted up and pressurised.', markers: GK.flatMap((_, k) => [28, 40, 60, 76].map((a) => ({ at: k * SLOT + a, kind: 'tick' }))) },
  view: { target: [0, -4.0, 0], dir: [1.0, 0.62, 1.2], radius: 17, radiusFigure: 17, radiusCompact: 21, minDist: 10, maxDist: 220, box: [[-28, -24, -28], [28, 12, 28]] },
  compactCallouts: [1, 2, 3, 4, 6],

  build(kit, { state }) {
    const { THREE, part, M, scene, toon, lineMat } = kit;
    const root = new THREE.Group(); scene.add(root);
    state.mech.filler = state.mech.filler || 'graphite';
    const DS = THREE.DoubleSide;
    const PH0 = Math.PI / 2, PLEN = Math.PI * 1.5;           // cut away the quadrant facing the camera (+x, +z)

    // section hatching for cut faces
    const cv = document.createElement('canvas'); cv.width = cv.height = 64;
    const cx = cv.getContext('2d'); cx.fillStyle = '#e4e9f0'; cx.fillRect(0, 0, 64, 64); cx.strokeStyle = '#8a93a3'; cx.lineWidth = 3;
    for (let k = -64; k <= 128; k += 32) { cx.beginPath(); cx.moveTo(k, 64); cx.lineTo(k + 64, 0); cx.stroke(); }
    const tex = new THREE.CanvasTexture(cv); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(1.2, 1.2); tex.colorSpace = THREE.SRGBColorSpace;
    const hatchMat = new THREE.MeshBasicMaterial({ map: tex, side: DS, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
    const mats = {};
    const mat = (hex) => (mats[hex] ||= toon(hex, { side: DS }));

    // a revolved part with its two cut faces capped
    function revolve(pts, hex, { flip = false, hatch = false, edges = 40 } = {}) {
      const P = pts.map(([r, y]) => [r, flip ? -y : y]);
      const g = new THREE.Group();
      const lathe = new THREE.LatheGeometry([...P, P[0]].map(([r, y]) => new THREE.Vector2(r, y)), 120, PH0, PLEN);
      g.add(part(lathe, mat(hex), { edges, outline: false }));
      const sh = new THREE.Shape(P.map(([r, y]) => new THREE.Vector2(r, y)));
      const capM = hatch ? hatchMat : mat(hex);
      const capA = new THREE.ShapeGeometry(sh);
      const capB = new THREE.ShapeGeometry(sh).rotateY(-Math.PI / 2);
      g.add(part(capA, capM, { edges: 1, outline: false }), part(capB, capM, { edges: 1, outline: false }));
      return g;
    }

    // a flat ring (cut away like the rest) with the bolt holes drilled through it, y from 0 to t
    const capMatTop = new THREE.MeshBasicMaterial({ map: tex, side: DS, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    function drilled(r0, r1, t, f, hex, hatch) {
      const sp = (r, a) => new THREE.Vector2(r * Math.sin(a), -r * Math.cos(a));   // lathe angle -> shape xy (world z = -shape y)
      const sh = new THREE.Shape(), N = 96;
      for (let i = 0; i <= N; i++) { const v = sp(r1, PH0 + PLEN * i / N); i ? sh.lineTo(v.x, v.y) : sh.moveTo(v.x, v.y); }
      for (let i = N; i >= 0; i--) { const v = sp(r0, PH0 + PLEN * i / N); sh.lineTo(v.x, v.y); }
      for (let i = 0; i < f.n; i++) {
        const a = (i + 0.5) / f.n * Math.PI * 2;
        if (Math.sin(a) > 0.05 && Math.cos(a) > 0.05) continue;     // in the cut-away quadrant
        const c = sp(f.BC, a), h = new THREE.Path(); h.absarc(c.x, c.y, f.hd / 2, 0, Math.PI * 2, true); sh.holes.push(h);
      }
      const geo = new THREE.ExtrudeGeometry(sh, { depth: t, bevelEnabled: false, curveSegments: 24 }).rotateX(-Math.PI / 2);
      const g = new THREE.Group();
      g.add(part(geo, mat(hex), { edges: 30, outline: false }));
      if (hatch) {
        const rectS = new THREE.Shape([new THREE.Vector2(r0, 0), new THREE.Vector2(r1, 0), new THREE.Vector2(r1, t), new THREE.Vector2(r0, t)]);
        g.add(new THREE.Mesh(new THREE.ShapeGeometry(rectS), capMatTop), new THREE.Mesh(new THREE.ShapeGeometry(rectS).rotateY(-Math.PI / 2), capMatTop));
      }
      return g;
    }

    // ---------- threads (ASME B1.1: UNC to 1 in, 8UN above, as B16.5 asks for flange bolting) ----------
    // a helical 60-degree thread: rows alternate root and crest, each row climbs one pitch per turn
    kit.renderer.localClippingEnabled = true;
    const threadInk = new THREE.LineBasicMaterial({ color: lineMat.color, transparent: true, opacity: 0.45 });
    const threadCut = toon('#b4bdca', { side: DS });
    function threadGeo(rCrest, rRoot, len, p, inside = false, N = 12) {
      const rows = Math.ceil(len / (p / 2)) + 6, pos = [], idx = [];
      for (let k = 0; k < rows; k++) for (let j = 0; j <= N; j++) {
        const t = j / N, y = Math.min(len / 2, Math.max(-len / 2, -len / 2 - 1.5 * p + k * p / 2 + p * t));
        const r = inside ? (k % 2 ? rCrest : rRoot) : (k % 2 ? rCrest : rRoot);
        pos.push(r * Math.cos(2 * Math.PI * t), y, r * Math.sin(2 * Math.PI * t));
      }
      for (let k = 0; k < rows - 1; k++) for (let j = 0; j < N; j++) {
        const a = k * (N + 1) + j, b = a + 1, c = a + N + 1, d = c + 1;
        inside ? idx.push(a, b, d, a, d, c) : idx.push(a, d, b, a, c, d);
      }
      if (!inside) for (const e of [-1, 1]) {                    // flat ends
        const c0 = pos.length / 3; pos.push(0, e * len / 2, 0);
        for (let j = 0; j <= N; j++) { const t = j / N; pos.push(rRoot * Math.cos(2 * Math.PI * t), e * len / 2, rRoot * Math.sin(2 * Math.PI * t)); }
        for (let j = 0; j < N; j++) e > 0 ? idx.push(c0, c0 + j + 2, c0 + j + 1) : idx.push(c0, c0 + j + 1, c0 + j + 2);
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      return g;
    }
    function crestLine(r, len, p, N = 12) {                       // ink along the thread crest only (odd rows of threadGeo)
      const pos = [], M2 = Math.ceil((len / p + 1) * N);
      const at = (q) => { const t = q / N; return [r * Math.cos(2 * Math.PI * t), -len / 2 - p + p * t, r * Math.sin(2 * Math.PI * t)]; };
      for (let i = 0; i < M2; i++) {
        const A = at(i), B = at(i + 1);
        if (A[1] < -len / 2 + 0.02 || B[1] > len / 2 - 0.02) continue;
        pos.push(...A, ...B);
      }
      return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    }
    // heavy hex nut (B18.2.2) with chamfered faces; half = cut through the axis to show the thread
    function nutBody(R0, h, rb0, half) {
      const bv = h * 0.08, R = R0 - bv, rb = rb0 + bv, e = half ? -bv : 0;   // the bevel grows the outline by bv: allow for it
      const sh = new THREE.Shape();
      if (!half) {
        for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; i ? sh.lineTo(R * Math.cos(a), R * Math.sin(a)) : sh.moveTo(R, 0); }
        const hole = new THREE.Path(); hole.absarc(0, 0, rb, 0, Math.PI * 2, true); sh.holes.push(hole);
      } else {
        const xo = R - Math.abs(e) / Math.sqrt(3), xi = Math.sqrt(rb * rb - e * e), a0 = Math.asin(-e / rb);
        sh.moveTo(xo, e); for (const a of [-1, -2]) sh.lineTo(R * Math.cos(a * Math.PI / 3), R * Math.sin(a * Math.PI / 3));
        sh.lineTo(-xo, e); sh.lineTo(-xi, e); sh.absarc(0, 0, rb, Math.PI + a0, 2 * Math.PI - a0, false); sh.lineTo(xo, e);
      }
      return new THREE.ExtrudeGeometry(sh, { depth: h - 2 * bv, bevelEnabled: true, bevelThickness: bv, bevelSize: bv, bevelSegments: 1, curveSegments: 20 })
        .translate(0, 0, -(h - 2 * bv) / 2).rotateX(-Math.PI / 2);
    }

    // ---------- flange sets ----------
    const sets = {};
    for (const [id, f] of Object.entries(FL)) {
      if (!GK.some((g) => g.fl === id)) continue;
      const Rd = drillR(f), prof = flangeProfile(f, Rd);
      const lower = revolve(prof, '#c3ccd8', { hatch: true, edges: 25 });
      const upper = revolve(prof, '#c3ccd8', { hatch: true, flip: true, edges: 25 });
      // the drilled outer ring of each flange, from the back face to the flange face
      const ringL = drilled(Rd - 0.01, f.Ro, f.T, f, '#c3ccd8', true); ringL.position.y = -(f.rf + f.T); lower.add(ringL);
      const ringU = drilled(Rd - 0.01, f.Ro, f.T, f, '#c3ccd8', true); ringU.position.y = f.rf; upper.add(ringU);
      const nutH = f.bd * 0.95, nutR = f.bd * 0.92, P = pitchOf(f.bd);
      const rMaj = f.bd / 2, rMin = rMaj - 0.6 * P;
      const studs = new THREE.Group(), nutsUp = new THREE.Group(), nutsDn = new THREE.Group();
      const studLen = 2 * (f.rf + f.T) + 2.6 + 2 * nutH + 0.8;
      const studGeo = threadGeo(rMaj, rMin, studLen, P), crest = crestLine(rMaj + 0.004, studLen, P);
      const nutGeo = nutBody(nutR, nutH, rMaj + 0.03, false), halfGeo = nutBody(nutR, nutH, rMaj + 0.03, true);
      const inGeo = threadGeo(rMaj + 0.03, rMin + 0.03, nutH - 0.02, P, true);
      const cutStud = f.n - 1;                                  // the stud nearest the cut: its nuts are shown in section
      const cutA = Math.atan2(1.0, 1.2);                        // camera azimuth: the half of the nut facing it is removed
      let sec = null;
      for (let i = 0; i < f.n; i++) {
        const a = (i + 0.5) / f.n * Math.PI * 2, x = f.BC * Math.sin(a), z = f.BC * Math.cos(a);
        if (x > 0.5 && z > 0.5) continue;                       // in the cut-away quadrant
        const st = part(studGeo, M.dark, { edges: 0 }); st.add(new THREE.LineSegments(crest, threadInk)); st.position.set(x, 0, z); studs.add(st);
        const mk = (y) => {
          if (i !== cutStud) { const nu = part(nutGeo, M.steel, { edges: 40 }); nu.position.set(x, y, z); return nu; }
          const nu = new THREE.Group(); nu.position.set(x, y, z);
          const body = part(halfGeo, mat('#c3ccd8'), { edges: 40, outline: false }); body.rotation.y = cutA + Math.PI; nu.add(body);
          for (const sg of [1, -1]) {                         // hatch the cut faces either side of the bore
            const w = nutR - rMaj - 0.03, h = nutH * 0.84, pg = new THREE.PlaneGeometry(w, h); pg.attributes.uv.array.forEach((v, j, A) => { A[j] = v * (j % 2 ? h : w) * 1.6; }); const q = new THREE.Mesh(pg, capMatTop);
            q.position.x = sg * (nutR + rMaj + 0.03) / 2; body.add(q);
          }
          const th = new THREE.Mesh(inGeo, threadCut); nu.add(th); nu.userData.thread = th;
          return nu;
        };
        const nu = mk(0), nd = mk(-(f.rf + f.T) - nutH / 2); nutsUp.add(nu); nutsDn.add(nd);
        if (i === cutStud) {
          // keep only the half of the internal thread behind the cut plane through the stud axis
          const n = new THREE.Vector3(-Math.sin(cutA), 0, -Math.cos(cutA));
          threadCut.clippingPlanes = [new THREE.Plane(n, -n.dot(new THREE.Vector3(x, 0, z)))];
          sec = { stud: st, up: nu, dn: nd };
        }
      }
      const grp = new THREE.Group(); grp.add(lower, upper, studs, nutsUp, nutsDn); root.add(grp);
      sets[id] = { f, grp, lower, upper, studs, nutsUp, nutsDn, nutH, studLen, P, sec };
    }
    // fluid in the bore once pressurised
    const fluid = new THREE.Mesh(new THREE.CylinderGeometry(BORE_R - 0.05, BORE_R - 0.05, 30, 64, 1, true, PH0, PLEN), M.glass); root.add(fluid);

    // ---------- gaskets ----------
    const gk = GK.map((g) => {
      const grp = new THREE.Group(); root.add(grp);
      const items = g.comps.map((c, i) => {
        const filler = c.col === 'FILLER';
        const obj = c.drill ? drilled(PIPE_R, FL[c.drill].Ro, 0.3, FL[c.drill], c.col, false) : revolve(c.pts, filler ? FILLERS.graphite.col : c.col, { edges: 35 });
        grp.add(obj);
        return { c, obj, filler, i };
      });
      return { g, grp, items };
    });
    const fillerObjs = {};
    // one spiral per filler so switching just swaps visibility
    const swK = GK.findIndex((g) => g.key === 'sw');
    for (const [fk, F] of Object.entries(FILLERS)) {
      fillerObjs[fk] = gk[swK].items.filter((it) => it.filler).map((it) => { const o = revolve(it.c.pts, F.col, { edges: 35 }); gk[swK].grp.add(o); return { it, o }; });
    }
    gk[swK].items.filter((it) => it.filler).forEach((it) => { it.obj.visible = false; });

    // ---------- right-hand data card, gasket tabs and scrub bar (figure layout) ----------
    const panel = document.createElement('aside'); panel.id = 'gkpanel';
    panel.innerHTML = `<div class="gk-fill" data-fill><span>Filler</span></div>
      <div class="gk-sec"><svg viewBox="0 0 520 220" data-svg preserveAspectRatio="xMidYMid meet"></svg></div>
      <div data-info class="gk-info"></div>`;
    (document.getElementById('extra') || document.body).appendChild(panel);
    const svg = panel.querySelector('[data-svg]'), info = panel.querySelector('[data-info]'), fillRow = panel.querySelector('[data-fill]');
    const tabs = document.createElement('div'); tabs.className = 'gk-tabs'; tabs.setAttribute('role', 'tablist');
    PHASES.forEach((p, k) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = p.list; b.dataset.k = k; b.title = p.name; b.addEventListener('click', () => { window.__sheet?.jumpTo(k * SLOT + 92, 0); }); tabs.appendChild(b); });
    (document.querySelector('.fig-head .status') || panel).appendChild(tabs);
    Object.entries(FILLERS).forEach(([fk, F]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = F.name.split(' ')[0].replace('Flexible', 'Graphite'); b.dataset.f = fk; b.addEventListener('click', () => { state.mech.filler = fk; lastKey = ''; }); fillRow.appendChild(b); });
    const scrub = document.createElement('div'); scrub.className = 'gk-scrub';
    scrub.innerHTML = `<span data-step></span><input type="range" min="0" max="${CYC - 0.01}" step="0.1" aria-label="Scrub through the gaskets">`;
    const stepEl = scrub.querySelector('[data-step]'), range = scrub.querySelector('input');
    let dragging = false;
    range.addEventListener('input', () => { dragging = true; window.__sheet?.setPlaying(false); state.theta = Number(range.value); });
    range.addEventListener('change', () => { dragging = false; });
    (document.querySelector('.fig-foot') || panel).appendChild(scrub);

    // ---------- mouse: wheel assembles, Ctrl + wheel zooms, Shift + drag moves the centre, double-click resets ----------
    let wheelTo = null;
    const ctl = kit.controls, cvs = kit.renderer.domElement, stageEl0 = document.getElementById('stage');
    ctl.enablePan = true; ctl.screenSpacePanning = true; ctl.zoomSpeed = 1.2;
    const home = { target: ctl.target.clone() };
    stageEl0.addEventListener('wheel', (e) => {
      if (e.ctrlKey || e.metaKey) { e.preventDefault(); return; }           // let OrbitControls zoom; stop the browser zooming the page
      e.preventDefault(); e.stopPropagation();
      const dy = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaMode === 2 ? e.deltaY * 400 : e.deltaY;
      window.__sheet?.setPlaying(false); state.tween = null;
      // fine: about 5 wheel clicks per step, 40 per gasket; eased towards in pose()
      wheelTo = Math.min(CYC - 0.01, Math.max(0, (wheelTo ?? state.theta) + dy * 0.025));
    }, { capture: true, passive: false });
    cvs.addEventListener('dblclick', () => {
      const off = kit.camera.position.clone().sub(ctl.target);
      ctl.target.copy(home.target); kit.camera.position.copy(home.target).add(off);
    });
    const recentre = () => { const off = kit.camera.position.clone().sub(ctl.target); ctl.target.copy(home.target); kit.camera.position.copy(home.target).add(off); };
    // ---------- touch: one-finger swipe up/down assembles, sideways orbits, pinch zooms, two-finger drag pans, double-tap recentres ----------
    // decided in the first few pixels; a vertical swipe is kept from OrbitControls by a capture listener on the stage
    const touches = new Map();
    let tMode = null, tLastY = 0, tStart = null, lastTap = 0;
    stageEl0.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'touch') return;
      touches.set(e.pointerId, true);
      if (touches.size === 1) { tMode = 'pending'; tStart = { x: e.clientX, y: e.clientY, t: performance.now() }; tLastY = e.clientY; }
      else tMode = 'multi';                                              // pinch / pan: OrbitControls
    }, { capture: true });
    stageEl0.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'touch' || !touches.has(e.pointerId) || touches.size !== 1) return;
      const dx = e.clientX - tStart.x, dy = e.clientY - tStart.y;
      if (tMode === 'pending') {
        if (Math.hypot(dx, dy) < 8) { e.stopPropagation(); return; }    // not decided yet: hold the view still
        tMode = Math.abs(dy) > Math.abs(dx) ? 'build' : 'orbit';
        tLastY = e.clientY;
        if (tMode === 'build') { window.__sheet?.setPlaying(false); state.tween = null; }
      }
      if (tMode === 'build') {
        e.stopPropagation();
        // swipe up runs the build forward: about 80 px per step, 400 px per gasket
        wheelTo = Math.min(CYC - 0.01, Math.max(0, (wheelTo ?? state.theta) + (tLastY - e.clientY) * 0.25));
        tLastY = e.clientY;
      }
    }, { capture: true });
    const tEnd = (e) => {
      if (e.pointerType !== 'touch') return;
      touches.delete(e.pointerId);
      if (e.type === 'pointerup' && tMode === 'pending' && tStart && performance.now() - tStart.t < 250) {
        const now = performance.now();
        if (now - lastTap < 320) { recentre(); lastTap = 0; } else lastTap = now;
      }
      if (!touches.size) tMode = null;
    };
    stageEl0.addEventListener('pointerup', tEnd, { capture: true });
    stageEl0.addEventListener('pointercancel', tEnd, { capture: true });
    const touchUI = matchMedia('(hover: none)').matches;
    const hint = document.createElement('div'); hint.className = 'gk-hint' + (touchUI ? ' touch' : '');
    hint.innerHTML = touchUI
      ? '<b>Swipe up/down</b> assemble · <b>Drag sideways</b> turn · <b>Pinch</b> zoom · <b>Two fingers</b> move · <b>Double-tap</b> recentre'
      : '<b>Scroll</b> assemble · <b>Shift+drag</b> move · <b>Ctrl+scroll</b> zoom · <b>Double-click</b> recentre';
    (document.querySelector('.fig-head .status') || panel).appendChild(hint);

    const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    function drawPanel(k, u) {
      const g = GK[k], f = FL[g.fl], gap = gapOf(k, u), c = boltC(u);
      [...tabs.querySelectorAll('button')].forEach((b) => { const on = Number(b.dataset.k) === k; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
      fillRow.style.display = g.fillers ? 'flex' : 'none';
      [...fillRow.querySelectorAll('button')].forEach((b) => b.classList.toggle('on', b.dataset.f === state.mech.filler));
      // section detail: r across, y up; true proportions
      const [r0, r1] = g.sec, W = 520, H = 220, padT = 24, padB = 26;
      const ys = g.comps.flatMap((cp) => cp.pts.map((p) => p[1])), need = Math.max(g.G0, Math.max(...ys) - Math.min(...ys)) + 0.7;
      const K = Math.min((W - 24) / (r1 - r0), (H - padT - padB) / need);
      const yLo = gap / 2 - (H - padT - padB) / K / 2;
      const X = (r) => 12 + (r - r0) * K, Y = (y) => H - padB - (y - yLo) * K;
      const poly = (pts, fill, stroke = '#161b26') => `<path d="M${pts.map(([r, y]) => `${X(r).toFixed(1)} ${Y(y).toFixed(1)}`).join('L')}Z" fill="${fill}" stroke="${stroke}" stroke-width="1"/>`;
      const prof = flangeProfile(f);
      let out = `<defs><pattern id="gkh" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="#8a93a3"/></pattern><clipPath id="gkc"><rect x="0" y="${padT}" width="${W}" height="${H - padT - padB}"/></clipPath></defs><g clip-path="url(#gkc)">`;
      const alone = u < 50;
      if (!alone) { out += poly(prof, 'url(#gkh)'); out += poly(prof.map(([r, y]) => [r, gap - y]), 'url(#gkh)'); }
      const filler = FILLERS[state.mech.filler];
      for (const comp of g.comps) {
        const [y0, sy] = comp.at(c, gap);
        const col = comp.col === 'FILLER' ? filler.col : comp.col;
        out += poly(comp.pts.map(([r, y]) => [r, y0 + y * sy]), col);
      }
      if (u >= 90) out += `<rect x="0" y="${padT}" width="${Math.max(0, X(BORE_R))}" height="${H - padT - padB}" fill="#8dbcf2" opacity=".35"/>`;
      out += '</g>';
      if (!alone) out += `<line x1="${X(BORE_R)}" y1="${padT}" x2="${X(BORE_R)}" y2="${H - padB}" stroke="#8a93a3" stroke-dasharray="5 3"/>`;
      const mm = (v) => (v * 10).toFixed(1);
      out += `<text x="8" y="14" font-size="12" font-weight="600">${alone ? 'GASKET ALONE' : 'IN THE JOINT'} · HALF SECTION · ${(K / 37.8).toFixed(1)}:1 ON SCREEN</text>`;
      out += `<text x="8" y="${H - 9}" font-size="11.5" fill="#4a5263">${alone ? `as made: ${mm(madeT(g))} mm thick` : `face gap ${mm(g.G0)} → ${mm(gap)} mm`} · bore ← · → OD</text>`;
      svg.innerHTML = out;
      const fillerBlock = g.fillers ? `<p class="gk-note"><b>${esc(filler.name)} filler · ${esc(filler.temp)}.</b> ${esc(filler.note)}</p>` : '';
      const yTxt = g.y ? `m ${g.m}, y ${g.y.toFixed(0)} MPa${g.yNote ? ` (${esc(g.yNote)})` : ''}` : `${esc(g.yNote)}`;
      const row = (t, v) => `<tr><th>${t}</th><td>${v}</td></tr>`;
      info.innerHTML = `<h2>${esc(PHASES[k].name)}</h2><p class="gk-lead">${esc(PHASES[k].text)}</p>${fillerBlock}
        <table>${row('Standard', esc(g.std))}${row('Flange', `NPS 8 ${esc(f.cls)}`)}${row('Sizes', esc(g.size))}${row('Metallurgy', esc(g.metal))}${row('Temperature', esc(g.temp))}${row('m, y', `${yTxt}<br><small>ASME VIII-1 Table 2-5.1 (non-mandatory)</small>`)}${row('Where used', esc(g.use))}</table>`;
    }

    // ---------- pose ----------
    let lastKey = '';
    const tmp = new THREE.Vector3();
    let zoom = 1;
    function pose(theta, dt) {
      if (wheelTo !== null) {
        if (state.playing || state.tween || dragging) wheelTo = null;
        else { state.theta += (wheelTo - state.theta) * Math.min(1, (dt || 0.016) * 9); if (Math.abs(wheelTo - state.theta) < 0.02) { state.theta = wheelTo; wheelTo = null; } }
        for (let i = 0; i < state.phi.length; i++) state.phi[i] = state.theta % CYC;
      }
      const phi = state.phi[0], k = slotOf(phi), u = phi - k * SLOT, g = GK[k];
      const zF = { '150FF': 1.1, '150RF': 1.1, '300RF': 1.0, '1500RTJ': 0.56, LENS: 0.64 }[g.fl];
      const zA = 1.0 * 19.05 / Math.max(...g.comps.flatMap((cp) => cp.pts.map((p) => p[0])));
      const zt = u < 42 ? zA : zF;
      zoom += (zt - zoom) * Math.min(1, (dt || 0.016) * 4);
      if (Math.abs(kit.camera.zoom - zoom) > 1e-4) { kit.camera.zoom = zoom; kit.camera.updateProjectionMatrix(); }
      const gap = gapOf(k, u), c = boltC(u);
      // flange set
      for (const [id, s] of Object.entries(sets)) s.grp.visible = id === g.fl && u >= 40;
      const s = sets[g.fl], f = s.f;
      s.lower.position.y = -14 * (1 - flIn(u));
      s.upper.position.y = gap + 5 * (1 - smooth(60, 70, u)) + 14 * (1 - flIn(u));
      const studIn = smooth(70, 74, u);
      s.studs.visible = s.nutsUp.visible = s.nutsDn.visible = u >= 70;
      const studBot = -(f.rf + f.T) - s.nutH - 0.4;
      s.studs.children.forEach((st) => { st.position.y = studBot + s.studLen / 2 + 10 * (1 - studIn); });
      s.nutsUp.children.forEach((nu) => { nu.position.y = gap + f.rf + f.T + s.nutH / 2 + 4 * (1 - smooth(73, 76, u)); nu.rotation.y = c * 2.4; });
      s.nutsDn.children.forEach((nd) => { nd.rotation.y = -c * 1.2; });
      if (s.sec) {                                              // the sectioned nuts stay square to the cut; their thread follows the stud's
        const { stud, up, dn } = s.sec;
        for (const nu of [up, dn]) { nu.rotation.y = 0; nu.userData.thread.rotation.y = 2 * Math.PI * (stud.position.y - nu.position.y) / s.P; }
      }
      fluid.visible = u >= 90; fluid.position.y = gap / 2; fluid.material.opacity = 0.26 * smooth(90, 95, u);
      // gaskets
      gk.forEach((G, j) => { G.grp.visible = j === k; });
      const G = gk[k];
      G.grp.position.y = gYoff(u);
      const items = G.items;
      const nEnter = items.length;
      items.forEach((it, i) => {
        const a0 = it.c.strip !== undefined ? (it.c.strip / 14) * 18 : (it.c.enter ? 18 : 6 * i / Math.max(1, nEnter));
        const a = smooth(a0, a0 + 9, u);
        const [y0, sy] = it.c.at(c, gap);
        let dy = 0, sc = 1;
        if (it.c.enter === 'below') dy = -2.5 * (1 - a); else if (it.c.enter === 'above') dy = 2.5 * (1 - a);
        else if (it.c.enter === 'in') sc = 1 - 0.18 * (1 - a); else if (it.c.enter === 'out') sc = 1 + 0.18 * (1 - a);
        else dy = 1.5 * (1 - a);
        const apply = (o) => { o.visible = a > 0.02; o.position.y = y0 + dy; o.scale.set(sc, sy, sc); };
        if (it.filler) { it.obj.visible = false; for (const [fk, arr] of Object.entries(fillerObjs)) arr.filter((x) => x.it === it).forEach((x) => { apply(x.o); x.o.visible = x.o.visible && fk === state.mech.filler; }); }
        else apply(it.obj);
      });
      const key = `${k}|${Math.round(u * 2)}|${state.mech.filler}`;
      if (key !== lastKey) { lastKey = key; drawPanel(k, u); }
      stepEl.textContent = `${PHASES[k].list} · step ${stepIdx(u) + 1} of ${STEPS.length}: ${STEPS[stepIdx(u)]}`;
      if (!dragging) range.value = String(phi);
    }

    const hide = (v) => { kit.camera.getWorldDirection(tmp); return v.copy(kit.camera.position).addScaledVector(tmp, -1); };
    const cur = () => { const phi = state.phi[0], k = slotOf(phi); return { k, u: phi - k * SLOT, g: GK[k], f: FL[GK[k].fl] }; };
    const onCut = (v, r, y) => v.set(r, y, 0.02);
    const gasketY = (g, u) => gYoff(u) + gapOf(GK.indexOf(g), u) / 2;
    const midR = (g) => { const rs = g.comps.flatMap((c) => c.pts.map((p) => p[0])); return (Math.min(...rs) + Math.max(...rs)) / 2; };
    const has = (name) => (v) => { const { g, u } = cur(); const c = g.comps.find((x) => x.name === name); if (!c) return hide(v); const rs = c.pts.map((p) => p[0]); return onCut(v, (Math.min(...rs) + Math.max(...rs)) / 2, gasketY(g, u)); };
    return {
      root, pose,
      callouts: [
        { n: 1, name: 'Lower flange', at: (v) => { const { f, u } = cur(); if (u < 47) return hide(v); return onCut(v, f.Ro - 1.2, -(f.rf + f.T) * 0.5); } },
        { n: 2, name: 'Upper flange', at: (v) => { const { f, u, k } = cur(); if (u < 47) return hide(v); return onCut(v, f.Ro - 1.2, gapOf(k, u) + 5 * (1 - smooth(60, 70, u)) + (f.rf + f.T) * 0.5); } },
        { n: 3, name: 'Gasket', at: (v) => { const { g, u } = cur(); return v.set(0, gasketY(g, u), -midR(g)); } },
        { n: 4, name: 'Stud bolt', at: (v) => { const { f, u } = cur(); if (u < 72) return hide(v); return v.set(-f.BC * Math.SQRT1_2, 1.5, -f.BC * Math.SQRT1_2); } },
        { n: 5, name: 'Sealing face', at: (v) => { const { f, u } = cur(); if (u < 47) return hide(v); const r = f.face === 'RTJ' ? GRV.P : f.face === 'LENS' ? (SEAT.Rs + BORE_R) / 2 : f.face === 'RF' ? RF_R - 0.4 : f.Ro - 3; const y = f.face === 'RTJ' ? -GRV.d : f.face === 'LENS' ? -SEAT.hs / 2 : 0; return v.set(-r * 0.2, y, r * 0.98); } },
        { n: 6, name: 'Windings + filler', at: has('winding') },
        { n: 7, name: 'Inner ring', at: has('inner') },
        { n: 8, name: 'Centering ring', at: has('outer') },
        { n: 9, name: 'Graphite facing', at: (v) => { const { g, u } = cur(); return g.comps.some((c) => c.name === 'facing') ? onCut(v, 12.2, gasketY(g, u) * 2 - 0.0) : hide(v); } },
        { n: 10, name: 'Metal core', at: has('core') },
        { n: 11, name: 'Metal jacket', at: has('jacket') },
      ],
      readouts: [
        { label: 'Now', value: ({ phi }) => { const k = slotOf(phi); return STEPS[stepIdx(phi - k * SLOT)]; } },
        { label: 'Thickness / gap', value: ({ phi }) => { const k = slotOf(phi), u = phi - k * SLOT; if (u < 50) return `${(madeT(GK[k]) * 10).toFixed(1)} mm as made`; const t = `${(gapOf(k, u) * 10).toFixed(1)} mm`; return u >= 90 ? { text: `${t} · sealed`, cls: 'on' } : t; } },
      ],
    };
  },
};
