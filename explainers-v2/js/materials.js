/* Materials, light and studio reflections shared by every model.
   Colours come from the model files; this decides whether a colour is bare metal, painted metal or concrete. */
import * as THREE from 'three';

const DULL = new Set(['#c9c6bf', '#a7a39a', '#9c7a52', '#d9c7a3', '#8f98a7', '#3a404c', '#8b7d6e', '#8f8a84', '#7d7872']);   // concrete, timber, refractory, rubber, coked shell
const COPPER = new Set(['#d39a63', '#e8bf95', '#d9ad6e']);

export function surface(hex, extra = {}) {
  const { gradientMap, ...rest } = extra;
  const c = new THREE.Color(hex), key = '#' + c.getHexString(), hsl = c.getHSL({});
  let metalness, roughness;
  if (rest.transparent) { metalness = 0; roughness = 0.12; }
  else if (DULL.has(key)) { metalness = 0; roughness = 0.88; }
  else if (COPPER.has(key)) { metalness = 0.85; roughness = 0.34; }
  else if (hsl.s < 0.28) { metalness = 0.72; roughness = 0.36; }     // greys are steel
  else { metalness = 0.22; roughness = 0.42; }                        // colours are paint
  return new THREE.MeshStandardMaterial({ color: c, metalness, roughness, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1, ...rest });
}

/** A photographer's light tent: soft boxes in a dark room, tinted by the page's own ground colour. */
export function studioEnvironment(renderer, ground = '#445') {
  const s = new THREE.Scene(), g = new THREE.Color(ground);
  const room = new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({ color: g.clone().lerp(new THREE.Color('#dfe4e8'), 0.42), side: THREE.BackSide }));
  s.add(room);
  const box = (w, h, x, y, z, power) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
    m.material.color.setScalar(power); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  box(16, 12, 0, 13, 2, 5);
  box(5, 16, -13, 3, 6, 4);
  box(3, 14, 13, 4, 4, 5);
  box(14, 3, 0, 4, 15, 2.2);
  box(18, 5, 0, -3, -14, 0.9);
  const pm = new THREE.PMREMGenerator(renderer);
  const tex = pm.fromScene(s, 0.03).texture;
  pm.dispose();
  return tex;
}

export function lights(scene) {
  scene.add(new THREE.HemisphereLight(0xffffff, 0x6b7480, 0.55));
  const sun = new THREE.DirectionalLight(0xfff6ea, 2.1);
  sun.position.set(4, 8, 6);
  scene.add(sun);
  return sun;
}

export function setupRenderer(renderer) {
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
}
