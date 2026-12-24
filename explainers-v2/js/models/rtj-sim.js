/* =========================================================================
   Bolt-load model for the RTJ joint page. Pure functions, no three.js, so it
   can be checked in Node. Everything is a deterministic replay of the
   procedure as a function of the build angle phi (0..360).

   Sourced (see the page's notes): NPS 6 Class 900 RTJ, 12 x 1-1/8 in studs on a
   317.5 mm bolt circle, R45 ring and groove, PCC-1 legacy cross pattern
   1-7-4-10-2-8-5-11-3-9-6-12, rounds of about 30 / 70 / 100 % then circular
   passes until the nuts stop turning; 50 % tensioner coverage with Pass A at a
   higher pressure than Pass B and a check pass at B pressure.
   Illustrative (labelled on the page): target stress, nut factor K and its
   bolt-to-bolt scatter, elastic interaction coefficients, tool area, the
   load transfer factor rule of thumb, joint stiffness factor.
   ========================================================================= */

export const N = 12;
export const D_STUD = 28.575;              // mm, 1-1/8 in
export const AS = 492;                     // mm^2, tensile stress area 1-1/8-8UN (0.763 in^2)
export const S_TARGET = 345;               // MPa target stud stress (illustrative, ~50 ksi)
export const FT = (S_TARGET * AS) / 1000;  // kN per stud, ~170
export const K_NOM = 0.16;                 // nut factor, lubricated B7 (illustrative)
export const T_TARGET = K_NOM * FT * D_STUD / 1000 * 1000;   // N·m = K·F·d  (kN·mm -> N·m)
// per-bolt friction scatter: torque gives load = T / (K_i d). Fixed, so scrubbing is repeatable.
export const KF = [1.00, 0.90, 1.12, 0.95, 1.08, 0.88, 1.14, 1.00, 0.92, 1.10, 0.97, 1.05];
// elastic interaction: tightening one stud by dF unloads others by c(k)·dF, k = steps round the circle
const CK = [0, 0.07, 0.035, 0.015, 0.01, 0.008, 0.007];
const cross = (i, j) => CK[Math.min((i - j + N) % N, (j - i + N) % N)];
// tensioning
export const GRIP = 2 * 55.6 + 4.1;        // mm, flange thickness x2 + gap (B16.36 / B16.5 table values)
export const LTF = 1.01 + D_STUD / GRIP;   // load transfer factor, vendor rule of thumb 1.01 + d/L
export const A_TOOL = 1800;                // mm^2 hydraulic area (illustrative tool)
export const F_B = FT * LTF;               // applied load, pass B and the check pass
export const F_A = F_B * 1.22;             // pass A higher to cover cross-load loss (illustrative factor)
export const P_A = (F_A * 1000) / A_TOOL * 10;   // bar
export const P_B = (F_B * 1000) / A_TOOL * 10;
// gasket / pressure
export const G = 211.12;                   // mm, R45 pitch diameter
export const W = 11.13;                    // mm, R45 ring width
export const A_RING = Math.PI * G * W;     // mm^2, area used for the displayed gasket stress
export const P_DES = 153;                  // bar (about the Class 900 ambient rating, illustrative)
export const H_END = (Math.PI / 4) * G * G * (P_DES / 10) / 1000;   // kN hydrostatic end force
export const PHI_J = 0.15;                 // share of H picked up by the studs (illustrative)
export const B_EFF = W / 8;                // ASME VIII-1 App. 2 effective width for ring joints
export const M_G = 5.5, Y_G = 124.1;       // soft iron ring: m = 5.5, y = 18,000 psi = 124.1 MPa
export const WM2 = Math.PI * B_EFF * G * Y_G / 1000;                       // kN seating load
export const HP = 2 * B_EFF * Math.PI * G * M_G * (P_DES / 10) / 1000;     // kN operating gasket load
export const SNUG = 0.05 * FT;

export const SEQ = [1, 7, 4, 10, 2, 8, 5, 11, 3, 9, 6, 12];   // PCC-1 legacy cross pattern
export const SET_A = [1, 3, 5, 7, 9, 11], SET_B = [2, 4, 6, 8, 10, 12];

// ---------- the procedure as timed events ----------
// kinds: 'snugAll', 'torque' {bolt, pct}, 'reset', 'tPress' {set, F}, 'tRun', 'tRelease' {set}, 'idle'
export const EVENTS = [];
const ev = (a, b, kind, o = {}) => EVENTS.push({ a, b, kind, ...o });
// fit-up 0..60
ev(0, 50, 'idle', { label: 'Fit-up' });
ev(50, 60, 'snugAll', { label: 'Snug all nuts' });
// torque 60..200: R1 30 %, R2 70 %, R3 100 % cross pattern, R4 + R5 circular at 100 %
const ROUNDS = [
  { pct: 0.3, order: SEQ, name: 'Round 1 · 30 %' },
  { pct: 0.7, order: SEQ, name: 'Round 2 · 70 %' },
  { pct: 1.0, order: SEQ, name: 'Round 3 · 100 %' },
  { pct: 1.0, order: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], name: 'Check pass 1' },
  { pct: 1.0, order: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], name: 'Check pass 2' },
];
export const T0 = 60, T1 = 200;
const dt = (T1 - T0) / (ROUNDS.length * N);
ROUNDS.forEach((r, ri) => r.order.forEach((b, k) => {
  const a = T0 + (ri * N + k) * dt;
  ev(a, a + dt, 'torque', { bolt: b, pct: r.pct, round: ri, label: `${r.name} · bolt ${b}` });
}));
// tension 200..300 (an alternative to torque: back off to snug first)
ev(200, 206, 'reset', { label: 'Back off to snug' });
ev(206, 214, 'idle', { label: 'Tools on set A', tools: 'A' });
ev(214, 226, 'tPress', { set: SET_A, F: F_A, label: 'Pass A · pressurise', tools: 'A' });
ev(226, 230, 'tRun', { set: SET_A, label: 'Pass A · run nuts down', tools: 'A' });
ev(230, 236, 'tRelease', { set: SET_A, label: 'Pass A · release', tools: 'A' });
ev(236, 244, 'idle', { label: 'Tools to set B', tools: 'AB' });
ev(244, 256, 'tPress', { set: SET_B, F: F_B, label: 'Pass B · pressurise', tools: 'B' });
ev(256, 260, 'tRun', { set: SET_B, label: 'Pass B · run nuts down', tools: 'B' });
ev(260, 266, 'tRelease', { set: SET_B, label: 'Pass B · release', tools: 'B' });
ev(266, 272, 'idle', { label: 'Tools back to set A', tools: 'BA' });
ev(272, 282, 'tPress', { set: SET_A, F: F_B, label: 'Check pass · B pressure', tools: 'A' });
ev(282, 286, 'tRun', { set: SET_A, label: 'Check · nuts that turn', tools: 'A' });
ev(286, 292, 'tRelease', { set: SET_A, label: 'Check · release', tools: 'A' });
ev(292, 300, 'idle', { label: 'Tools off', tools: 'Aoff' });
// pressure 300..360
ev(300, 336, 'idle', { label: 'Pressurise line' });
ev(336, 360, 'idle', { label: 'In service' });

// ---------- replay ----------
// state per bolt: F (stud load kN), turn (accumulated nut turn, in units of FT), and for
// tensioning the load held by the tool before release.
function fresh() { return { F: new Array(N).fill(0), turn: new Array(N).fill(0), held: new Array(N).fill(0), loose: new Array(N).fill(false) }; }
function bump(s, i, dF) {           // change bolt i by dF and apply elastic interaction to the rest
  s.F[i] += dF;
  for (let j = 0; j < N; j++) if (j !== i) s.F[j] = Math.max(0, s.F[j] - cross(i, j) * dF);
}
function apply(s, e, u) {           // apply event e with progress u (0..1) to state s
  if (e.kind === 'snugAll') { for (let i = 0; i < N; i++) { const d = SNUG * u - s.F[i]; if (d > 0) { s.F[i] += d; s.turn[i] += d / FT; } } }
  else if (e.kind === 'torque') {
    const i = e.bolt - 1, goal = (e.pct * FT) / KF[i];        // torque-controlled: load depends on K_i
    const d = (goal - s.F[i]) * u;
    if (d > 0) { bump(s, i, d); s.turn[i] += d / FT; }
  } else if (e.kind === 'reset') { for (let i = 0; i < N; i++) { const d = SNUG - s.F[i]; s.F[i] += d * u; s.turn[i] += (d * u) / FT; } }
  else if (e.kind === 'tPress') {
    for (const b of e.set) {
      const i = b - 1, L = e.F * u;
      // the tool takes the stud load only once it beats the load the nut already holds
      s.held[i] = Math.max(s.held[i], L);
      if (L > s.F[i]) { bump(s, i, L - s.F[i]); s.loose[i] = true; }
    }
  } else if (e.kind === 'tRun') {
    for (const b of e.set) { const i = b - 1; if (s.loose[i]) s.turn[i] += 0.15 * u; }
  } else if (e.kind === 'tRelease') {
    for (const b of e.set) {
      const i = b - 1;
      if (s.loose[i]) { const res = s.held[i] / LTF; const d = (res - s.F[i]) * u; bump(s, i, d); }
    }
  }
}
function finish(s, e) {             // bookkeeping at the end of an event
  if (e.kind === 'tRelease') for (const b of e.set) { const i = b - 1; s.loose[i] = false; s.held[i] = 0; }
  if (e.kind === 'reset') for (let i = 0; i < N; i++) { s.loose[i] = false; s.held[i] = 0; }
}
export function stateAt(phi) {
  const s = fresh();
  for (const e of EVENTS) {
    if (phi >= e.b) { apply(s, e, 1); finish(s, e); continue; }
    if (phi > e.a) apply(s, e, (phi - e.a) / (e.b - e.a));
    break;
  }
  return s;
}
export const eventAt = (phi) => { let k = 0; for (let j = 0; j < EVENTS.length; j++) if (phi >= EVENTS[j].a) k = j; return EVENTS[k]; };

// ---------- precomputed grid (sampled every frame by gauge, plot, readouts, bars) ----------
const STEP = 0.25, NG = Math.round(360 / STEP) + 1;
const GF = new Float32Array(NG * N), GT = new Float32Array(NG * N);
for (let g = 0; g < NG; g++) {
  const s = stateAt(g * STEP);
  for (let i = 0; i < N; i++) { GF[g * N + i] = s.F[i]; GT[g * N + i] = s.turn[i]; }
}
export function loads(phi, out = new Array(N)) {
  const x = Math.min(360, Math.max(0, phi)) / STEP, g = Math.min(NG - 2, Math.floor(x)), f = x - g;
  for (let i = 0; i < N; i++) out[i] = GF[g * N + i] * (1 - f) + GF[(g + 1) * N + i] * f;
  return out;
}
export function turns(phi, out = new Array(N)) {
  const x = Math.min(360, Math.max(0, phi)) / STEP, g = Math.min(NG - 2, Math.floor(x)), f = x - g;
  for (let i = 0; i < N; i++) out[i] = GT[g * N + i] * (1 - f) + GT[(g + 1) * N + i] * f;
  return out;
}
// internal pressure (bar) and the joint response
export const pressureAt = (phi) => (phi < 300 ? 0 : P_DES * Math.min(1, (phi - 300) / 36) ** 1.5);
export function joint(phi) {
  const F = loads(phi), sum = F.reduce((a, b) => a + b, 0);
  const P = pressureAt(phi), H = H_END * (P / P_DES);
  const boltTotal = sum + PHI_J * H, gasket = Math.max(0, sum - (1 - PHI_J) * H);
  const min = Math.min(...F), max = Math.max(...F), avg = sum / N;
  return { F, sum, avg, min, max, P, H, boltTotal, gasket, sigma: (gasket * 1000) / A_RING, scatter: (max - min) / FT };
}
// flange gap: about 6.1 mm with the ring just touching, 4.1 mm (B16.5 table) once seated at full load
export const gapAt = (phi) => 6.1 - 2.0 * Math.min(1, joint(phi).gasket / (N * FT));
