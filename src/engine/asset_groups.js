/**
 * Which pictures each level needs, so the title can open without waiting for the Bay.
 * Group n holds what level n adds; the later levels also use what came before.
 */
const RULES = [
  // The picture after a level comes with that level. Three are only in Extras, which can wait.
  [2, /^spark_biz_084$/], [3, /^spark_biz_085$/], [4, /^spark_biz_087$/], [5, /^spark_biz_088$/], [6, /^spark_biz_089$/], [7, /^spark_biz_(08[136]|090)$/],
  [2, /^(spark_duncan_|spark_title_win|spark_h2_duncan|bg_duncan)/],
  [3, /^(bg_river|spark_river_|spark_otter_)/],
  [4, /^(bg_trees|spark_cedar_|spark_squirrel_|spark_syrup)/],
  [5, /^(bg_spire|bg_trestle|spark_trestle_|spark_kinsol_|spark_resonator|spark_owl_)/],
  [6, /^(bg_tzouhalem|bg_prevost|bg_estuary|still_prevost|boss_owl|spark_tz_|spark_pr_|spark_es_)/],
  [7, /^(bg_bay|spark_bay_|spark_credits_|spark_h2_bay|spark_donut)/],
];
export const LAST_GROUP = 7;

export const groupOf = (id) => RULES.find(([, re]) => re.test(id))?.[0] ?? 1;

/** Pictures the game owns but never draws. They stay on disk and are not downloaded. */
export const NOT_DRAWN = new Set([
  "westcat_portrait", "cast_atlas", "spark_bay_bg_mid",
  "bg_title", "bg_meadow", "bg_bamboo", "bg_obsidian", "title_hero", "otter_boss", "squirrel_boss", "bg_duncan", "bg_trestle", "still_prevost_02",
  "spark_cedar_near", "spark_cedar_flex_branch", "spark_cedar_break_branch", "spark_syrup_fx", "spark_owl_gust", "spark_timbit_trail",
  "spark_fairy_carry", "spark_dexter_idle", "spark_ember_idle", "spark_ember_walk", "spark_dexter_listen", "spark_dexter_walk", "spark_ember_climb",
  "spark_smudge_push", "spark_bay_boardwalk", "spark_bay_golden", "spark_bay_shore_kit", "spark_bay_bg_dist", "spark_bay_bg_dist_alt",
  "spark_bay_bg_fg", "spark_bay_interactions", "spark_bay_waterfront", "spark_duncan_sky_dist", "spark_duncan_sky_near", 
  "spark_duncan_gutter", "spark_duncan_spray_fx", "spark_duncan_pawprints", "spark_es_dist", "spark_es_mid", "spark_es_near",
  "spark_es_grass", "spark_es_layer_dist", "spark_es_layer_fg", "spark_es_layer_mid", "spark_menu_frame", "spark_paw_cursor", 
  "spark_trestle_upper", "spark_trestle_lower", "spark_trestle_ladder", "spark_trestle_wind", "spark_trestle_board", "spark_trestle_birds",
  "spark_trestle_obs", "spark_kinsol_dist", "spark_trestle_bg_mid", "spark_pr_debris", "spark_pr_bg_dist", "spark_pr_layer_dist",
  "spark_pr_layer_fg", "spark_pr_layer_mid", "spark_tz_plate", "spark_tz_grass", "spark_river_dist", "spark_river_rocks",
  "spark_river_log", "spark_river_splash", "spark_river_bg_mid", "spark_river_props", "spark_river_water_strip",
  "spark_river_water_base", "spark_callback_props", "spark_title_win_dist", "spark_title_win_mid", "spark_title_win_near",
  "spark_title_rain", "spark_title_dust", "spark_title_ornament", "spark_office_door", "spark_office_door_alt", "spark_office_paper",
  "spark_office_elevator", "spark_title_chairs", "spark_title_table", "spark_title_seated", "spark_office_floor", "spark_h2_title_fallback",
  "spark_h2_duncan_station", "spark_h2_bay_reflect", "cast_smudge",
]);
