/**
 * Which pictures each level needs, so the title can open without waiting for the Bay.
 * Group n holds what level n adds; the later levels also use what came before.
 */
const RULES = [
  // Andrew, Bryan and the Bigfoots, by the first place each is seen
  [2, /^ss_(andrew_1|bryan_1|bigfoot_(tourist|skater|catfan))$/], [3, /^ss_squirtle_\d$/], [7, /^ss_totodile_\d$/], [3, /^ss_(andrew_2|bryan_2|bigfoot_(rainy|ranger|plain_[12]))$/], [4, /^ss_(andrew_3|bryan_3|bigfoot_(gardener|lumberjack|plain_[34]))$/],
  [5, /^ss_bigfoot_plain_[56]$/], [6, /^ss_bigfoot_(yeti|plain_7)$/], [3, /^ss_party$/],
  // The third delivery, by the first place each is seen
  [2, /^ss_(shopkeepers|pets|forest_animals|crow|raincoats|alley|bookshop|rooftops|shopfronts|street_traffic|signals)$/], [3, /^ss_(shore_animals|heron|valley_(spring|summer|autumn)|stilts)$/],
  [4, /^ss_(inside_cedar|counting_house)$/], [5, /^ss_(trestle_far|owl_stone)$/], [6, /^ss_(valley_snow|mountain_storm|owl_carry|owl_giant|smudge_carried|whale_cloud|gull)$/],
  [7, /^ss_(owl_story|otter_after|squirrel_after|whale_\w+|pier_\w+|band|dancers|sea_giants|fireworks|party|bay_after|yarn_bed(_front)?|smudge_bed|credit_\w+|key_art|reunion|timbit_whale|dexter_work|ember_work)$/],
  // The last call: the street in Duncan, and its machine
  [2, /^ss_(billboard|cinema|poster_\w+|bus_shelter|vend(_\w+)?|prizes(_small)?)$/],
  [3, /^spark_cedar_(bark|near)$/], // a level early, for the riverbank
  // The Meanwhile parts come with the level before them.
  [2, /^ss_mw_(crowd_b|goose)$/], [3, /^ss_mw_card_dexter$/], [4, /^ss_mw_card_ember$/], [6, /^ss_mw_card_timbit$/], [3, /^ss_mw_(bank|logs|supports|leftovers)$/], [2, /^ss_mw_obstacles$/], [4, /^ss_mw_(gully|roads|slope|machines|cedar)$/], [4, /^spark_kinsol_mid_v2$/],
  [6, /^ss_mw_(bright|deep|storm|shapes|face|breath|sky_things|rising)$/], [7, /^ss_mw_traps$/],
  [3, /^ss_(otter_|home_otter|boss_clues|nameplates)/], [4, /^ss_(squirrel_|home_squirrel|owl_from_below$|owl_ground$|owl_props$|owl_nest$)/], [5, /^ss_owl_/], [6, /^ss_(home_owl|eclipse_sky)$/],
  [3, /^ss_(duckling|postcard_3|view_3)$/], [2, /^ss_(postcard_2|view_2|sky_[24]|windows)$/], [4, /^ss_(postcard_4|view_4)$/], [5, /^ss_(postcard_5|view_5)$/], [6, /^ss_(view_6|sky_5)$/], [7, /^ss_(postcard_7|view_7|lookout_(dusk|night|snow)|left_night|left_snow)$/],
  [2, /^ss_(caboose|street_)/], [3, /^ss_(salmon_leap|river_falls)$/], [4, /^ss_(cedar_tap|syrup_flood)$/], [5, /^ss_fog_train$/], [7, /^ss_(bay_night|sea_glow|whale_breach|sky_1)$/],
  // The picture after a level comes with that level. Three are only in Extras, which can wait.
  [2, /^spark_biz_084$/], [3, /^spark_biz_085$/], [4, /^spark_biz_087$/], [5, /^spark_biz_088$/], [6, /^spark_biz_089$/], [7, /^spark_biz_(08[136]|090)$/],
  [2, /^(spark_duncan_|spark_title_win|spark_h2_duncan|bg_duncan)/],
  [3, /^(bg_river|spark_river_|spark_otter_)/],
  [4, /^(bg_trees|spark_cedar_|spark_squirrel_|spark_syrup)/],
  [5, /^(bg_spire|bg_trestle|spark_trestle_|spark_kinsol_|spark_resonator|spark_owl_)/],
  [6, /^(spark_donut|bg_tzouhalem|bg_prevost|bg_estuary|still_timbit|boss_owl|spark_tz_|spark_pr_|spark_es_)/],
  [7, /^(bg_bay|spark_bay_|spark_credits_|spark_h2_bay)/],
];
// (the December pictures are grouped here too, by the first place that draws them)
export const LAST_GROUP = 7;

export const groupOf = (id) => RULES.find(([, re]) => re.test(id))?.[0] ?? 1;

/** Pictures the game owns but never draws. They stay on disk and are not downloaded. */
export const NOT_DRAWN = new Set([
  // The first map, and the first little cats and badges, all since painted again
  "spark_world_map", "spark_map_landmarks", "spark_map_marker", "spark_nine_hp_ui", "spark_ability_icons", "spark_ui_icons",
  "spark_timbit_portrait", "spark_h2_smudge_pose1", "spark_h2_smudge_pose2", "spark_h2_smudge_pose3", "spark_h2_smudge_sheet",
  "westcat_portrait", "cast_atlas", "spark_bay_bg_mid",
  "bg_title", "bg_meadow", "bg_bamboo", "bg_obsidian", "title_hero", "otter_boss", "squirrel_boss", "bg_duncan", "bg_trestle", "spark_pr_catch_plate",
  "spark_cedar_flex_branch", "spark_cedar_break_branch", "spark_syrup_fx", "spark_owl_gust", "spark_owl_walkaway", "spark_tail_mask", "spark_tail_strip", "spark_timbit_trail",
  "spark_hud_icons", "spark_fairy_carry", "spark_dexter_idle", "spark_ember_idle", "spark_ember_walk", "spark_dexter_listen", "spark_dexter_walk", "spark_ember_climb",
  "spark_smudge_push", "spark_bay_boardwalk", "spark_bay_golden", "spark_bay_shore_kit", "spark_bay_bg_dist", "spark_bay_bg_dist_alt",
  "spark_bay_bg_fg", "spark_bay_interactions", "spark_bay_waterfront", "spark_duncan_sky_dist", "spark_duncan_sky_near",
  "spark_duncan_spray_fx", "spark_duncan_pawprints", "spark_es_dist", "spark_es_mid", "spark_es_near",
  "spark_es_grass", "spark_es_layer_dist", "spark_es_layer_fg", "spark_es_layer_mid", "spark_menu_frame", "spark_paw_cursor", "spark_donut_open", "spark_relic_set",
  "spark_trestle_upper", "spark_trestle_lower", "spark_trestle_ladder", "spark_trestle_wind", "spark_trestle_board", "spark_trestle_birds",
  "spark_trestle_obs", "spark_kinsol_dist", "spark_trestle_bg_mid", "spark_pr_debris", "spark_pr_bg_dist", "spark_pr_layer_dist",
  "spark_pr_layer_fg", "spark_pr_layer_mid", "spark_tz_plate", "spark_tz_grass", "spark_river_dist", "spark_river_rocks",
  "spark_river_log", "spark_river_splash", "spark_river_bg_mid", "spark_river_props", "spark_river_water_strip",
  "spark_river_water_base", "spark_callback_props", "spark_title_win_dist", "spark_title_win_mid", "spark_title_win_near",
  "spark_title_rain", "spark_title_dust", "spark_title_ornament", "spark_office_door", "spark_office_door_alt", "spark_office_paper",
  "spark_office_elevator", "spark_title_chairs", "spark_title_table", "spark_title_seated", "spark_office_floor", "spark_h2_title_fallback",
  "spark_h2_duncan_station", "spark_h2_bay_reflect", "cast_smudge",
  // The menus have ticks and sliders of their own, which grow with the page and speak to screen readers
  "ss_mw_controls",
  // Cut from the December delivery. Each one leaves this list when something draws it.
  "spark_otter_cheek", "spark_otter_cloud_diss", "spark_otter_recovery", "spark_squirrel_sticky", "spark_squirrel_tail", "spark_otter_anim",
  "spark_squirrel_anim", "spark_otter_cloud_proj",
  "ss_cover_background_tall", // behind the picture on a tall phone, by its address
  // The third delivery. Behind the menus and in Extras, by their addresses
  "ss_menu_cedar", "ss_menu_desk", "ss_menu_pier", "ss_menu_station", "ss_enter_otter", "ss_enter_owl", "ss_enter_squirrel",
  // Another painter's Smudge. He keeps the one he has always had.
  "ss_smudge_air", "ss_smudge_life", "ss_smudge_riding", "ss_smudge_run", "ss_smudge_wet", "ss_outfits",
  // Waiting for something to do
  "ss_bubbles", "ss_coworker_faces", "ss_fairy_home", "ss_fx_joy", "ss_fx_paws", "ss_lanterns", "ss_lifts", "ss_meters", "ss_night_wings", "ss_office_hand", "ss_office_meeting", "ss_owl_shadow",
  "ss_raft", "ss_treasures", "ss_weather", "ss_whale_wall", "ss_wordmark",

  // The first title, painted over by Andrew's film (its room is still the break room's)
  "spark_title_nameplate", "spark_title_sun", "spark_wordmark_primary", "spark_wordmark_alt",
  "ss_postcard_1",
  "spark_h2_office_bg", // somebody else's Smudge is painted into it, and its dots are too big
  "ss_postcard_6",
  // Round the edge of the screen, by their addresses
  "ss_sky_3", "ss_sky_6", "ss_sky_7", "ss_sky_8",
]);
