/**
 * Three things only a person can check, made quick: every sound in a list to listen to, every
 * button lit up as it is pressed, and the notes from watching somebody play.
 */
const NOISES = [
  ["Jump", (s) => s.jump(false)], ["Second jump", (s) => s.jump(true)], ["Landing", (s) => s.land(0.7)], ["Dash", (s) => s.dash()], ["Yowl", (s) => s.yowl()], ["Hurt", (s) => s.hurt()],
  ["Fish", (s) => s.coin(2)], ["Lantern", (s) => s.checkpoint()], ["Splash", (s) => s.splash(0.8)], ["Shake off", (s) => s.shakeOff()], ["Gust", (s) => s.gust()], ["Thunder", (s) => s.thunder(0.8)],
  ["Crack", (s) => s.crack()], ["Smash", (s) => s.smash()], ["Glass", (s) => s.clink(3)], ["Paper", (s) => s.paper()], ["Stamp", (s) => s.stamp()], ["Bell", (s) => s.bellRing()],
  ["Otter arrives", (s) => s.entrance("otter")], ["Squirrel arrives", (s) => s.entrance("squirrel")], ["Owl arrives", (s) => s.entrance("owl")], ["End of a level", (s) => s.flourish("river")],
];
const TUNES = [["Title", "title"], ["Office", "office"], ["Duncan", "downtown"], ["River", "river"], ["Trees", "trees"], ["Trestle", "trestle"], ["Owl's climb", "owl_approach"], ["Storm", "boss"], ["Bay", "bay"],
  ["Agenda Adjourned", "agenda"], ["Yellow Footprints", "footprints"], ["Current Affairs", "currents"], ["Sap Rising", "sap"], ["Two Floors", "two_floors"], ["The Unappointed", "unappointed"], ["Everybody Loves Smudge", "everybody"], ["Boss Office Hours", "office_hours"]];
const PRESSES = [["left", "Left"], ["right", "Right"], ["crouch", "Crouch"], ["jump", "Jump"], ["yowl", "Yowl"], ["dash", "Dash"], ["pause", "Pause"]];

export function createChecks({ audio, input, playtest, pace }) {
  const $ = (id) => document.getElementById(id);
  const button = (label, press) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "place-part";
    b.textContent = label;
    b.addEventListener("click", press);
    return b;
  };
  let tried = new Set();

  function notes() {
    const list = playtest.summary();
    $("checks-notes").replaceChildren(...(list.length ? list.flatMap(([title, rows]) => {
      const h = document.createElement("h3");
      h.textContent = title;
      const ul = document.createElement("ul");
      ul.append(...rows.map((r) => Object.assign(document.createElement("li"), { textContent: r })));
      return [h, ul];
    }) : [Object.assign(document.createElement("p"), { textContent: "No notes yet. Switch on \"Keep playtest notes\", hand over the controls, and say nothing." })]));
  }

  return {
    open(canPlayTunes) {
      tried = new Set();
      $("checks-sounds").replaceChildren(...NOISES.map(([label, f]) => button(label, () => f(audio.sfx))));
      $("checks-tunes").replaceChildren(...(canPlayTunes ? TUNES.map(([label, id]) => button(label, () => audio.setBgmTheme(id, { saveOffset: false }))) : []));
      $("checks-presses").replaceChildren(...PRESSES.map(([id, label]) => {
        const s = document.createElement("span");
        s.className = "press-light";
        s.dataset.press = id;
        s.textContent = label;
        return s;
      }));
      const smooth = pace.report();
      $("checks-smooth").replaceChildren(...(smooth.length ? smooth.map((r) => `${r.room}: ${r.rate} pictures a second, ${r.late}% late, slowest ${r.worst} ms`) : ["Play a room or two, then come back here."])
        .map((text) => Object.assign(document.createElement("p"), { textContent: text })));
      notes();
    },
    /** Once a frame while the screen is up. */
    watch(pad) {
      const on = { left: pad.moveX < -0.3, right: pad.moveX > 0.3, crouch: pad.crouch, jump: pad.jumpHeld, yowl: pad.yowlHeld, dash: pad.dashPressed, pause: pad.pause };
      for (const el of $("checks-presses").children) {
        const id = el.dataset.press;
        if (on[id]) tried.add(id);
        el.classList.toggle("is-on", Boolean(on[id]));
        el.classList.toggle("was-on", tried.has(id));
      }
      $("checks-device").textContent = `Playing with: ${{ gamepad: pad.isPlayStation ? "a PlayStation controller" : "a controller", touch: "the screen", keyboard: "the keyboard" }[pad.inputMode] || pad.inputMode || "nothing yet"}`;
    },
    rumble: () => input.vibrate(200),
    clear() {
      playtest.clear();
      notes();
    },
    save() {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([playtest.file()], { type: "text/csv" }));
      a.download = "west-cat-playtest-notes.csv";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    },
  };
}
