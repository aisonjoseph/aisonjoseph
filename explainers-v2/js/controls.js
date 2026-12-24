/* Mouse and touch on the model.
   Mouse:  wheel steps the build (about 5 clicks a step), Ctrl/Cmd + wheel zooms, drag turns, Shift + drag moves, double-click resets
   Touch:  swipe up/down builds (about 80 px a step), drag sideways turns, pinch zooms, two fingers move, double-tap resets */
export function addControls(p) {
  const { state, steps, stage, reset, setPlaying } = p;
  const perPx = p.cycle / (steps * 500), perTouch = p.cycle / (steps * 80);
  let to = null;
  const goTo = (d) => { setPlaying(false); state.tween = null; to = Math.min(p.cycle - 0.01, Math.max(0, (to ?? state.theta) + d)); };
  stage.addEventListener('wheel', (e) => {
    e.preventDefault();
    if (e.ctrlKey || e.metaKey) return;                       // the orbit control zooms
    e.stopPropagation();
    goTo((e.deltaMode === 1 ? e.deltaY * 33 : e.deltaMode === 2 ? e.deltaY * 400 : e.deltaY) * perPx);
  }, { capture: true, passive: false });
  stage.addEventListener('dblclick', reset);

  const touches = new Set();
  let mode = null, lastY = 0, start = null, lastTap = 0;
  stage.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'touch') return;
    touches.add(e.pointerId);
    if (touches.size === 1) { mode = 'pending'; start = { x: e.clientX, y: e.clientY, t: performance.now() }; lastY = e.clientY; } else mode = 'multi';
  }, { capture: true });
  stage.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'touch' || !touches.has(e.pointerId) || touches.size !== 1 || !start) return;
    if (mode === 'pending') {
      const dx = e.clientX - start.x, dy = e.clientY - start.y;
      if (Math.hypot(dx, dy) < 8) { e.stopPropagation(); return; }
      mode = Math.abs(dy) > Math.abs(dx) ? 'build' : 'orbit'; lastY = e.clientY;
    }
    if (mode === 'build') { e.stopPropagation(); goTo((lastY - e.clientY) * perTouch); lastY = e.clientY; }
  }, { capture: true });
  const end = (e) => {
    if (e.pointerType !== 'touch') return;
    touches.delete(e.pointerId);
    if (e.type === 'pointerup' && mode === 'pending' && start && performance.now() - start.t < 250) {
      const now = performance.now();
      if (now - lastTap < 320) { reset(); lastTap = 0; } else lastTap = now;
    }
    if (!touches.size) mode = null;
  };
  stage.addEventListener('pointerup', end, { capture: true });
  stage.addEventListener('pointercancel', end, { capture: true });

  /** called once a frame: ease towards where the wheel or swipe asked to be */
  return function ease(dt) {
    if (to === null) return;
    if (state.playing || state.tween || state.scrubbing) { to = null; return; }
    state.theta += (to - state.theta) * Math.min(1, dt * 9);
    if (Math.abs(to - state.theta) < 0.01) { state.theta = to; to = null; }
  };
}
export const HINT = matchMedia('(hover: none)').matches
  ? [['Swipe up or down', 'build'], ['Drag sideways', 'turn'], ['Pinch', 'zoom'], ['Two fingers', 'move'], ['Double-tap', 'reset view']]
  : [['Scroll', 'build'], ['Drag', 'turn'], ['Ctrl + scroll', 'zoom'], ['Shift + drag', 'move'], ['Double-click', 'reset view']];
