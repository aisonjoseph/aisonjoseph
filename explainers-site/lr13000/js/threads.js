/* =========================================================================
   Threaded fasteners: a 60-degree helical thread between two points, and a
   merged part (toon mesh + silhouette) with ink along each thread crest.
     threadedPart(kit, rods, mat)   rods = [{ a: [x,y,z], b: [x,y,z], r, p? }]
   r is the major radius; p the pitch (default 2r/7, about UNC for 1 in).
   ========================================================================= */
const N = 10;                                   // facets per turn

function rodGeo(THREE, len, rc, p) {            // along +y, centred on the origin
  const rr = rc - 0.6 * p, rows = Math.ceil(len / (p / 2)) + 6, pos = [], idx = [];
  for (let k = 0; k < rows; k++) for (let j = 0; j <= N; j++) {
    const t = j / N, y = Math.min(len / 2, Math.max(-len / 2, -len / 2 - 1.5 * p + k * p / 2 + p * t)), r = k % 2 ? rc : rr;
    pos.push(r * Math.cos(2 * Math.PI * t), y, r * Math.sin(2 * Math.PI * t));
  }
  for (let k = 0; k < rows - 1; k++) for (let j = 0; j < N; j++) { const a = k * (N + 1) + j, c = a + N + 1; idx.push(a, c + 1, a + 1, a, c, c + 1); }
  for (const e of [-1, 1]) {                    // flat ends
    const c0 = pos.length / 3; pos.push(0, e * len / 2, 0);
    for (let j = 0; j <= N; j++) { const t = j / N; pos.push(rr * Math.cos(2 * Math.PI * t), e * len / 2, rr * Math.sin(2 * Math.PI * t)); }
    for (let j = 0; j < N; j++) e > 0 ? idx.push(c0, c0 + j + 2, c0 + j + 1) : idx.push(c0, c0 + j + 1, c0 + j + 2);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g.toNonIndexed();
}
function crest(len, rc, p) {                    // crest helix (odd rows above), as segment pairs
  const out = [], r = rc * 1.01 + 0.0004, M = Math.ceil((len / p + 1) * N);
  const at = (q) => { const t = q / N; return [r * Math.cos(2 * Math.PI * t), -len / 2 - p + p * t, r * Math.sin(2 * Math.PI * t)]; };
  for (let q = 0; q < M; q++) { const A = at(q), B = at(q + 1); if (A[1] < -len / 2 + p * 0.1 || B[1] > len / 2 - p * 0.1) continue; out.push(...A, ...B); }
  return out;
}

export function threadedPart(kit, rods, mat, { opacity = 0.55, outline = true } = {}) {
  const { THREE, part, lineMat } = kit;
  const pos = [], nor = [], ink = [];
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3();
  for (const { a, b, r, p = (2 * r) / 7 } of rods) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), len = d.length();
    if (len < 1e-6) continue;
    q.setFromUnitVectors(up, d.normalize());
    m.compose(A.clone().add(B).multiplyScalar(0.5), q, new THREE.Vector3(1, 1, 1));
    const g = rodGeo(THREE, len, r, p).applyMatrix4(m);
    pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array);
    const c = crest(len, r, p);
    for (let i = 0; i < c.length; i += 3) { v.set(c[i], c[i + 1], c[i + 2]).applyMatrix4(m); ink.push(v.x, v.y, v.z); }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  const g = part(geo, mat, { edges: false, outline });
  const lm = new THREE.LineBasicMaterial({ color: lineMat.color, transparent: true, opacity });
  g.add(new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(ink, 3)), lm));
  return g;
}
