/* =========================================================================
   Mouse controls for a sheet page:
     wheel            steps the build forward and back (about 5 clicks a step, eased)
     Ctrl/Cmd + wheel zooms (also trackpad pinch); the page itself does not zoom
     Shift + drag     moves the centre (pan)
     double-click     puts the centre back
   ========================================================================= */
export function addMouseControls(sheet) {
  const { state, mech, kit, setPlaying } = sheet;
  const ctl = kit.controls, cvs = kit.renderer.domElement, stage = document.getElementById('stage');
  const CYC = mech.cycle;
  const steps = Math.max(1, (mech.phases?.length || 1) + (mech.chart?.markers?.length || 0));
  const perPx = CYC / (steps * 500);                      // 5 wheel clicks of 100 px per step
  ctl.enablePan = true; ctl.screenSpacePanning = true; ctl.zoomSpeed = 1.2;
  const home = ctl.target.clone();
  let to = null;

  stage.addEventListener('wheel', (e) => {
    if (e.ctrlKey || e.metaKey) { e.preventDefault(); return; }   // OrbitControls zooms; stop browser page zoom
    e.preventDefault(); e.stopPropagation();
    const dy = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaMode === 2 ? e.deltaY * 400 : e.deltaY;
    setPlaying(false); state.tween = null;
    to = Math.min(CYC - 0.01, Math.max(0, (to ?? state.theta) + dy * perPx));
  }, { capture: true, passive: false });

  let last = performance.now();
  (function ease(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (to !== null) {
      if (state.playing || state.tween || state.scrubbing) to = null;
      else {
        state.theta += (to - state.theta) * Math.min(1, dt * 9);
        if (Math.abs(to - state.theta) < 0.01) { state.theta = to; to = null; }
      }
    }
    requestAnimationFrame(ease);
  })(last);

  cvs.addEventListener('dblclick', () => {
    const off = kit.camera.position.clone().sub(ctl.target);
    ctl.target.copy(home); kit.camera.position.copy(home).add(off);
  });

  const hint = document.createElement('span');
  hint.className = 'mouse-hint';
  hint.innerHTML = '<b>Scroll</b> assemble · <b>Shift+drag</b> move · <b>Ctrl+scroll</b> zoom · <b>Double-click</b> recentre';
  const css = document.createElement('style');
  css.textContent = '.mouse-hint{font:400 11px/1.3 "Geist Mono",monospace;color:#7b8494;margin-right:14px;white-space:nowrap}.mouse-hint b{font-weight:500;color:#4a5263}@media (hover:none),(max-width:1100px){.mouse-hint{display:none}}';
  document.head.appendChild(css);
  const bar = document.querySelector('.topbar .toggles') || document.querySelector('.fig-head .status');
  bar?.prepend(hint);
}
