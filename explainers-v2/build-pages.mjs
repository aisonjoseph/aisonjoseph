// Writes one small HTML page per model from js/catalog.js. Run after changing the catalog: node build-pages.mjs
import { writeFileSync } from 'node:fs';
import { MODELS } from './js/catalog.js';
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
for (const m of MODELS) {
  if (m.id === 'valves') continue;                      // has its own page
  writeFileSync(new URL(`./${m.id}.html`, import.meta.url), `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(m.name)}</title>
<meta name="description" content="${esc(m.blurb)}">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Semi+Condensed:wght@500;600&amp;family=Barlow:wght@400;500;600&amp;display=swap">
<link rel="stylesheet" href="css/base.css">
<link rel="stylesheet" href="css/player.css">
<script type="importmap">{ "imports": { "three": "./vendor/three/three.module.js", "three/addons/": "./vendor/three/addons/" } }</script>
</head>
<body data-model="${m.id}" data-family="${m.family}">
<div id="app"><header class="bar"><a class="home" href="index.html">All models</a><h1>${esc(m.name)}</h1></header><p class="wait">Loading the 3D model</p></div>
<noscript><p class="wait">This page needs JavaScript to draw the 3D model.</p></noscript>
<script type="module" src="js/main.js"></script>
</body>
</html>
`);
}
