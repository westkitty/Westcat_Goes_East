/** User-initiated immersive mode. Never claim the browser chrome is hidden
 * unless the browser reports fullscreen or the installed app is fullscreen.
 */
const active = (doc) => doc.fullscreenElement || doc.webkitFullscreenElement;
export function fullscreenState(doc, target, standalone = false) {
  if (active(doc) === target) return "active";
  if (standalone) return "standalone";
  const standard = typeof target.requestFullscreen === "function" && doc.fullscreenEnabled !== false;
  const webkit = typeof target.webkitRequestFullscreen === "function" && doc.webkitFullscreenEnabled !== false;
  return standard || webkit ? "available" : "unavailable";
}
export async function toggleFullscreen(doc, target, standalone = false) {
  const state = fullscreenState(doc, target, standalone);
  if (state === "unavailable" || state === "standalone") return state;
  try {
    if (state === "active") {
      const exit = doc.exitFullscreen || doc.webkitExitFullscreen;
      if (!exit) return "failed";
      await exit.call(doc);
      return active(doc) ? "pending" : "exited";
    }
    const request = target.requestFullscreen && doc.fullscreenEnabled !== false ? target.requestFullscreen : target.webkitRequestFullscreen;
    // Called before any await, preserving the click's transient user activation.
    await request.call(target);
    return active(doc) === target ? "entered" : "pending";
  } catch {
    return "failed";
  }
}

export function bindFullscreen({ doc = document, win = window, target, button, notice, onResize = () => {} }) {
  if (!target || !button || !notice) return;
  const installed = () => win.matchMedia("(display-mode: fullscreen)").matches || win.matchMedia("(display-mode: standalone)").matches || win.navigator.standalone === true;
  const sync = () => {
    const state = fullscreenState(doc, target, installed());
    button.textContent = state === "active" ? "Exit full screen" : state === "standalone" ? "App view" : state === "unavailable" ? "Full screen help" : "Full screen";
    button.setAttribute("aria-pressed", String(state === "active"));
    target.classList.toggle("is-fullscreen", state === "active");
    onResize();
  };
  let busy = false, timer;
  const say = (message) => {
    win.clearTimeout(timer);
    notice.textContent = message;
    notice.hidden = false;
    timer = win.setTimeout(() => { notice.hidden = true; }, 9000);
  };
  button.addEventListener("click", async (event) => {
    event.stopPropagation();
    // A pointer tap should not leave Enter bound to this control as the game starts.
    if (event.detail > 0) button.blur();
    if (busy) return;
    busy = true;
    try {
      const result = await toggleFullscreen(doc, target, installed());
      sync();
      if (result === "unavailable" || result === "failed") {
        say("This browser can't enter full screen here. Open its menu and try Add to Home screen or Install app, then launch the game from there.");
      } else if (result === "standalone") {
        say("You're in the installed app view.");
      } else if (result === "entered" && win.matchMedia("(orientation: portrait) and (pointer: coarse)").matches) {
        say("Turn your phone sideways for a larger picture.");
      } else notice.hidden = true;
    } finally {
      busy = false;
    }
  });
  doc.addEventListener("fullscreenchange", sync);
  doc.addEventListener("webkitfullscreenchange", sync);
  doc.addEventListener("fullscreenerror", sync);
  doc.addEventListener("webkitfullscreenerror", sync);
  sync();
}
