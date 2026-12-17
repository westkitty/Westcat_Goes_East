/**
 * Fixed-timestep 60Hz simulation loop with interpolated presentation
 * and automatic pause on tab hide.
 */
export const STEP = 1 / 60;
export const MAX_STEPS = 5;

export function createGameLoop({ onUpdate, onRender, onPauseChange }) {
  let rafId = 0;
  let lastTime = 0;
  let accumulator = 0;
  let running = false;
  let paused = false;

  function tick(now) {
    if (!running) return;
    if (!lastTime) lastTime = now;
    const rawDt = Math.min((now - lastTime) / 1000, STEP * MAX_STEPS);
    lastTime = now;

    if (!paused) {
      accumulator += rawDt;
      let steps = 0;
      while (accumulator >= STEP && steps < MAX_STEPS) {
        onUpdate(STEP);
        accumulator -= STEP;
        steps += 1;
      }
    }

    const alpha = paused ? 0 : accumulator / STEP;
    onRender(alpha);
    rafId = window.requestAnimationFrame(tick);
  }

  function handleVisibility() {
    if (document.hidden && !paused) {
      setPaused(true, "visibility");
    }
  }

  function setPaused(nextPaused, reason = "manual") {
    if (paused === nextPaused) return;
    paused = nextPaused;
    if (!paused) {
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
