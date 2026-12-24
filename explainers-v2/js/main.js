const id = document.body.dataset.model;
try {
  const [{ createPlayer }, { default: mech }] = await Promise.all([import('./player.js'), import(`./models/${id}.js`)]);
  createPlayer(mech, id);
} catch (e) {
  console.error(e);
  const n = document.querySelector('#app .wait');
  if (n) n.textContent = 'The 3D model could not start. This page needs WebGL: try a current browser with hardware acceleration on.';
}
