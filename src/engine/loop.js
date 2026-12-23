/**
 * Fixed-timestep 60Hz simulation loop with interpolated presentation
 * and automatic pause on tab hide.
 */
export const STEP = 1 / 60;
export const MAX_STEPS = 5;

export function createGameLoop({ onUpdate, onRender, onPauseChange, onIdle, shouldResume = () => true }) {
  let rafId = 0;
  let lastTime = 0;
  let accumulator = 0;
  let running = false;
  let paused = false;
  let hiddenPause = false; // paused only because nobody could see it

  function tick(now) {
    if (!running) return;
    if (!lastTime) lastTime = now;
    const rawDt = Math.min((now - lastTime) / 1000, STEP * MAX_STEPS);
    lastTime = now;

    if (!paused) {
      accumulator += rawDt;
      let steps = 0;
      while (!paused && accumulator >= STEP && steps < MAX_STEPS) {
        onUpdate(STEP);
        accumulator -= STEP;
        steps += 1;
      }
    } else if (onIdle) onIdle();

    const alpha = paused ? 0 : accumulator / STEP;
    onRender(alpha);
    rafId = window.requestAnimationFrame(tick);
  }

  function handleVisibility() {
    if (document.hidden && !paused) {
      setPaused(true, "visibility");
      hiddenPause = true;
    } else if (!document.hidden && paused && hiddenPause) {
      hiddenPause = false;
      if (shouldResume()) setPaused(false, "visibility");
    }
  }

  function setPaused(nextPaused, reason = "manual") {
    if (paused === nextPaused) return;
    paused = nextPaused;
    if (!paused) {
      hiddenPause = false;
      lastTime = 0;
      accumulator = 0;
    }
    if (onPauseChange) onPauseChange(paused, reason);
  }

  return {
    start() {
      if (running) return;
      running = true;
      lastTime = 0;
      accumulator = 0;
      document.addEventListener("visibilitychange", handleVisibility);
      rafId = window.requestAnimationFrame(tick);
    },
    stop() {
      running = false;
      document.removeEventListener("visibilitychange", handleVisibility);
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    },
    setPaused,
    isPaused: () => paused,
  };
}
