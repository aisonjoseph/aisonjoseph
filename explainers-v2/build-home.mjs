// Writes index.html from js/catalog.js. Run after changing the catalog: node build-home.mjs
import { writeFileSync } from 'node:fs';
import { MODELS, FAMILIES, CLASSIC } from './js/catalog.js';
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const hero = MODELS[0];
const model = (m) => `
      <a class="model" href="${m.id}.html" id="m-${m.id}"><span class="pic"><img src="img/${m.id}.webp" alt="" loading="lazy" decoding="async"></span>
        <span class="words"><strong>${esc(m.name)}</strong><em>${esc(m.kind)}, ${esc(m.steps[0].toLowerCase() === 'n' ? m.steps : m.steps[0].toLowerCase() + m.steps.slice(1))}</em><span>${esc(m.blurb)}</span></span></a>`;
const band = (f) => `
  <section class="band" id="${f.key}" data-family="${f.key}">
    <div class="intro"><h2>${esc(f.name)}</h2><p>${esc(f.text)}</p></div>
    <div class="models">${MODELS.filter((m) => m.family === f.key && m !== hero).map(model).join('')}
    </div>
  </section>`;
writeFileSync(new URL('./index.html', import.meta.url), `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Process equipment 3D</title>
<meta name="claude:search" content="Sixteen interactive 3D models of refinery and process plant equipment, each built step by step. Covers TEMA heat exchangers including a breech lock unit, flange gaskets, RTJ bolt-up, valves, hot tapping, a constant-load pipe support, and crane lifts of a reactor, coke drum and regenerator head. This is the redesigned version of the original site.">
<meta name="description" content="Sixteen interactive 3D models of refinery and process plant equipment, each built step by step.">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Semi+Condensed:wght@500;600&amp;family=Barlow:wght@400;500;600&amp;display=swap">
<link rel="stylesheet" href="css/base.css">
<link rel="stylesheet" href="css/home.css">
<script type="importmap">{ "imports": { "three": "./vendor/three/three.module.js", "three/addons/": "./vendor/three/addons/" } }</script>
</head>
<body data-family="exchangers">
<header class="hero">
  <div class="lead">
    <h1>Process equipment in 3D</h1>
    <p>Sixteen working models from the refinery and the lifting plan. Build each one step by step, turn it round, and look closely at any part.</p>
    <nav aria-label="Sections">${FAMILIES.map((f) => `<a href="#${f.key}">${esc(f.name)}</a>`).join('')}</nav>
  </div>
  <div class="view"><img id="still" src="img/${hero.id}.webp" alt="Half section of a breech lock heat exchanger, with its threaded lock ring, channel and U-tube bundle"><canvas id="gl" aria-hidden="true"></canvas></div>
  <div class="ride">
    <div class="what"><h2>${esc(hero.name)}</h2><p id="stage">${esc(hero.blurb)}</p></div>
    <div class="drive" hidden><button id="play" type="button" aria-label="Pause"><svg class="pa" viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg><svg class="pl" viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z"/></svg></button><input id="build" type="range" min="0" max="1000" value="0" aria-label="Build the exchanger"></div>
    <a class="open" href="${hero.id}.html">Open this model</a>
  </div>
</header>
<main>${FAMILIES.map(band).join('')}
  <section class="about" id="about">
    <div><h2>Sources</h2><p>Numbers come from the documents listed here. Values marked illustrative on a page were chosen to show the principle.</p>
      <p>These models are for explanation only. Check any number against the current standard, the certified drawing and your own procedure before using it on a job.</p>
      <p><a href="${CLASSIC}">Open the original site</a></p></div>
    <dl>${MODELS.map((m) => `<div><dt><a href="${m.id}.html">${esc(m.name)}</a></dt><dd>${esc(m.src)}</dd></div>`).join('')}</dl>
  </section>
</main>
<script type="module" src="js/home.js"></script>
</body>
</html>
`);
