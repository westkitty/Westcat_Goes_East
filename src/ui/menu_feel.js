/** Menus answer back: a small knock on moving, a better one on choosing, a duller one on leaving. */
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
    if (btn && inMenu(btn) && !btn.disabled) once(back(btn) ? sfx.uiBack : sfx.uiPick);
  }, true);
  document.addEventListener("change", (e) => {
    if (inMenu(e.target) && e.target.type !== "range") once(sfx.uiTick);
  }, true);
  let notch = null;
  document.addEventListener("input", (e) => {
    if (!inMenu(e.target) || e.target.type !== "range") return;
    const at = Math.round(e.target.value / 5);
    if (at !== notch) once(sfx.uiTick);
    notch = at;
  }, true);
  document.addEventListener("pointerover", (e) => {
    const btn = e.pointerType === "mouse" && e.target.closest?.("button");
    if (btn && inMenu(btn) && !btn.contains(e.relatedTarget)) once(sfx.uiMove);
  }, true);
  return { moved: () => once(sfx.uiMove) };
}
