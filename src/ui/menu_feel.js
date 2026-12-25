/**
 * Menus answer back: a small knock on moving, a better one on choosing, a duller one on leaving.
 * They also remember where he was, light the way with one frame that glides, and fill their sliders.
 */
const FOCUS = "button, input, select, [tabindex]:not([tabindex='-1'])";

export function bindMenuSounds(sfx) {
  const inMenu = (el) => el?.closest?.(".overlay-screen");
  const back = (btn) => btn.matches(".btn-close, #btn-keys-back, #btn-cancel-new, #btn-resume, #btn-checks-back");
  let last = 0;
  const once = (noise) => {
    const now = performance.now();
    if (now - last < 45) return; // one press, one noise
    last = now;
    noise();
  };
  document.addEventListener("click", (e) => {
    const btn = e.target.closest?.("button");
    if (btn && inMenu(btn) && !btn.disabled && btn.getAttribute("aria-disabled") !== "true") once(back(btn) ? sfx.uiBack : sfx.uiPick);
  }, true);
  document.addEventListener("change", (e) => {
    if (inMenu(e.target) && e.target.type !== "range") once(sfx.uiTick);
  }, true);

  /** How full a slider is, 0 to 1. The colour follows, and so does the pitch of its tick. */
  const share = (el) => (el.value - el.min) / Math.max(1, el.max - el.min);
  const fill = (el) => el.style.setProperty("--fill", `${Math.round(share(el) * 100)}%`);
  let notch = null;
  document.addEventListener("input", (e) => {
    if (!inMenu(e.target) || e.target.type !== "range") return;
    fill(e.target);
    const at = Math.round(e.target.value / 5);
    if (at !== notch) once(() => sfx.uiTick(share(e.target)));
    notch = at;
  }, true);
  document.addEventListener("pointerover", (e) => {
    const btn = e.pointerType === "mouse" && e.target.closest?.("button");
    if (btn && inMenu(btn) && !btn.contains(e.relatedTarget)) once(sfx.uiMove);
  }, true);

  // One frame for whatever is chosen. It slides from the last one to the next.
  const frame = Object.assign(document.createElement("div"), { className: "menu-glide", ariaHidden: "true" });
  let on = null;
  const place = () => {
    const show = on?.isConnected && on.offsetParent && inMenu(on) && on.matches(":focus-visible, .is-lit");
    frame.classList.toggle("is-on", Boolean(show));
    if (!show) return;
    const box = on.getBoundingClientRect();
    const screen = inMenu(on);
    if (frame.parentNode !== screen) {
      frame.classList.add("is-new"); // a different menu: be there, don't fly there
      screen.append(frame);
      requestAnimationFrame(() => frame.classList.remove("is-new"));
    }
    const home = screen.getBoundingClientRect();
    const clip = on.closest(".modal-card")?.getBoundingClientRect() || home;
    frame.classList.toggle("is-on", box.top > clip.top - 8 && box.bottom < clip.bottom + 8);
    Object.assign(frame.style, { left: `${box.left - home.left - 4}px`, top: `${box.top - home.top - 4}px`, width: `${box.width + 8}px`, height: `${box.height + 8}px` });
  };
  // Panels drop in and rows lean over, so it keeps up for a moment after every move.
  let until = 0;
  const follow = () => {
    place();
    if (performance.now() < until) requestAnimationFrame(follow);
  };
  // The Dock game's engine doesn't count a controller as keys, so it never lights up what is chosen. This does.
  let byHand = false; // the last thing used was a mouse or a finger
  document.addEventListener("pointerdown", () => (byHand = true), true);
  document.addEventListener("keydown", () => (byHand = false), true);
  document.addEventListener("focusin", (e) => {
    on?.classList.remove("is-lit");
    on = e.target;
    if (inMenu(on)) on.classList.toggle("is-lit", !byHand || document.body.classList.contains("by-pad"));
    const idle = performance.now() >= until;
    until = performance.now() + 320;
    if (idle) follow();
    else place();
  });
  // Up and Down move between things. They never also move the slider or the list he is leaving.
  document.addEventListener("keydown", (e) => {
    const range = e.target.type === "range";
    if ((range && /^Arrow(Up|Down)$/.test(e.code)) || (e.target.tagName === "SELECT" && e.code.startsWith("Arrow"))) e.preventDefault();
  }, true);
  document.addEventListener("focusout", () => requestAnimationFrame(() => { if (!document.activeElement || document.activeElement === document.body) { on?.classList.remove("is-lit"); on = null; place(); } }));
  document.addEventListener("scroll", place, true);
  addEventListener("resize", place);

  // Where he was in each menu, so Back means back.
  const trail = [];
  return {
    moved: () => once(sfx.uiMove),
    /** Called as one menu gives way to another. */
    turned(from, to) {
      if (from) {
        const had = from.contains(document.activeElement) ? document.activeElement : null;
        const n = trail.findIndex((s) => s.menu === from);
        const step = { menu: from, id: had?.id, at: had ? [...from.querySelectorAll(FOCUS)].indexOf(had) : -1, top: from.querySelector(".modal-card")?.scrollTop || 0 };
        if (n >= 0) trail[n] = step;
        else trail.push(step);
      }
      if (!to) return void (trail.length = 0);
      for (const el of to.querySelectorAll("input[type=range]")) fill(el);
      const n = trail.findIndex((s) => s.menu === to);
      if (n < 0) {
        // Somewhere new: start on its first choice, not on the way out of it.
        queueMicrotask(() => {
          if (to.classList.contains("hidden") || to.contains(document.activeElement)) return;
          const card = to.querySelector(".modal-card");
          [...(card?.querySelectorAll(FOCUS) || [])].find((el) => el.offsetParent && !el.disabled && !el.matches(".btn-close"))?.focus({ preventScroll: true });
        });
        return;
      }
      const [was] = trail.splice(n);
      // After whoever opened it has said what they wanted chosen.
      queueMicrotask(() => {
        if (to.classList.contains("hidden")) return;
        const el = (was.id && document.getElementById(was.id)) || [...to.querySelectorAll(FOCUS)][was.at];
        if (!el?.offsetParent || el.disabled) return;
        el.focus({ preventScroll: true });
        const card = to.querySelector(".modal-card");
        if (card) card.scrollTop = was.top;
        frame.classList.add("is-new");
        place();
      });
    },
    refill: (menu) => menu.querySelectorAll("input[type=range]").forEach(fill),
  };
}
