/** One view in every place that makes you stop. The level builder hangs each one behind a quiet room. */
export const VIEWS = { office: "ss_view_1", downtown: "ss_view_2", river: "ss_view_3", trees: "ss_view_4", trestle: "ss_view_5", owl_finale: "ss_view_6", epilogue: "ss_view_7" };

/** He sat down in front of it. The music leans back and the picture opens out. */
export function stepViews(state, dt) {
  const v = state.level.quietRooms?.find((r) => state.player.x > r.from && state.player.x < r.to);
  const want = v && state.feel.still > 1.4 ? 1 : 0;
  state.gazing = (state.gazing || 0) + (want - (state.gazing || 0)) * Math.min(1, dt * (want ? 0.9 : 3));
  if (state.gazing < 0.005) state.gazing = 0;
}
